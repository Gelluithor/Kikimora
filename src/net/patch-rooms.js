// Rooms on patch.gg with the same face as mana-rooms.js, so that session.js knows no difference (vite.config.js swaps the two files in `--mode patch`).
// The host is whoever made the room, for good: patch.gg moves its own "host" when a page is hidden, but the world lives with the first one. Numbers as before: the host is 1, guests 2 and up.
// Snapshots and voices go as fast updates (`stream`: up to 1 KB, to everybody, may be lost), the rest as messages. patch.gg takes 30 messages a second from a page and drops the others,
// so what waits is sent together, one message in GAP ms. Every message has a number: after a broken connection each side says what it has, and the other sends the rest again.
const GAP = 40, PIECE = 3000, FULL = 14000, KEEP = 80, SILENT = 12000, FAST = 1020, enc = new TextEncoder(), dec = new TextDecoder(), WHY = { room_not_found: 'not_found', bad_code: 'not_found', room_full: 'full' };
function open(opts, isHost) {
  const room = { isHost, id: 0, code: '', state: 'connecting', onopen: null, onpeer: null, onleave: null, onmessage: null, onclose: null }, peers = new Map(); /* player id of patch.gg -> peer */ let r = null, next = 2, boss = '', timer = 0, silent = 0, last = 0, turn = 0;
  const emit = (f, ...a) => { if (room[f]) room[f](...a); }, byN = n => { for (const p of peers.values()) if (p.n === n) return p; };
  const finish = why => { if (room.state === 'closed') return; room.state = 'closed'; clearInterval(timer); clearTimeout(silent); removeEventListener('pagehide', bye); peers.clear(); try { r && r.leave(); } catch { } emit('onclose', why); }, bye = () => finish('closed');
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
  (async () => {
    try {
      await null; /* the caller first says who listens */ const P = globalThis.patch; if (!P || !P.rooms) throw { code: 'no_server' };
      const q = isHost ? await P.rooms.create({ max: opts.max || 4 }) : await P.rooms.join(opts.code); if (room.state === 'closed') return q.leave(); r = q; room.code = r.code;
      r.on('message', got); r.on('close', e => finish(e && e.code === 'left' ? 'closed' : 'socket')); r.on('error', e => console.info('room', e && e.code)); r.on('status', () => { if (r.status === 'connected') back(peers.values()); });
      r.on('stream', (b, from) => { const p = peers.get(from); if (!p || !p.ready || room.state !== 'open') return; b = b instanceof Uint8Array ? b : new Uint8Array(b); if (b[0] && b[0] !== room.id) return; emit('onmessage', p.n, b.slice(1), false); });
      r.on('player', q => { const p = peers.get(q.id); if (!p || q.connected === undefined || p.live === q.connected) return; p.live = q.connected; if (p.live) back([p]); });
      if (isHost) { boss = r.me.id; r.setData({ boss }); r.on('join', q => { const was = peers.get(q.id); if (was) forget(was); const p = add(q.id, next++); p.q.push({ i: p.n }); p.ready = true; emit('onpeer', p.n); pump(); }); r.on('leave', q => { const p = peers.get(q.id); if (p) forget(p); }); room.id = 1; room.state = 'open'; emit('onopen', room.code, 1); return; }
      boss = r.data && r.data.boss; if (!boss || boss === r.me.id || !r.players.some(q => q.id === boss)) throw { code: 'room_not_found' };
      add(boss, 1); r.on('leave', q => { if (q.id === boss) finish('host_left'); }); silent = setTimeout(() => finish('timeout'), SILENT);
    } catch (e) { const c = e && e.code; console.info('rooms', c || String(e)); finish(WHY[c] || c || 'no_server'); }
  })();
  return room;
}
export const host = o => open(o, true), join = o => open(o, false);
