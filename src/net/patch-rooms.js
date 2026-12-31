// Rooms on patch.gg with the same face as mana-rooms.js, so that session.js knows no difference (vite.config.js swaps the two files in `--mode patch`).
// The host is whoever made the room, for good: patch.gg moves its own "host" when a page is hidden, but the world lives with the first one. Numbers as before: the host is 1, guests 2 and up.
// Snapshots and voices go as fast updates (`stream`: up to 1 KB, to everybody, may be lost), the rest as messages. patch.gg takes 30 messages a second from a page and drops the others,
// so what waits is sent together, one message in GAP ms. Every message has a number: after a broken connection each side says what it has, and the other sends the rest again.
// One patch account has one place in a room: joining your own room from a second window throws the first one out (`joined_again`). So a host answers other windows of this browser that ask for its code, and they stay out.
// A page the browser put to sleep loses its place (`lost`): the host then goes back into its room by itself, and a guest who comes meanwhile waits for it.
const GAP = 40, PIECE = 3000, FULL = 14000, KEEP = 80, SILENT = 12000, FAST = 1020, enc = new TextEncoder(), dec = new TextDecoder(), WHY = { room_not_found: 'not_found', bad_code: 'not_found', room_full: 'full', room_needs_update: 'version', joined_again: 'same' }, NAME = 'kikimora.rooms';
const whoAmI = async () => { try { return (await Promise.race([globalThis.patch.getPlayer(), new Promise(ok => setTimeout(ok, 1500))]) || {}).id || ''; } catch { return ''; } };
// does another window here, of the same player, host this room?
const mine = (code, me) => new Promise(ok => { let c; try { c = new BroadcastChannel(NAME); } catch { return ok(false); } const end = v => { clearTimeout(t); c.close(); ok(v); }, t = setTimeout(end, 250, false); c.onmessage = e => { if (e.data && e.data.host === code && e.data.id === me) end(true); }; c.postMessage({ ask: code }); });
function open(opts, isHost) {
  const room = { isHost, id: 0, code: '', state: 'connecting', onopen: null, onpeer: null, onleave: null, onmessage: null, onclose: null }, peers = new Map(); /* player id of patch.gg -> peer */ let r = null, next = 2, boss = '', timer = 0, silent = 0, tell = null, backs = 0, last = 0, turn = 0;
  const emit = (f, ...a) => { if (room[f]) room[f](...a); }, byN = n => { for (const p of peers.values()) if (p.n === n) return p; };
  const finish = why => { if (room.state === 'closed') return; room.state = 'closed'; clearInterval(timer); clearTimeout(silent); if (tell) tell.close(); removeEventListener('pagehide', bye); peers.clear(); try { r && r.leave(); } catch { } emit('onclose', why); }, bye = () => finish('closed');
  const add = (id, n) => { const p = { id, n, ready: false, live: true, q: [], again: [], sent: [], out: 0, in: 0, ask: false, asked: 0, part: '' }; peers.set(id, p); return p; };
  const forget = p => { if (peers.get(p.id) !== p) return; peers.delete(p.id); if (p.ready && isHost) emit('onleave', p.n); };
  function batch(p) { const q = []; let n = 0; while (p.q.length) { const k = enc.encode(JSON.stringify(p.q[0])).length + 1; if (q.length && n + k > FULL) break; q.push(p.q.shift()); n += k; } const m = { k: ++p.out, q }; p.sent.push(m); if (p.sent.length > KEEP) p.sent.shift(); return m; }
  function pump() {
    const t = performance.now(); if (!r || room.state === 'closed' || r.status === 'reconnecting' || t - last < GAP - 2) return; const l = [...peers.values()];
    for (let i = 0; i < l.length; i++) { const p = l[(turn + i) % l.length]; if (!p.live) continue; const m = p.ask ? (p.ask = false, { r: p.in }) : p.again.shift() || (p.q.length ? batch(p) : null); if (!m) continue; last = t; turn += i + 1; try { r.send(m, { to: p.id }); } catch (e) { console.info('room send', e && e.code); } return; }
  }
  const take = (p, m) => {
    if (m.i) { if (isHost || p.ready) return; clearTimeout(silent); p.ready = true; room.id = m.i; room.state = 'open'; emit('onopen', room.code, m.i); emit('onpeer', 1); return; }
    if (!p.ready || typeof m.s !== 'string') return; p.part += m.s; if (m.more) return; const s = p.part; p.part = ''; emit('onmessage', p.n, enc.encode(s), true);
  };
  const got = (m, from) => {
    const p = peers.get(from); if (!p || !m || room.state === 'closed') return; if (Number.isInteger(m.r)) { p.again = p.sent.filter(q => q.k > m.r); return pump(); } if (!Array.isArray(m.q)) return;
    if (m.k <= p.in) return; if (m.k > p.in + 1) { const t = performance.now(); if (t - p.asked > 500) { p.asked = t; p.ask = true; pump(); } return; } p.in = m.k; for (const q of m.q) if (q && peers.get(from) === p) take(p, q);
  };
  const back = l => { for (const p of l) p.ask = true; pump(); };
  // to: 0 = everybody. Everybody gets it anyway, those it is not for drop it
  const fast = (to, b) => { if (!r || room.state !== 'open') return false; if (b.length > FAST) { console.info('too big for a fast update', b.length); return false; } const o = new Uint8Array(b.length + 1); o[0] = to; o.set(b, 1); try { return r.stream(o) !== false; } catch { return false; } };
  const text = (p, b) => { const s = dec.decode(b); for (let i = 0; i < s.length; i += PIECE) p.q.push(i + PIECE < s.length ? { s: s.slice(i, i + PIECE), more: 1 } : { s: s.slice(i) }); pump(); return true; };
  room.send = (to, b) => { const p = isHost ? byN(to) : peers.get(boss); if (room.state !== 'open' || !p || !p.ready) return false; return b[0] === 123 ? text(p, b) : fast(isHost ? to : 1, b); };
  room.sendAll = b => { const l = [...peers.values()].filter(p => p.ready); if (room.state !== 'open' || !l.length) return 0; if (b[0] === 123) for (const p of l) text(p, b); else fast(0, b); return l.length; };
  room.close = bye; addEventListener('pagehide', bye); timer = setInterval(pump, GAP);
  const greet = q => { const was = peers.get(q.id); if (was) forget(was); const p = add(q.id, next++); p.q.push({ i: p.n }); p.ready = true; emit('onpeer', p.n); pump(); };
  async function again() { /* the host's page slept and lost its place */
    for (const p of [...peers.values()]) forget(p); r = null;
    try { const q = await globalThis.patch.rooms.join(room.code); if (room.state === 'closed') return q.leave(); if (q.me.id !== boss) { q.leave(); throw { code: 'lost' }; } wire(q); for (const o of q.players) if (o.id !== boss) greet(o); } catch (e) { console.info('room again', e && e.code); finish('socket'); }
  }
  function wire(q) {
    r = q; room.code = q.code; const now = f => (...a) => { if (r === q) f(...a); };
    q.on('message', now(got)); q.on('error', now(e => console.info('room', e && e.code))); q.on('status', now(() => { if (q.status === 'connected') back(peers.values()); }));
    q.on('close', now(e => { const c = e && e.code; console.info('room closed', c); if (c === 'lost' && isHost && room.state === 'open' && backs++ < 5) return again(); finish(c === 'left' ? 'closed' : c === 'joined_again' ? 'same' : 'socket'); }));
    q.on('stream', now((b, from) => { const p = peers.get(from); if (!p || !p.ready || room.state !== 'open') return; b = b instanceof Uint8Array ? b : new Uint8Array(b); if (b[0] && b[0] !== room.id) return; emit('onmessage', p.n, b.slice(1), false); }));
    q.on('player', now(o => { const p = peers.get(o.id); if (!p || o.connected === undefined || p.live === o.connected) return; p.live = o.connected; if (p.live) back([p]); }));
    q.on('leave', now(o => { if (!isHost) { if (o.id === boss && peers.has(boss)) finish('host_left'); return; } const p = peers.get(o.id); if (p) forget(p); }));
    q.on('join', now(o => { if (isHost) greet(o); else if (o.id === boss && !peers.has(boss)) add(boss, 1); }));
  }
  (async () => {
    try {
      await null; /* the caller first says who listens */ const P = globalThis.patch; if (!P || !P.rooms) throw { code: 'no_server' };
      if (!isHost) { const me = await whoAmI(); if (await mine(opts.code, me)) throw { code: 'joined_again' }; }
      const q = isHost ? await P.rooms.create({ max: opts.max || 4 }) : await P.rooms.join(opts.code); if (room.state === 'closed') return q.leave(); wire(q);
      if (isHost) {
        boss = q.me.id; q.setData({ boss }); room.id = 1; room.state = 'open'; emit('onopen', room.code, 1); const me = await whoAmI(); if (room.state === 'closed') return; try { tell = new BroadcastChannel(NAME); tell.onmessage = e => { if (e.data && e.data.ask === room.code) tell.postMessage({ host: room.code, id: me }); }; } catch { }
        return;
      }
      boss = q.data && q.data.boss; if (!boss) throw { code: 'room_not_found' }; if (boss === q.me.id) throw { code: 'joined_again' };
      if (q.players.some(o => o.id === boss)) add(boss, 1); silent = setTimeout(() => finish(peers.has(boss) ? 'timeout' : 'away'), SILENT);
    } catch (e) { const c = e && e.code; console.info('rooms', c || String(e)); finish(WHY[c] || c || 'no_server'); }
  })();
  return room;
}
export const host = o => open(o, true), join = o => open(o, false);
