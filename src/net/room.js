// Mana Rooms starter helper (created by `mana rooms init`).
// Load src/net/mana-rooms.js first (for example: import "./mana-rooms.js").

export const GAME_ID = "kikimora";
export const DEFAULT_ROOMS_URL = "wss://rooms.mana.gs";
export const LOCAL_ROOMS_URL = "ws://127.0.0.1:8787";

export function getRoomsUrl() {
	const params = new URLSearchParams(location.search);
	const override = params.get("rooms") || params.get("signal");
	if (override && override !== "local") return override;
	const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
	if (isLocal && (override === "local" || params.has("local"))) {
		return LOCAL_ROOMS_URL;
	}
	return DEFAULT_ROOMS_URL;
}

export function getInitialRoomCode() {
	if (typeof window !== "undefined" && window.manaRoomCode) {
		return String(window.manaRoomCode).trim().toUpperCase();
	}
	const params = new URLSearchParams(location.search);
	const fromQuery = params.get("room");
	if (fromQuery) return fromQuery.trim().toUpperCase();
	const hash = location.hash.replace(/^#/, "");
	const fromHash = new URLSearchParams(hash).get("room");
	return fromHash ? fromHash.trim().toUpperCase() : "";
}

export function getInviteUrl(code) {
	const clean = String(code || "").trim().toUpperCase();
	if (typeof window !== "undefined" && typeof window.manaInviteUrl === "function") {
		return window.manaInviteUrl(clean);
	}
	const url = new URL(location.href);
	if (clean) url.searchParams.set("room", clean);
	else url.searchParams.delete("room");
	return url.href;
}

export const CODE = { len: 4, ch: "a-z", tip: ["Four letters from your partner:", "Čtyři písmena od parťáka:"], err: ["The code has four letters.", "Kód má čtyři písmena."] };
export const launchCode = async () => getInitialRoomCode();

function getClient() {
	const api = typeof globalThis !== "undefined" ? globalThis.ManaRooms : undefined;
	if (!api) throw new Error("ManaRooms is not loaded. Include mana-rooms.js before using room.js.");
	return api;
}

export function hostRoom(opts = {}) {
	return getClient().host({
		game: GAME_ID,
		url: getRoomsUrl(),
		directRoom: true,
		...opts,
	});
}

export function joinRoom(code, opts = {}) {
	const target = String(code || getInitialRoomCode()).trim().toUpperCase();
	return getClient().join({
		game: GAME_ID,
		code: target,
		url: getRoomsUrl(),
		directRoom: true,
		...opts,
	});
}
