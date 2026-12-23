// Mana rooms client: room codes and a packet link between one host and its players, for any
// engine that runs JavaScript (three.js directly; Unity and Unreal web builds through their
// JavaScript bridge). Godot games use the kit's net/hybrid_peer.gd, which speaks the same format.
// PROTOCOL.md beside the server is the wire format; this file is one client of it.
//
// Star shape: players only ever talk to the host (id 1). Each player's link is a direct WebRTC
// connection when one can be made within RTC_TIMEOUT, else packets go through the room server.
// The host decides which, and a direct link that dies mid-game moves to the room server. A link
// on the room server is tried direct again a few times (RETRY_DELAYS) and moves back if that works.
//
//   const room = ManaRooms.host({ game: "my-game", max: 8 });
//   const room = ManaRooms.join({ game: "my-game", code: "ABCD" });
//   room.onopen = (code, id) => {};            in the room; id is 1 for the host, 2 and up for players
//   room.onpeer = (id, route) => {};           a link is ready to use ("rtc" direct, "ws" through the server)
//   room.onroute = (id, route) => {};          a link changed how it runs
//   room.onleave = (id) => {};                 host only: a player has gone
//   room.onmessage = (from, bytes, reliable) => {};   bytes is a Uint8Array
//   room.onclose = (reason) => {};             over: "closed", "host_left", "kicked", "socket", or a server reason
//   room.send(to, bytes, reliable)             a player may only send to 1; returns false if not sent
//                                              (reliable packets wait while a dead direct link moves to the server)
//   room.sendAll(bytes, reliable)              host: to every player with a ready link
//   room.lock(on), room.kick(id, reason)       host only
//   room.close()
//
// Options: url (default wss://rooms.mana.gs), game (required: one id per game, never changed after
// release), code (join), max (host: players in the room, 2 to 16; leave it out for 4), ice (ICE
// servers; default: the `ice` list the room server sends when it has TURN, else two public STUN
// servers), rtc (false: always through the room server), directRoom (default true: try a hinted Worker upgrade; false to disable),
// rtcTimeout and retryDelays (milliseconds; for tests).
//
// Not done here, and done by the Godot client: a host taking its room back after its socket to the
// room server dropped ("resume"). Here a lost socket ends the room.
//
// Works in a browser and in Node 22 or newer (no WebRTC there, so every link runs through the server).

