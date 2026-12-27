// World state + rules. The host runs everything in the "host" half; every peer runs the "view" half.
import { GOALS, TALK, ITEMS, DOCS, CHAPTERS } from '../story/text.js';
import { Director, KS } from './monsters.js';
import { dist2, clamp, angDiff } from '../core/util.js';
import { fresh } from './record.js';

const SAVE = 'kikimora.save.v1';
export const START = { zone: 'road', spawn: 'start' };
export class Game {
  constructor(net, zones, view) { this.net = net; this.zones = zones; this.zids = Object.keys(zones); this.v = view; this.f = {}; this.players = new Map(); this.dir = new Director(this); this.timers = []; this.lure = null; this.diff = 1; this.over = 0; this.acc = 0; this.running = false; this.mon = { k: null, w: {} }; this.checkpoint = null; this.st = fresh(); this.own = false; }
  get solo() { return this.players.size <= 1; }
  player(id) { let p = this.players.get(id); if (!p) this.players.set(id, p = { id, name: 'P' + id, x: 0, z: 0, yaw: 0, pitch: 0, zone: null, torch: 1, charge: 100, crouch: 0, hidden: 0, down: 0, hidT: 0 }); return p; }
  static saved() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } }
  static wipe() { try { localStorage.removeItem(SAVE); } catch { } }

  // ---------------------------------------------------------------- host: rules
  // the numbers of the shift are not a part of the flags: what happened before a lost shift happened all the same
  keep() { if (!this.own || !this.running || this.f.ending) return; const s = Game.saved(); if (!s) return; s.st = this.st; try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { } }
  begin(save, diff) { this.st = save && save.st ? { ...fresh(), ...save.st } : fresh(save); this.own = !!save; this.f = save ? { ...save.f } : { ...((diff ?? 1) === 3 ? { jach: 1 } : {}), ch: 0, 'n:flare': 0, 'n:blade': 1, 'n:tea': 0, 'n:coal': 0, fuses: 0 }; if (this.f.cubby) this.f['i:kStore'] = 1; /* a game saved before the gym store had a lock */ this.diff = diff ?? (save ? save.diff : 1); this.running = true; this.over = 0; this.timers = []; this.lure = null; this.checkpoint = save ? { f: { ...save.f }, at: save.at } : null; this.dir.known = null; this.dir.reset(save ? 18 : 30); this.zt = {}; for (const p of this.players.values()) this.place(p, save ? save.at : null); if (!save) { this.chapter(1); this.checkpoint = { f: { ...this.f }, at: null }; } this.v.flags(); }
  place(p, at) { p.down = 0; p.hidden = 0; if (at) this.emit({ t: 'goto', zone: at.zone, x: at.x + (p.id - 1) * .5, z: at.z, yaw: at.yaw || 0 }, p.id); else this.emit({ t: 'goto', zone: START.zone, spawn: START.spawn, quick: 1 }, p.id); }
  join(id) { const p = this.player(id); this.net.send({ t: 'full', f: this.f, diff: this.diff, run: this.running, ps: [...this.players.values()].map(q => ({ id: q.id, name: q.name, down: q.down })) }, id); if (this.running) { const h = this.players.get(1); this.place(p, h.zone ? { zone: h.zone, x: h.x, z: h.z, yaw: h.yaw } : null); } }
  emit(m, to) { if (to === undefined) { this.net.send(m); this.v.event(m); } else if (to === this.net.id) this.v.event(m); else this.net.send(m, to); }
  set(k, v = 1) { if (this.f[k] === v) return; this.f[k] = v; this.net.send({ t: 'f', k, v }); this.v.flags(k); }
  inc(k, n) { this.set(k, Math.max(0, (this.f[k] || 0) + n)); }
  item(id) { this.set('i:' + id); this.sfx('pick'); this.emit({ t: 'item', id }); }
  doc(id, who) { this.set('doc:' + id); this.emit({ t: 'doc', id }, who); if (who !== undefined) for (const p of this.players.values()) if (p.id !== who) this.emit({ t: 'note', id }, p.id); }
  leaf(n) { this.emit({ t: 'leaf', n }); }
  say(id) { if ((this.f['said:' + id] && id !== 'wrong') || (this.f.jach && id === 'stoveTip')) return; /* there is no clock to speak of */ this.set('said:' + id); this.emit({ t: 'say', id }); }
  toast(en, cs) { this.emit({ t: 'toast', m: [en, cs] }); }
  tip(who, en, cs) { this.emit({ t: 'tip', m: [en, cs] }, who); }
  fx(n, a = {}) { if (n === 'ending') a = { ...a, st: this.st }; this.emit({ t: 'fx', n, a }); }
  sfx(n, x, z, vol) { this.sfxAt(this._z, n, x, z, vol); }
  sfxAt(zone, n, x, z, vol = 1) { this.emit({ t: 'sfx', n, zone, x, z, vol }); }
  noise(zone, x, z, r, pid) { this.dir.noise(zone, x, z, r, pid); }
  later(s, fn) { this.timers.push({ s, fn, z: this._z }); }
  chapter(n) { if ((this.f.ch || 0) >= n) return; this.set('ch', n); this.emit({ t: 'chapter', n }); }
  save(manual) { // the clock takes one card at a time
    if (this.f.jach) return; /* in Jáchymov nothing is written down; a game saved on another difficulty stays as it was */ const now = performance.now(); if (manual && now - (this.punched ?? -1e9) < 8000) return; if (manual) this.punched = now; const p = this._who || this.players.get(1); if (!p || !p.zone) return; if (manual) this.st.saves++; const at = { zone: p.zone, x: p.x, z: p.z, yaw: p.yaw }; this.checkpoint = { f: { ...this.f }, at }; try { localStorage.setItem(SAVE, JSON.stringify({ f: this.f, at, diff: this.diff, when: Date.now(), st: this.st })); this.own = true; } catch { } this.emit({ t: 'saved', manual: manual ? 1 : 0 }); if (manual) this.sfx('punch', p.x, p.z); }

  find(key) { const [z, id] = key.split('/'), Z = this.zones[z]; return [Z, Z && Z.uses.find(u => u.id === id)]; }
  static check(u, F) { if (u.when && !u.when(F)) return { no: 1 }; if (u.door && F[u.door.flag]) return {}; const l = u.lockIf && u.lockIf(F); if (l) return { tip: l }; if (u.need && !F['i:' + u.need]) return { tip: u.lockMsg }; return {}; }
  use(pid, key, arg) {
    const p = this.players.get(pid); if (!p || p.down > 0 || this.over) return; const [Z, u] = this.find(key); if (!u || p.zone !== Z.id || dist2(p.x, p.z, u.x, u.z) > (u.r || 2.1) + 1.6) return; if (u.to && p.loading) return; const c = Game.check(u, this.f); if (c.no) return; this._z = Z.id; this._who = p;
    if (c.tip) { this.sfx('locked', u.x, u.z); return this.emit({ t: 'tip', m: c.tip }, pid); }
    if (u.need && !this.f['used:' + key]) { this.set('used:' + key); }
    if (u.act) u.act(this, pid, arg);
    if (u.door && !u.act) { const F = this.f, D = u.door; if (F[D.flag] && [...this.players.values()].some(q => q.zone === Z.id && Math.abs(q.x - D.cx) < (D.n ? (D.w || 1) / 2 + .3 : .42) && Math.abs(q.z - D.cz) < (D.n ? .42 : (D.w || 1) / 2 + .3))) return; this.set(D.flag, F[D.flag] ? 0 : 1); this.sfx(F[D.flag] ? 'door' : 'doorshut', D.cx, D.cz); this.noise(Z.id, D.cx, D.cz, p.crouch ? 2 : 5.5); }
    if (u.to) { const now = performance.now(); if (p.loading || now - (p.went ?? -1e9) < 1200) return; p.went = now; p.lastExit = { x: u.x, z: u.z, spawn: u.to.spawn }; this.emit({ t: 'goto', zone: u.to.zone, spawn: u.to.spawn, snd: u.surface }, pid); }
    this._who = null;
  }
  grab(p, by, n) { // n: which of the bound ones
    if (p.down > 0 || p.safeT > 0 || this.over) return; this.st.caught++; this.emit({ t: 'fx', n: 'grab', a: { id: p.id, by, n } }); this.sfxAt(p.zone, by === 'w' ? 'maul' : 'grab', p.x, p.z); const k = this.dir.k;
    if ((this.f['n:blade'] || 0) > 0) { this.inc('n:blade', -1); this.st.cut++; p.safeT = 3.5; p.hidden = 0; this.emit({ t: 'fx', n: 'cutfree', a: { id: p.id, by } }); if (by === 'k' && k) this.dir.set(k, KS.STUN, [10, 8, 6, 4][this.diff]), k.t = [10, 8, 6, 4][this.diff], k.cut = 1; return; }
    this.down(p); if (by === 'k' && k) { this.dir.set(k, KS.BACK, 40); k.grace = 9; }
  }
  down(p) { if (p.down > 0) return; p.down = this.solo ? 3 : [80, 60, 45, 30][this.diff]; this.emit({ t: 'down', id: p.id, s: p.down }); this.checkOver(); }
  checkOver() { const l = [...this.players.values()].filter(p => p.zone); if (l.length && l.every(p => p.down > 0) && !this.over) { this.over = 4.6; this.st.lost++; this.emit({ t: 'over' }); } }
  revive(pid, id) { const p = this.players.get(id), q = this.players.get(pid); if (!p || !(p.down > 0) || !q || q.down > 0 || q.zone !== p.zone || dist2(p.x, p.z, q.x, q.z) > 3) return; p.down = 0; p.safeT = 5; this.sfxAt(p.zone, 'cut', p.x, p.z); this.emit({ t: 'up', id }); }
  action(pid, m) {
    const p = this.players.get(pid), F = this.f; if (!p || p.down > 0 || this.over) return;
    if (m.a === 'flare' && F['n:flare'] > 0) { this.inc('n:flare', -1); this.st.flare++; p.yaw = m.yaw; this.emit({ t: 'fx', n: 'flare', a: { id: pid, zone: p.zone, x: p.x, z: p.z, yaw: m.yaw, pitch: m.pitch } }); this.sfxAt(p.zone, 'flare', p.x, p.z); this.noise(p.zone, p.x, p.z, 22); const hit = this.dir.stun(p); for (const w of (this.dir.w[p.zone] || [])) if (dist2(w.x, w.z, p.x, p.z) < 7) w.cd = 5; if (hit) this.emit({ t: 'fx', n: 'hit', a: {} }); }
    if (m.a === 'tea' && F['n:tea'] > 0) { this.inc('n:tea', -1); this.st.tea++; this.emit({ t: 'fx', n: 'tea', a: { id: pid } }, pid); }
    if (m.a === 'box' && F['i:musicbox'] && !(this.lure && this.lure.cd > 0)) { this.lure = { zone: p.zone, x: p.x - Math.sin(p.yaw) * .7, z: p.z - Math.cos(p.yaw) * .7, t: 16, cd: 60 }; this.emit({ t: 'fx', n: 'lure', a: { zone: p.zone, x: this.lure.x, z: this.lure.z, t: 16 } }); }
    if (m.a === 'ping') this.emit({ t: 'fx', n: 'ping', a: { id: pid, zone: p.zone, x: m.x, y: m.y, z: m.z } });
    if (m.a === 'froze') this.down(p); if (m.a === 'noise') this.noise(p.zone, p.x, p.z, Math.min(22, +m.r || 0), p.hidden ? pid : undefined); if (m.a === 'revive') this.revive(pid, m.id);
  }
  step(dt) { // fixed 20 Hz
    if (!this.running) return; const F = this.f;
    if (this.over) { this.over -= dt; if (this.over <= 0) { this.over = 0; if (F.jach) { const lost = this.st.lost; this.begin(null, 3); this.st.lost = lost; this.net.send({ t: 'full', f: this.f, diff: 3, run: true, ps: [...this.players.values()].map(q => ({ id: q.id, name: q.name, down: 0 })) }); for (const p of this.players.values()) this.place(p, null); return; } /* death is a new beginning */ const c = this.checkpoint; this.f = { ...c.f }; for (const k of ['n:blade']) this.f[k] = Math.max(this.f[k] || 0, 1); this.timers = []; this.lure = null; this.zt = {}; this.dir.reset(22); this.net.send({ t: 'full', f: this.f, diff: this.diff, run: true, ps: [...this.players.values()].map(q => ({ id: q.id, name: q.name, down: 0 })) }); this.v.flags(); for (const p of this.players.values()) this.place(p, c.at); } return; }
    for (const t of [...this.timers]) { t.s -= dt; if (t.s <= 0) { this.timers.splice(this.timers.indexOf(t), 1); this._z = t.z; t.fn(); } }
    if (this.lure) { this.lure.t -= dt; this.lure.cd -= dt; }
    if (!F.ending) { const s = this.st; s.crew = Math.max(s.crew, this.players.size); for (const p of this.players.values()) { if (!p.zone || p.down > 0) { p.was = null; continue; } if (p.hidden) s.hid += dt; const w = p.was, d = w && w.zone === p.zone ? dist2(w.x, w.z, p.x, p.z) : 9; if (d < 1.2 && !p.hidden) s.dist += d; p.was = { zone: p.zone, x: p.x, z: p.z }; } }
    for (const p of this.players.values()) { if (p.safeT > 0) p.safeT -= dt; p.hidT = p.hidden ? p.hidT + dt : 0; if (p.down > 0 && !this.solo) { p.down -= dt; if (p.down <= 0) { p.down = .01; for (const q of this.players.values()) q.down = q.down || .01; if (!this.over) this.st.lost++; this.over = 4.6; this.emit({ t: 'over' }); } } if (!p.zone || p.down > 0) continue; const Z = this.zones[p.zone]; for (const T of Z.triggers) { const k = 'tr:' + Z.id + ':' + T.id; if (!F[k] && (!T.when || T.when(F)) && p.x > T.x0 && p.x < T.x1 && p.z > T.z0 && p.z < T.z1) { this.set(k); this._z = Z.id; this._who = p; T.act(this, p.id); this._who = null; } } const r = p.crank ? 7.5 : 0, m = p.mv === 3 ? 10 : p.mv === 2 ? 4.6 : p.mv === 1 ? .9 : 0; if (r || m) this.noise(p.zone, p.x, p.z, Math.max(r, m)); }
    for (const Z of Object.values(this.zones)) if (Z.timer && F[Z.timer.from] && !F[Z.timer.to]) { const z = this.zt; z[Z.id] = (z[Z.id] || 0) + dt; if (z[Z.id] > Z.timer.s) { this._z = Z.id; this.set(Z.timer.to); Z.timer.act(this); } }
    if (!F.ending) this.dir.tick(dt); else this.dir.k = null;
  }

  // ---------------------------------------------------------------- wire format
  static packP(v, o, p, zi) { v.setUint8(o, p.id); v.setUint8(o + 1, zi); v.setInt16(o + 2, p.x * 200, true); v.setInt16(o + 4, p.z * 200, true); v.setInt16(o + 6, angDiff(0, p.yaw) * 10000, true); v.setInt8(o + 8, p.pitch * 80); v.setUint8(o + 9, (p.torch ? 1 : 0) | (p.crouch ? 2 : 0) | (p.hidden ? 4 : 0) | (p.crank ? 8 : 0) | ((p.mv || 0) << 4) | (p.loading ? 64 : 0)); v.setUint8(o + 10, p.charge); return o + 11; }
  readP(v, o, p) { const z = v.getUint8(o + 1); p.zone = z === 255 ? null : this.zids[z]; p.x = v.getInt16(o + 2, true) / 200; p.z = v.getInt16(o + 4, true) / 200; p.yaw = v.getInt16(o + 6, true) / 10000; p.pitch = v.getInt8(o + 8) / 80; const f = v.getUint8(o + 9); p.torch = f & 1; p.crouch = f & 2 ? 1 : 0; p.hidden = f & 4 ? 1 : 0; p.crank = f & 8 ? 1 : 0; p.mv = (f >> 4) & 3; p.loading = f & 64 ? 1 : 0; p.charge = v.getUint8(o + 10); return o + 11; }
  zi(z) { const i = this.zids.indexOf(z); return i < 0 ? 255 : i; }
  sendMe(me) { const b = new Uint8Array(12), v = new DataView(b.buffer); b[0] = 2; Game.packP(v, 1, me, this.zi(me.zone)); this.net.bin(b); }
  snapshot() {
    const ps = [...this.players.values()], ws = Object.entries(this.dir.w).filter(([z]) => ps.some(p => p.zone === z)), b = new Uint8Array(2 + ps.length * 11 + 9 + 1 + ws.reduce((a, [, w]) => a + 2 + w.length * 7, 0)), v = new DataView(b.buffer); let o = 0; b[o++] = 1; b[o++] = ps.length; for (const p of ps) o = Game.packP(v, o, p, this.zi(p.zone));
    const k = this.dir.k; b[o] = k && !k.follow ? this.zi(k.zone) : 255; if (k) { b[o + 1] = k.st; v.setInt16(o + 2, k.x * 200, true); v.setInt16(o + 4, k.z * 200, true); v.setInt16(o + 6, angDiff(0, k.yaw) * 10000, true); b[o + 8] = clamp(k.sp * 20, 0, 255); } o += 9; b[o++] = ws.length;
    for (const [z, W] of ws) { b[o++] = this.zi(z); b[o++] = W.length; for (const w of W) { v.setInt16(o, w.x * 200, true); v.setInt16(o + 2, w.z * 200, true); b[o + 4] = Math.round((angDiff(0, w.yaw) + Math.PI) / 6.2832 * 255); b[o + 5] = w.k * 255; b[o + 6] = w.on ? 1 : 0; o += 7; } } return b;
  }
  readSnapshot(b, me) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let o = 1; const n = b[o++], seen = new Set(); for (let i = 0; i < n; i++) { const id = b[o]; seen.add(id); if (id === me) { o += 11; continue; } o = this.readP(v, o, this.player(id)); } for (const id of [...this.players.keys()]) if (!seen.has(id) && id !== me) { this.players.delete(id); this.v.gone(id); }
    const z = b[o]; this.mon.k = z === 255 ? null : { zone: this.zids[z], st: b[o + 1], x: v.getInt16(o + 2, true) / 200, z: v.getInt16(o + 4, true) / 200, yaw: v.getInt16(o + 6, true) / 10000, sp: b[o + 8] / 20 }; o += 9; const nz = b[o++]; this.mon.w = {}; for (let i = 0; i < nz; i++) { const zi = this.zids[b[o++]], c = b[o++], a = []; for (let j = 0; j < c; j++) { a.push({ x: v.getInt16(o, true) / 200, z: v.getInt16(o + 2, true) / 200, yaw: b[o + 4] / 255 * 6.2832 - Math.PI, k: b[o + 5] / 255, on: b[o + 6] }); o += 7; } this.mon.w[zi] = a; }
  }
  monsters() { return this.net.host ? { k: this.dir.k && !this.dir.k.follow ? this.dir.k : null, w: this.dir.w } : this.mon; }
  goal() { if (!(this.f.ch >= 1)) return null; // what can be walked past; and whatever belongs to an earlier part of the night than something already done is over
    const opt = ['orderRead', 'stove:fire', 'pubIn', 'doc:guests', 'phone1', 'mnvIn', 'schoolIn', 'doc:hook', 'doc:cert', 'marshIn'], F = this.f, gate = ['power', 'mnvOut', 'slides', 'seal', 'punch', 'liftDown', 'doc:cert', 'i:kRadio', 'marshIn', 'marshOut']; let last = 0, from = 0; GOALS.forEach((g, i) => { if (F[g.f]) { last = Math.max(last, g.c); if (gate.includes(g.f)) from = i + 1; } });
    for (let i = from; i < GOALS.length; i++) { const g = GOALS[i]; if (F[g.f] || g.c < last) continue; if (opt.includes(g.f) && GOALS.slice(i + 1).some(n => F[n.f])) continue; return g.alt && g.alt[0](F) ? { ...g, t: g.alt[1] } : g; } return null; }
}
export { KS };
