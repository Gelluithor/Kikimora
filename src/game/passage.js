// Stairs and the lift between two places, the way the old games did it: everything goes black, only the thing itself hangs in the dark,
// the camera moves by itself and you hear every step. Built sixty metres above the world; nobody can hurt you in here.
import { Rig } from './monsters.js';
import { sign } from '../core/tex.js';
import { prop } from '../world/props.js';
import { clamp, lerp, rng as rnd } from '../core/util.js';
const Y = 60, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
// stairs: N steps, U deep, R high, going up towards -z
const N = 13, U = .3, R = .19, SW = .95, PACE = .43, WALK = .7;
// lift: half width of the gate, its height, the depth of the car
// ways on foot: how many steps, seconds for one, metres in one
const WAY = { walk: [9, .52, .78], crawl: [8, .66, 1.02], climb: [10, .5, .42] };
const G = .8, GH = 2.2, D = 1.15, TOP = 10.4; // TOP: from floor to floor
export class Passage {
  constructor(scene) {
    const L = N * U, H = N * R;
    this.stairs = new Rig({ all: { fn: b => {
      for (let i = 0; i < N; i++) { const z = -i * U, y = i * R, t = y + R; b.quad('riser', [-SW, y, z], [SW, y, z], [SW, t, z], [-SW, t, z], [0, 0, 1, 1], { su: 3 }); b.quad('tread', [-SW, t, z + .02], [SW, t, z + .02], [SW, t, z - U], [-SW, t, z - U], [0, 0, 1, 1], { su: 3 }); }
      for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const z = -i * U, y = i * R, a = [s * SW, y - .22, z], c = [s * SW, y - .22 + R, z - U], e = [s * SW, y + R, z - U], f = [s * SW, y + R, z]; s < 0 ? b.quad('concrete', a, c, e, f, [0, 0, .2, .25]) : b.quad('concrete', c, a, f, e, [0, 0, .2, .25]); }
      b.box('concrete', 0, -.2, 1.1, 2 * SW, .2, 2.2); b.box('concrete', 0, H - .2, -L - 1, 2 * SW, .2, 2);
      for (const s of [-1, 1]) { const x = s * (SW - .06), p = [[x, 0, 1.6], [x, 0, .1], [x, H, -L - .1], [x, H, -L - 1.8]]; for (let i = 0; i < 3; i++) { const A = p[i], B = p[i + 1]; b.limb('woodD', [A[0], A[1] + .92, A[2]], [B[0], B[1] + .92, B[2]], .032, .032, 7); b.limb('metalG', [A[0], A[1] + .48, A[2]], [B[0], B[1] + .48, B[2]], .013, .013, 5); const n = i === 1 ? 5 : 2; for (let k = i ? 1 : 0; k <= n; k++) { const q = k / n, v = A.map((c, j) => c + (B[j] - c) * q); b.limb('metalG', v, [v[0], v[1] + .92, v[2]], .018, .018, 5); } } }
    } } });
    const gate = s => b => { for (let i = 0; i < 6; i++) { const x = -s * (i + .5) * G / 6, a = -s * i * G / 6, c = -s * (i + 1) * G / 6; b.box('metal', x, .02, 0, .018, GH - .04, .02, { noao: true }); for (let j = 0; j < 5; j++) { const y = .1 + j * .4; b.limb('metalD', [a, y, .012], [c, y + .38, .012], .008, .008, 4); b.limb('metalD', [a, y + .38, -.012], [c, y, -.012], .008, .008, 4); } } b.box('metalD', -s * G, .02, 0, .035, GH - .04, .04, { noao: true }); };
    this.lift = new Rig({
      // the front, seen from the landing: a steel frame, a dial, a call button. The doors open towards the camera's eye at z > 0
      front: { fn: b => { for (const s of [-1, 1]) b.box('metalG', s * (G + .13), 0, 0, .26, GH + .5, .22); b.box('metalG', 0, GH, 0, 2 * G, .5, .22); b.box('metalY', 0, -.02, .02, 2 * G, .03, .3, { noao: true }); b.box('concrete', 0, -.22, 1.2, 2 * G + .9, .2, 2.7);
        b.card(sign('NÁKLADNÍ VÝTAH', { w: 128, h: 24, bg: '#d9d2bb', fg: '#1a1a18' }), 0, GH + .27, .118, 1, .17, 0); b.card(sign('1 0 -1', { w: 128, h: 32, bg: '#d9d2bb', fg: '#1a1a18', dial: .348 }), 0, GH + .07, .118, .66, .16, 0); b.box('metalD', G + .13, 1.05, .12, .13, .24, .04, { noao: true }); b.box('metalR', G + .13, 1.1, .145, .05, .05, .02, { noao: true }); } },
      call: { at: [G + .13, 1.2, .145], fn: b => b.box('glow', 0, 0, 0, .05, .05, .02, { noao: true, tint: [1, .55, .2] }) },
      needle: { at: [0, GH + .07, .13], fn: b => b.box('metalR', 0, .028, 0, .09, .022, .008, { noao: true }) },
      doorL: { at: [-G / 2, 0, 0], fn: b => b.quad('liftdoor', [-G / 2, 0, 0], [G / 2, 0, 0], [G / 2, GH, 0], [-G / 2, GH, 0], [0, 0, .5, 1]) }, doorR: { at: [G / 2, 0, 0], fn: b => b.quad('liftdoor', [-G / 2, 0, 0], [G / 2, 0, 0], [G / 2, GH, 0], [-G / 2, GH, 0], [.5, 0, 1, 1]) },
      back: { fn: b => { const z = -.12 - 2 * D; b.quad('planksD', [-G - .3, 0, -.1], [G + .3, 0, -.1], [G + .3, 0, z], [-G - .3, 0, z], [0, 0, 2.2, 2.3]); b.quad('metalG', [-G - .3, 0, z], [G + .3, 0, z], [G + .3, GH + .1, z], [-G - .3, GH + .1, z], [0, 0, 2.2, 2]); for (const s of [-1, 1]) { const x = s * (G + .3), p = [x, 0, -.1], q = [x, 0, z], h = v => [v[0], GH + .1, v[2]]; s < 0 ? b.quad('metalG', p, q, h(q), h(p), [0, 0, 2.2, 2]) : b.quad('metalG', q, p, h(p), h(q), [0, 0, 2.2, 2]); } b.box('woodD', 0, .95, z + .03, 2 * G + .5, .1, .05); b.card(sign('ZÁKAZ\nDOPRAVY OSOB', { w: 128, h: 64, bg: '#9c2a22', fg: '#efe5c8' }), 0, 1.5, z + .012, .6, .3, 0); b.box('glow', 0, GH + .02, -D, .3, .05, .16, { noao: true, tint: [1, .8, .5] }); } },
    }, { glow: [1, .62, .3] });
    // the way down, seen from inside: the floor you stand on, the gate, and behind it nothing but what slides past
    this.car = new Rig({
      cage: { fn: b => { b.quad('planksD', [-G - .14, 0, .5], [G + .14, 0, .5], [G + .14, 0, -.06], [-G - .14, 0, -.06], [0, 0, 1.9, .6]); for (const s of [-1, 1]) b.box('metalG', s * (G + .07), 0, 0, .14, GH + .3, .1); b.box('metalG', 0, GH, 0, 2 * G, .3, .1); b.box('metalY', 0, .001, 0, 2 * G, .012, .1, { noao: true }); b.card(sign('1 0 -1', { w: 128, h: 32, bg: '#d9d2bb', fg: '#1a1a18', dial: .348 }), 0, GH + .15, .056, .66, .16, 0); } },
      needle: { at: [0, GH + .15, .066], fn: b => b.box('metalR', 0, .028, 0, .09, .022, .008, { noao: true }) }, gateL: { at: [-G, 0, 0], fn: gate(-1) }, gateR: { at: [G, 0, 0], fn: gate(1) },
      // the wall of the shaft, only as wide as the gate, with a steel beam every 1.3 m and the doors of the two floors in it. Nothing in it hangs in the air
      shaft: { fn: b => { const X = G + .1, z = -.4, wall = (a, c) => { for (let y = a; y < c - .01; y += 1.3) { const e = Math.min(c, y + 1.3); b.quad('brickD', [-X, y, z], [X, y, z], [X, e, z], [-X, e, z], [0, y / 1.2, 1.5, e / 1.2]); } }; wall(-3, 0); wall(GH, TOP); wall(TOP + GH, TOP + GH + 3); for (const y of [-1.5, -.2, GH, 3.5, 4.8, 6.1, 7.4, 8.7, TOP - .2, TOP + GH, TOP + GH + 1.3]) b.box('metalD', 0, y, z + .05, 2 * X, .2, .1); } },
      ...Object.fromEntries([['A', TOP], ['B', 0]].flatMap(([n, y]) => [-1, 1].map(s => [n + (s < 0 ? 'L' : 'R'), { in: 'shaft', at: [s * G / 2, y, -.42], fn: b => b.quad('liftdoor', [-G / 2, 0, 0], [G / 2, 0, 0], [G / 2, GH, 0], [-G / 2, GH, 0], s < 0 ? [0, 0, .5, 1] : [.5, 0, 1, 1]) }]))),
    }, { glow: [1, .62, .3] });
    // the culvert: a concrete pipe with ice at the bottom, threads across it and a little grey light at the far end
    const PR = .98, PL = 12; this.pipe = new Rig({ all: { fn: b => {
      const ring = (z0, z1, r, t) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, c = (i + 1) / 14 * 6.2832, p = (q, z) => [Math.sin(q) * r, 1 + Math.cos(q) * r, z]; b.quad(t, p(a, z0), p(c, z0), p(c, z1), p(a, z1), [i / 14 * 3, z0 / 2, (i + 1) / 14 * 3, z1 / 2], { two: 1 }); } };
      for (let z = 1.6; z > -PL; z -= 1.36) { ring(z, z - 1.3, PR, 'concrete'); ring(z - 1.3, z - 1.36, PR - .035, 'concreteD'); }
      b.quad('ice', [-.62, .24, 1.6], [.62, .24, 1.6], [.62, .24, -PL], [-.62, .24, -PL], [0, 0, .6, 6], { su: 2, sv: 12 }); for (const [x, z, y] of [[-.5, -1.4, .3], [.46, -3.1, .4], [-.42, -5.6, .2], [.5, -7.7, .9]]) b.at(x, .2, z, y, q => q.loft('snow', [[0, .26, .3], [.08, .2, .22], [.15, .01, .01]], 8));
      for (const [z, k] of [[-4.2, 1], [-6.9, -1], [-8.6, 1]]) for (let i = 0; i < 4; i++) { const a = 1.1 + i * .32, r = PR - .02; b.limb('linenW', [k * Math.sin(a) * r, 1 + Math.cos(a) * r, z - i * .1], [k * Math.sin(a - 1.1) * r, 1 + Math.cos(a - 1.1) * r, z - .2 + i * .13], .006, .006, 3); }
      b.cyl('glow', 0, 1, -PL, PR, PR, .02, 14, { rx: Math.PI / 2, bot: true, noao: true, tint: [.2, .25, .31] }); } } }, { glow: [.13, .16, .2] });
    // the road: a trodden path between two banks of snow. It and the few things beside it hang in the dark
    const fake = b => ({ b, R: rnd('passage'), solid: () => ({}), solids: [], lamp() { } }), trod = (b, y, z, i) => b.at(i % 2 ? .15 : -.15, y, z, (i % 3 - 1) * .12, q => q.quad('path', [-.07, 0, .16], [.07, 0, .16], [.07, 0, -.16], [-.07, 0, -.16], [0, 0, .2, .4], { tint: [.5, .52, .58] }));
    this.road = new Rig({ all: { fn: b => { const z = fake(b);
      b.quad('snow', [-1, 0, 2], [1, 0, 2], [1, 0, -13], [-1, 0, -13], [0, 0, 1, 7], { su: 4, sv: 16 }); for (const s of [-1, 1]) { b.quad('snow', s > 0 ? [1, 0, 2] : [-2.1, .5, 2], s > 0 ? [2.1, .5, 2] : [-1, 0, 2], s > 0 ? [2.1, .5, -13] : [-1, 0, -13], s > 0 ? [1, 0, -13] : [-2.1, .5, -13], [0, 0, .6, 7], { sv: 16 }); for (let i = 0; i < 9; i++) prop.mound(z, s * (1.75 + z.R() * .5), 1 - i * 1.6 - z.R(), .8, .45); }
      for (let i = 0; i < 17; i++) trod(b, .012, 1 - i * .78, i); for (let i = 0; i < 5; i++) prop.spruce(z, (i % 2 ? 1 : -1) * (3.1 + z.R() * .5), -1.2 - i * 2.4, .62, false); for (let i = 0; i < 6; i++) { b.box('woodD', 1.5, 0, .4 - i * 2.2, .09, 1.15, .09); b.box('snow', 1.5, 1.15, .4 - i * 2.2, .13, .06, .13); if (i) for (const h of [.55, .95]) b.limb('woodD', [1.5, h, .4 - i * 2.2], [1.5, h + .03, .4 - (i - 1) * 2.2], .025, .025, 4); } } } });
    // the dam: timber steps up a slope of snow, a rail on both sides
    const CR = .2, CU = .42, CN = 14; this.dam = new Rig({ all: { fn: b => { const z = fake(b), T = CN * CU, Y1 = CN * CR; b.quad('snow', [-1.9, 0, 2], [1.9, 0, 2], [1.9, 0, 0], [-1.9, 0, 0], [0, 0, 1.3, .7], { su: 4 }); b.quad('snow', [-1.9, -.02, 0], [1.9, -.02, 0], [1.9, Y1 - .02, -T], [-1.9, Y1 - .02, -T], [0, 0, 1.3, 2.2], { su: 4, sv: 10 }); b.quad('snow', [-1.9, Y1, -T], [1.9, Y1, -T], [1.9, Y1, -T - 3], [-1.9, Y1, -T - 3], [0, 0, 1.3, 1], { su: 4 });
      for (let i = 0; i < CN; i++) { b.box('woodD', 0, i * CR, -i * CU - .1, 1.5, CR, .34); b.box('snow', 0, (i + 1) * CR, -i * CU - .14, 1.4, .025, .22); } for (const s of [-1, 1]) { for (let i = 0; i <= 4; i++) b.box('woodD', s * .95, i / 4 * Y1 - .1, -i / 4 * T, .09, 1.1, .09); b.limb('woodD', [s * .95, .95, .1], [s * .95, Y1 + .95, -T - .1], .035, .035, 5); for (let i = 0; i < 5; i++) prop.mound(z, s * 1.7, 1 - i * .5, .5, .25); } } } });
    this.rigs = [this.stairs, this.lift, this.car, this.pipe, this.road, this.dam]; for (const r of this.rigs) { r.root.position.set(0, Y, 0); r.root.visible = false; scene.add(r.root); } this.kind = null; this.eye = { x: 0, y: Y, z: 0, yaw: 0, pitch: 0, roll: 0, lamp: 0, fov: 62, fade: 1 };
  }
  get on() { return !!this.kind; }
  begin(kind, done) { this.kind = kind; this.t = 0; this.n = 0; this.clack = 0; this.done = done; this.skip = false; this.eye.fade = 1; }
  stop() { this.kind = null; for (const r of this.rigs) r.root.visible = false; }
  // the player may press the key again to be there at once
  tick(dt, play, loop) {
    const o = this.t, t = this.t = o + dt, at = k => o < k && t >= k, e = this.eye, up = this.kind === 'up', walk = up || this.kind === 'down', way = WAY[this.kind], end = way ? WALK + way[0] * way[1] + .7 : walk ? WALK + N * PACE + 1 : 11.4; e.roll = 0; e.fade = t < .12 || t > end - .42 || this.skip ? 1 : 0;
    if (this.skip) this.gone = (this.gone || 0) + dt; else this.gone = 0; if (t >= end || this.gone > .3) { const f = this.done; this.stop(); loop(null); f(); return e; }
    this.stairs.root.visible = walk; this.pipe.root.visible = this.kind === 'crawl'; this.road.root.visible = this.kind === 'walk'; this.dam.root.visible = this.kind === 'climb'; if (way) { this.go(t, way, e, play); loop({ vol: t > end - .5 ? 0 : this.kind === 'crawl' ? .5 : .34, verb: 0 }, this.kind === 'crawl' ? 'pipe' : 'wind'); } else if (walk) { this.walk(t, up, e, play); loop({ vol: t > end - .5 ? 0 : .4, verb: 0 }, 'room'); } else this.ride(t, dt, at, e, play, loop); return e;
  }
  // on the snow, on the steps of the dam, on all fours in the pipe: the body gives a push, glides and rests
  go(t, [n, pace, len], e, play) {
    const k = this.kind, s = clamp((t - WALK) / pace, 0, n), i = Math.min(n - 1, s | 0), f = s - i, crawl = k === 'crawl', p = i + ease(f / (crawl ? .8 : .95)), m = Math.floor(s + .3), side = m % 2 ? 1 : -1, push = s < n ? Math.sin(Math.min(1, f) * Math.PI) : 0, on = s > 0 && s < n ? 1 : 0; if (m !== this.n && m <= n) { this.n = m; if (crawl) { play('crawl', .9, .94 + (m % 2) * .08, .8); if (m % 3 === 1) play('drip', .3, 1, 1); if (m === 3 || m === 6) play('pant', .22, .92, .7); } else if (k === 'climb') { play('plank', .8, .94 + (m % 2) * .08, .25); if (m % 3 === 0) play('creak', .14, .85, .3); if (m === 4 || m === 8) play('pant', .22, 1, .1); } else play('snow', .85, .94 + (m % 2) * .08, .12); }
    this.sway = lerp(this.sway || 0, side * on * (crawl ? .09 : .05), .07); e.x = this.sway; e.roll = this.sway * (crawl ? .55 : .16); e.yaw = crawl ? this.sway * .5 : 0; e.z = 1.2 - ease(t / WALK) * .3 - p * len;
    if (crawl) { e.y = Y + .74 + push * .05; e.pitch = -.1 + push * .05; e.fov = 68; e.lamp = .62; this.pipe.light([.085, .092, .1]); } else if (k === 'climb') { e.y = Y + 1.55 + clamp((.55 - e.z) / .42 * .2, 0, 2.8) + push * .03; e.pitch = -.1 + .1 * s / n; e.fov = 62; e.lamp = .85; this.dam.light([.1, .115, .14]); } else { e.y = Y + 1.55 + push * .035; e.pitch = -.13; e.fov = 62; e.lamp = .85; this.road.light([.1, .115, .14]); }
  }
  walk(t, up, e, play) { // one foot, a breath, the other foot: the camera rises with every step and rests on it
    const s = clamp((t - WALK) / PACE, 0, N), i = Math.min(N - 1, s | 0), f = s - i, p = i + ease(f / .72), n = Math.floor(s + .35), side = n % 2 ? 1 : -1, near = ease(t / WALK) * .35, out = ease((t - WALK - N * PACE) / 1) * .5; if (n !== this.n && n <= N) { this.n = n; play('stair', .85, up ? (n % 2 ? .96 : 1.03) : (n % 2 ? .88 : .95), .55); }
    const y = p * R, bump = Math.sin(Math.min(1, f / .72) * Math.PI) * .035 * (s < N ? 1 : 0); this.sway = lerp(this.sway || 0, side * .045, .08); e.x = this.sway; e.roll = this.sway * .16; e.fov = 60;
    if (up) { e.z = 1.25 - near - p * U - out; e.y = Y + 1.5 + y + bump; e.yaw = 0; e.pitch = -.12 + .1 * (s / N) + bump * .5; } else { e.z = -N * U - .75 + near + p * U + out; e.y = Y + N * R + 1.55 - y + bump; e.yaw = Math.PI; e.pitch = -.64 + .24 * (s / N) - bump * .5; }
    e.lamp = up ? 1 : 1.35; this.stairs.light([.12, .11, .098]);
  }
  ride(t, dt, at, e, play, loop) {
    const down = this.kind === 'lift-', cut = 4.3, inside = t > cut, L = this.lift, C = this.car; L.root.visible = !inside; C.root.visible = inside; e.x = 0; e.yaw = 0; e.lamp = .8; const from = down ? 0 : .23; // the dial reads 1 0 -1 from the left; the mill is 0, the dryers are -1
    if (at(.55)) { play('breaker', .8, 1.15); play('chain', .3, .8, .6); } if (at(1)) play('bigdoor', .7, 1.2); if (at(2.35)) play('breaker', .35, .7); for (const k of [2.55, 3, 3.45]) if (at(k)) play('stair', .6, .9, .6);
    if (!inside) { const g = ease((t - 1.05) / 1.25) * G * .97, m = ease((t - 2.3) / 1.9), f = (t - 2.3) / .45; const q = g / G; L.p.doorL.position.x = -lerp(G / 2, G + .13, q); L.p.doorR.position.x = lerp(G / 2, G + .13, q); L.p.doorL.scale.x = L.p.doorR.scale.x = lerp(1, .26, q); /* they fold away behind the frame */ L.p.doorL.position.z = L.p.doorR.position.z = -.115; L.p.call.visible = t > .55; L.p.needle.position.x = from; e.z = 3.5 - ease(t / 2) * .35 - m * 2.75; e.y = Y + 1.5 + (m > 0 && m < 1 ? Math.abs(Math.sin(f * Math.PI)) * .03 : 0); e.pitch = .02 - m * .04; e.fov = 60; e.fade = Math.max(e.fade, t > cut - .25 ? 1 : 0); const w = .15 + ease((t - 1.05) / 1.2) * .1; L.light([w, w * .86, w * .66]); return; }
    // inside, turned round: the gate shuts, a jolt, and the lamps begin to pass
    const go = 5.7, halt = 9.4, k = clamp((t - go) / (halt - go)), a = .2, c = .16, full = 1 - a / 2 - c / 2, d = (k < a ? k * k / (2 * a) : k > 1 - c ? full - (1 - k) ** 2 / (2 * c) : k - a / 2) / full, sp = k <= 0 || k >= 1 ? 0 : Math.min(1, k / a, (1 - k) / c), y = TOP * (down ? d : 1 - d), jolt = Math.max(0, 1 - Math.abs(t - go - .06) / .22, 1 - Math.abs(t - halt - .06) / .26);
    if (at(4.65)) play('bigdoor', .55, 1.35); if (at(5.4)) play('breaker', .9, .8); if (at(go)) { play('powerup', .5, .8); play('knock1', .7, .6); } if (at(halt - .7)) play('creak', .8, .6); if (at(halt)) { play('breaker', 1, .6); play('knock1', .6, .5); play('powerdown', .35, .9); } if (at(halt + .45)) play('bigdoor', .6, 1.2); if (at(halt + 1.25)) play('stair', .6, .9, .6);
    loop(sp > 0 ? { vol: .75 * sp, rate: .5 + .3 * sp, verb: .5 } : null); this.clack += sp * dt * 1.7; if (this.clack > 1) { this.clack -= 1; play('stone', .3, .55, .8); }
    const open = 1 - ease((t - 4.6) / .8) + ease((t - halt - .4) / .9); for (const n of ['gateL', 'gateR']) C.p[n].scale.x = Math.max(.14, 1 - open * .86); C.p.shaft.position.y = y - TOP; { const q = ease((t - halt - .55) / .9); for (const n of ['A', 'B']) { const k = n === (down ? 'B' : 'A') ? q : 0; for (const s of ['L', 'R']) { const m = C.p[n + s]; m.position.x = (s === 'L' ? -1 : 1) * lerp(G / 2, G + .1, k); m.scale.x = lerp(1, .2, k); } } } C.p.needle.position.x = .23 * (down ? d : 1 - d);
    const pass = sp > 0 ? Math.max(0, Math.sin((y - TOP) / 1.3 * Math.PI)) ** 4 * .35 : 0, dip = t > 7.3 && t < 7.9 && Math.sin(t * 47) > -.2 ? .25 : 1, w = .16 * dip; C.light([w + pass * .2, w * .85 + pass * .12, w * .66 + pass * .05]);
    const lean = ease((t - halt - .9) / 1.1), r = () => (Math.random() - .5) * (sp * .006 + jolt * .05); e.x = r() + Math.sin(t * .9) * .015; e.y = Y + 1.5 + r() - jolt * .03; e.z = 1.95 - ease((t - cut) / 5) * .25 - lean * 1.3; e.pitch = (down ? -.03 : .05) * sp + .02 + r() * .3; e.roll = r() * .4; e.fov = 62; e.lamp = .62 * dip; e.fade = Math.max(e.fade, t < cut + .12 ? 1 : 0);
  }
}