(function (root, factory) {
	if (typeof module === "object" && module.exports) module.exports = factory();
	else root.ManaRooms = factory();
})(typeof self !== "undefined" ? self : this, function () {
	"use strict";

	const PROTOCOL = 1;
	const DEFAULT_URL = "wss://rooms.mana.gs";
	const DEFAULT_ICE = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
	const DEFAULT_PLAYERS = 4; // what a server gives a host that names no size, or a server older than sizes
	const KEEPALIVE = 20000;
	const RTC_TIMEOUT = 7000; // a host gives a direct link this long, then uses the room server
	// A link on the room server is tried direct again after these waits, then left alone. Why: two
	// machines on one Wi-Fi failed 6 direct links of 6, then made 6 of 6 twenty minutes later
	// (Unreal trial, 2026-11-24); one try per session left every player of the first run relayed.
	const RETRY_DELAYS = [5000, 15000, 45000];
	const LEAVE_GRACE = 500; // a host waits this long for "left" before moving a dead direct link to the server
	const MOVE_HOLD = 3000; // a host's longest wait for a player's "moved" before reading its retried direct link
	const QUEUE_MAX = 1024; // reliable packets kept while a dead direct link waits for its move to the server

	function open(opts, isHost) {
		if (!opts || !opts.game) throw new Error("ManaRooms: a game id is required");
		const Rtc = opts.rtc === false || typeof RTCPeerConnection === "undefined" ? null : RTCPeerConnection;
		const links = new Map(); // id -> link
		const rtcTimeout = opts.rtcTimeout > 0 ? opts.rtcTimeout : RTC_TIMEOUT;
		const retryDelays = Array.isArray(opts.retryDelays) ? opts.retryDelays : RETRY_DELAYS;
		const baseUrl = opts.url || DEFAULT_URL;
		let ws;
		let directUrl;
		if (opts.directRoom !== false) {
			const hint = new URL(baseUrl, typeof location === "undefined" ? undefined : location.href);
			const code = String(opts.code || "").trim().toUpperCase();
			if (hint.pathname === "/" && (isHost || /^[A-HJ-NP-Z]{4}$/.test(code))) {
				hint.pathname = isHost ? "/connect/host" : "/connect/room/" + code;
				directUrl = hint.href;
			}
		}
		let keepalive = null;
		let serverIce = null; // ICE servers the room server sent with "room" or "joined" (TURN included); older servers send none
		const room = {
			isHost, id: 0, code: "", max: 0, state: "connecting",
			onopen: null, onpeer: null, onroute: null, onleave: null, onmessage: null, onclose: null,
		};

		function emit(name, ...args) {
			if (typeof room[name] !== "function") return;
			try { room[name](...args); } catch (e) { console.error("ManaRooms: " + name + " threw", e); }
		}
		function sendJson(m) {
			if (ws.readyState === 1) ws.send(JSON.stringify(m));
		}
		function signal(to, data) {
			sendJson({ t: "signal", to, data });
		}

		function connect(url, canRetry) {
			const socket = ws = new WebSocket(url);
			socket.binaryType = "arraybuffer";
			socket.onopen = function () {
				const hello = isHost ? { t: "host", v: PROTOCOL, game: opts.game }
					: { t: "join", code: String(opts.code || ""), v: PROTOCOL, rtc: !!Rtc, game: opts.game };
				if (isHost && opts.max !== undefined) hello.max = opts.max;
				sendJson(hello);
				keepalive = setInterval(function () { sendJson({ t: "ka" }); }, KEEPALIVE);
			};
			socket.onmessage = function (e) {
				if (room.state === "closed") return;
				if (typeof e.data !== "string") return onRelayed(new Uint8Array(e.data));
				let m;
				try { m = JSON.parse(e.data); } catch (err) { return; }
				if (m && typeof m === "object") onControl(m);
			};
			function failed() {
				if (socket !== ws || room.state === "closed") return;
				if (canRetry && room.state === "connecting") {
					socket.onerror = socket.onclose = socket.onmessage = socket.onopen = null;
					clearInterval(keepalive);
					try { socket.close(); } catch {}
					connect(baseUrl, false);
				} else finish(room.state === "connecting" ? "no_server" : "socket");
			}
			socket.onclose = failed;
			socket.onerror = function () { if (room.state === "connecting") failed(); };
		}
		connect(directUrl || baseUrl, !!directUrl);

		function onControl(m) {
			switch (m.t) {
				case "room":
					room.id = 1;
					room.code = String(m.code);
					room.max = Number.isInteger(m.max) ? m.max : DEFAULT_PLAYERS;
					room.state = "open";
					takeIce(m);
					emit("onopen", room.code, 1);
					break;
				case "joined": {
					room.id = m.id;
					room.code = String(m.code);
					room.state = "open";
					takeIce(m);
					const link = newLink(1);
					if (Rtc) { startRtc(link); signal(1, { k: "hello", retry: true, moved: true }); }
					emit("onopen", room.code, room.id);
					break;
				}
				case "peer": {
					const link = newLink(m.id);
					link.peerRtc = !!m.rtc;
					if (Rtc && m.rtc && startRtc(link)) offer(link);
					else setRoute(link, "ws");
					break;
				}
				case "left": {
					const link = links.get(m.id);
					if (link) forget(link);
					break;
				}
				case "signal":
					onSignal(m.from, m.data || {});
					break;
				case "error":
					finish(String(m.reason || "unknown"));
					break;
				case "kicked":
					finish("kicked");
					break;
				case "host_left":
					finish("host_left");
					break;
			}
		}

		// Keeps the server's ICE servers when it sent usable ones. Anything else leaves the default list.
		function takeIce(m) {
			if (!Array.isArray(m.ice)) return;
			const list = m.ice.filter(function (e) { return e && typeof e === "object" && (typeof e.urls === "string" || Array.isArray(e.urls)); });
			if (list.length) serverIce = list;
		}

		function newLink(id) {
			const link = { id, route: "", pc: null, rel: null, unrel: null, peerReady: false, saidReady: false, timer: null,
				peerRtc: false, canRetry: false, saysMoved: false, tries: 0, retryTimer: null,
				held: null, holdTimer: null, queue: [] };
			links.set(id, link);
			return link;
		}

		function forget(link) {
			const known = link.route !== "";
			clearTimeout(link.retryTimer);
			clearTimeout(link.holdTimer);
			link.held = null;
			link.queue = [];
			dropRtc(link);
			if (links.get(link.id) === link) links.delete(link.id);
			if (known && isHost) emit("onleave", link.id);
		}

		// ------------------------------------------------------------ WebRTC

		function startRtc(link) {
			let pc;
			try {
				pc = new Rtc({ iceServers: opts.ice || serverIce || DEFAULT_ICE });
				link.rel = pc.createDataChannel("r", { negotiated: true, id: 1 });
				link.unrel = pc.createDataChannel("u", { negotiated: true, id: 2, maxRetransmits: 0 });
			} catch (e) {
				link.rel = link.unrel = null;
				return false;
			}
			link.pc = pc;
			link.peerReady = link.saidReady = false;
			for (const ch of [link.rel, link.unrel]) {
				const reliable = ch === link.rel;
				ch.binaryType = "arraybuffer";
				ch.onopen = function () { channelsChanged(link); };
				ch.onclose = function () { if (link.pc === pc) rtcDied(link); };
				ch.onmessage = function (e) {
					if (link.pc !== pc) return;
					// Before the link is in use, or while a host waits for "moved", a direct packet may be
					// ahead of older ones still coming through the server: keep it until those are in.
					if (link.route !== "rtc" || link.held) (link.held = link.held || []).push([new Uint8Array(e.data), reliable]);
					else emit("onmessage", link.id, new Uint8Array(e.data), reliable);
				};
			}
			pc.onicecandidate = function (e) {
				if (e.candidate && link.pc === pc) signal(link.id, { k: "ice", m: e.candidate.sdpMid, i: e.candidate.sdpMLineIndex, c: e.candidate.candidate });
			};
			pc.onconnectionstatechange = function () {
				if (link.pc === pc && (pc.connectionState === "failed" || pc.connectionState === "closed")) rtcDied(link);
			};
			if (isHost) link.timer = setTimeout(function () { if (link.pc === pc && link.route !== "rtc") fallBack(link); }, rtcTimeout);
			return true;
		}

		function offer(link) {
			const pc = link.pc;
			pc.createOffer().then(function (d) { return pc.setLocalDescription(d); }).then(function () {
				if (link.pc === pc) signal(link.id, { k: "sdp", kind: "offer", sdp: pc.localDescription.sdp });
			}).catch(function () { if (link.pc === pc) rtcDied(link); });
		}

		function channelsOpen(link) {
			return !!link.pc && link.rel.readyState === "open" && link.unrel.readyState === "open";
		}

		function channelsChanged(link) {
			if (!channelsOpen(link) || link.route === "rtc") return;
			if (!isHost) {
				if (!link.saidReady) { link.saidReady = true; signal(1, { k: "ready" }); }
			} else if (link.peerReady) {
				setRoute(link, "rtc");
			}
		}

		function rtcDied(link) {
			if (!link.pc) return;
			if (isHost) {
				if (link.route !== "rtc") return fallBack(link);
				// A direct link that dies is most often a player closing the tab, and the "left" for
				// that comes through the room server a moment later. Wait for it before calling this a
				// change of route. Packets to this player are not sent meanwhile.
				dropRtc(link);
				setTimeout(function () { if (links.get(link.id) === link && link.route === "rtc" && !link.pc) fallBack(link); }, LEAVE_GRACE);
			} else {
				if (link.route === "rtc") signal(1, { k: "drop" }); // the host answers with a route
				dropRtc(link);
			}
		}

		// Host: this link runs through the room server from now (or still does, after a failed
		// retry), and a direct link is tried again later if the other end can take a second offer.
		function fallBack(link) {
			if (link.route === "ws") dropRtc(link);
			else setRoute(link, "ws");
			clearTimeout(link.retryTimer);
			if (!Rtc || !link.peerRtc || !link.canRetry || link.tries >= retryDelays.length) return;
			link.retryTimer = setTimeout(function () {
				if (room.state !== "open" || links.get(link.id) !== link || link.route !== "ws" || link.pc) return;
				link.tries++;
				if (startRtc(link)) offer(link);
			}, retryDelays[link.tries]);
		}

		function dropRtc(link) {
			const pc = link.pc;
			link.pc = link.rel = link.unrel = null;
			clearTimeout(link.timer);
			if (pc) { try { pc.close(); } catch (e) {} }
		}

		function onSignal(from, d) {
			const link = links.get(from);
			if (!link) return;
			let pc = link.pc;
			switch (d.k) {
				case "hello": // a player that can take another offer after its first direct link failed
					if (isHost) { link.canRetry = !!d.retry; link.saysMoved = !!d.moved; }
					break;
				case "moved": // the player's packets through the server are all in: read the direct link
					if (isHost) release(link);
					break;
				case "sdp":
					// A second offer: the host is trying the direct link again. Start a clean connection.
					if (!isHost && d.kind === "offer" && room._testIgnoreOffers > 0) { room._testIgnoreOffers--; return; }
					if (!isHost && d.kind === "offer" && link.route !== "" && Rtc) {
						dropRtc(link);
						if (!startRtc(link)) return;
						pc = link.pc;
					}
					if (!pc) return;
					pc.setRemoteDescription({ type: String(d.kind), sdp: String(d.sdp) }).then(function () {
						if (d.kind !== "offer" || link.pc !== pc) return;
						return pc.createAnswer().then(function (a) { return pc.setLocalDescription(a); }).then(function () {
							if (link.pc === pc) signal(link.id, { k: "sdp", kind: "answer", sdp: pc.localDescription.sdp });
						});
					}).catch(function () { if (link.pc === pc) rtcDied(link); });
					break;
				case "ice":
					if (pc) pc.addIceCandidate({ candidate: String(d.c), sdpMid: d.m, sdpMLineIndex: d.i }).catch(function () {});
					break;
				case "ready":
					link.peerReady = true;
					channelsChanged(link);
					break;
				case "drop":
					if (isHost && link.route === "rtc") fallBack(link);
					break;
				case "bye": // the other end is leaving on purpose: do not wait for the link to die
					if (isHost) forget(link);
					else finish("host_left");
					break;
				case "route":
					if (!isHost && (d.r === "rtc" || d.r === "ws")) {
						const was = link.route;
						setRoute(link, d.r);
						// Everything this player sent through the server is ahead of this on the socket.
						if (was === "ws" && d.r === "rtc") signal(1, { k: "moved" });
					}
					break;
			}
		}

		// The host decides how a link runs and tells the other end. The first decision is when the
		// link becomes usable.
		function setRoute(link, route) {
			if (link.route === route) return;
			const first = link.route === "";
			link.route = route;
			if (route === "ws") dropRtc(link);
			clearTimeout(link.timer);
			if (isHost) signal(link.id, { k: "route", r: route });
			emit(first ? "onpeer" : "onroute", link.id, route);
			// A host moving a player back to direct waits for its "moved"; everything else reads at once.
			if (isHost && route === "rtc" && !first && link.saysMoved) {
				link.held = link.held || [];
				clearTimeout(link.holdTimer);
				link.holdTimer = setTimeout(function () { release(link); }, MOVE_HOLD);
			} else {
				release(link);
			}
			if (route === "ws") {
				const queued = link.queue;
				link.queue = [];
				for (const bytes of queued) relay(link, bytes, true);
			}
		}

		function release(link) {
			clearTimeout(link.holdTimer);
			const held = link.held;
			link.held = null;
			if (held && links.get(link.id) === link) for (const [bytes, reliable] of held) emit("onmessage", link.id, bytes, reliable);
		}

		// ------------------------------------------------------------ packets

		function onRelayed(raw) {
			if (raw.length < 5) return;
			const from = new DataView(raw.buffer, raw.byteOffset, 5).getUint32(0, true);
			const link = links.get(from);
			if (link && link.route !== "") emit("onmessage", from, raw.subarray(5), (raw[4] & 1) !== 0);
		}

		room.send = function (to, bytes, reliable) {
			const link = links.get(isHost ? to : 1);
			if (room.state !== "open" || !link || link.route === "") return false;
			if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
			reliable = reliable !== false;
			if (link.route === "rtc") {
				const ch = reliable ? link.rel : link.unrel;
				if (ch && ch.readyState === "open") {
					try { ch.send(bytes); return true; } catch (e) {}
				}
				// The direct link died and the move to the server is coming: keep reliable packets for it.
				if (!reliable || link.queue.length >= QUEUE_MAX) return false;
				link.queue.push(bytes.slice());
				return true;
			}
			return relay(link, bytes, reliable);
		};

		function relay(link, bytes, reliable) {
			if (ws.readyState !== 1) return false;
			const out = new Uint8Array(5 + bytes.length);
			new DataView(out.buffer).setUint32(0, link.id, true);
			out[4] = reliable ? 1 : 0;
			out.set(bytes, 5);
			ws.send(out);
			return true;
		}

		room.sendAll = function (bytes, reliable) {
			let sent = 0;
			for (const link of links.values()) if (link.route !== "" && room.send(link.id, bytes, reliable)) sent++;
			return sent;
		};

		/** The ids with a usable link: for a host its players, for a player [1] once linked. */
		room.peers = function () {
			const out = [];
			for (const link of links.values()) if (link.route !== "") out.push(link.id);
			return out;
		};

		room.route = function (id) {
			const link = links.get(id);
			return link ? link.route : "";
		};

		room.lock = function (on) { if (isHost) sendJson({ t: "lock", on: !!on }); };
		room.kick = function (id, reason) { if (isHost) sendJson({ t: "kick", id, reason: String(reason || "") }); };

		room.close = function () {
			// Leaving on purpose: say so, so the other end of a direct link does not wait for it to die.
			for (const link of links.values()) if (link.route === "rtc") signal(link.id, { k: "bye" });
			finish("closed");
		};

		// A tab that is closed or moved to another page leaves on purpose, so the other end hears
		// "left" at once instead of a route change followed by a timeout.
		function onPageHide() { room.close(); }
		if (typeof addEventListener === "function" && typeof document !== "undefined") addEventListener("pagehide", onPageHide);

		/** Tests only: ends every direct connection the way a network fault would, with nothing said. */
		room._testIgnoreOffers = 0; // tests only: a player ignores this many offers, as a network that cannot link would
		room._testKillRtc = function () {
			for (const link of links.values()) if (link.pc) { try { link.pc.close(); } catch (e) {} }
		};

		/** Tests only: this end notices every direct link has died, as it does when one fails. */
		room._testLinkDied = function () {
			for (const link of links.values()) if (link.pc) rtcDied(link);
		};

		/** Tests only: what a closed tab looks like from outside. The direct links die at once with
		 *  nothing said, and the socket to the room server closes ms later. */
		room._testVanish = function (ms) {
			for (const link of links.values()) { const pc = link.pc; link.pc = null; if (pc) { try { pc.close(); } catch (e) {} } }
			setTimeout(function () { try { ws.close(); } catch (e) {} }, ms);
		};

		function finish(reason) {
			if (room.state === "closed") return;
			room.state = "closed";
			clearInterval(keepalive);
			for (const link of links.values()) { clearTimeout(link.retryTimer); clearTimeout(link.holdTimer); dropRtc(link); }
			links.clear();
			if (typeof removeEventListener === "function") removeEventListener("pagehide", onPageHide);
			try { ws.close(); } catch (e) {}
			emit("onclose", reason);
		}

		return room;
	}

	return {
		PROTOCOL,
		host: function (opts) { return open(opts, true); },
		join: function (opts) { return open(opts, false); },
	};
});
