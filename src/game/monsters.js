import * as THREE from 'three/webgpu';
import { abs, dot, float, normalize, normalView, positionView, sin, smoothstep, time, uniform, vec3, vec4 } from 'three/tsl';
import { Builder, setLod } from '../world/kit.js';
import { dynMat } from '../core/gfx.js';
import { kikiParts, woundBody, woundArm, over, sleeve, HELMET, avatarParts } from './bodies.js';
import { clamp, angDiff, dist2, damp, lerp } from '../core/util.js';

let gm = null; const ghostMat = () => { if (gm) return gm; const m = gm = new THREE.MeshBasicNodeMaterial(), rim = float(1).sub(abs(dot(normalize(normalView), normalize(positionView.negate())))); m.colorNode = vec4(vec3(1, .62, .22).mul(sin(time.mul(3.2)).mul(.18).add(.82)), smoothstep(.38, .92, rim).mul(.95).add(.06).mul(uniform(1).onObjectUpdate(({ object }) => object.parent?.userData.k ?? 1))); m.transparent = true; m.depthTest = m.depthWrite = false; m.fog = false; return m; };
// ---------- rig: named pivots, each with its own little mesh
export class Rig {
  constructor(parts, glow = {}) {
    this.root = new THREE.Group(); this.amb = new THREE.Color(.1, .1, .12); this.p = {};
    for (const [n, d] of Object.entries(parts)) {
      const g = new THREE.Group(); g.position.set(...(d.at || [0, 0, 0])); g.rotation.order = 'YXZ'; if (d.fn) { const b = new Builder(); d.fn(b); const m = b.build(null, null, 0, .06); m.traverse(o => { if (o.isMesh) { const t = o.userData.tex; o.userData.amb = this.amb; o.material = dynMat(t, glow[t] ? { glow: glow[t] } : {}); o.castShadow = true; o.receiveShadow = false; } }); g.add(m); }
      (d.in ? this.p[d.in] : this.root).add(g); this.p[n] = g;
    }
  }
  // the same figure as a glowing edge that shows through walls
  ghost(part) { const g = this.gh = new THREE.Group(); this.p[part].traverse(o => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, ghostMat()); m.renderOrder = 50; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; g.add(m); } }); g.visible = false; return g; }
  far(k) { if (k !== this._far) { this._far = k; setLod(this.root, k); } }
  light(c) { this.amb.setRGB(c[0], c[1], c[2]); }
}

export class KikiModel extends Rig {
  constructor() { super(...kikiParts()); this.p.head.traverse(o => { o.castShadow = false; }); /* her nose must not hide her eyes from the torch */ this.t = 0; this.jaw = 0; }
  pose(st, dt, speed) { // stepped at 11 fps: she moves like something animated by hand
    this.t += dt; this.acc = (this.acc || 0) + dt; if (this.acc < 1 / 11) return; this.acc = 0; const t = this.t, p = this.p, s = Math.sin, j = () => (Math.random() - .5); const jaw = st === 3 ? .62 + j() * .22 : st === 5 ? .8 : st === 4 ? .16 + s(t * 5) * .08 : .03 + Math.max(0, s(t * .9)) * .06; this.jaw += (jaw - this.jaw) * .6; p.jaw.rotation.x = this.jaw; p.jaw.position.y = -.06 - this.jaw * .03;
    const w = t * (st === 3 ? 13 : speed > .3 ? 6.4 : 0), run = st === 3;
    if (st === 0) { // spinning
      p.hips.position.y = .62; p.torso.rotation.set(.18 + s(t * 2) * .03, s(t) * .05, 0); p.neck.rotation.x = .3; p.head.rotation.set(.12, s(t * .7) * .12, .08);
      p.legL.position.y = p.legR.position.y = .6; p.legL.rotation.set(-1.25, .25, 0); p.legR.rotation.set(-1.25 + s(t * 6) * .12, -.25, 0); p.shinL.rotation.x = 1.5; p.shinR.rotation.x = 1.5 - s(t * 6) * .12; /* elbows back, hands at the wheel: nothing of her reaches past it */ p.armR.rotation.set(.22 + s(t * 6) * .14, 0, -.12); p.foreR.rotation.set(-1.8 - s(t * 6) * .16, 0, .1); p.handR.rotation.x = .5 + s(t * 6) * .3; p.armL.rotation.set(.1, 0, .12); p.foreL.rotation.set(-1.95 + s(t * 3) * .14, 0, -.12); p.handL.rotation.x = .75 + s(t * 3) * .25; return;
    }
    p.foreL.rotation.y = p.foreR.rotation.y = p.foreL.rotation.z = p.foreR.rotation.z = 0;
    if (st === 5) { // cut: she is down on her haunches, holds her face and shakes. She does not go anywhere
      p.hips.position.y = .56 + j() * .012; p.legL.position.y = p.legR.position.y = .54; p.torso.rotation.set(.78 + j() * .05, j() * .06, j() * .04); p.neck.rotation.x = .35; p.head.rotation.set(.3, j() * .3, j() * .25); for (const [L, S, y] of [['legL', 'shinL', .3], ['legR', 'shinR', -.3]]) { p[L].rotation.set(-1.75, y, 0); p[S].rotation.x = 2.2; } p.armL.rotation.set(-1.0 + j() * .1, 0, .2); p.armR.rotation.set(-1.0 + j() * .1, 0, -.2); p.foreL.rotation.set(-2.25 + j() * .12, 0, -.3); p.foreR.rotation.set(-2.25 + j() * .12, 0, .3); p.handL.rotation.x = p.handR.rotation.x = -.5 + j() * .3; return;
    }
    p.hips.position.y = 1.12 + (run ? Math.abs(s(w)) * .09 : Math.abs(s(w)) * .03) - (run ? .1 : 0); p.legL.position.y = p.legR.position.y = p.hips.position.y - .02;
    p.torso.rotation.set(run ? .72 : .3 + s(t * 1.3) * .04, s(w) * .12, s(w * .5) * .05); p.neck.rotation.x = run ? -.35 : .05; p.head.rotation.set(run ? -.3 : -.12, st === 4 ? s(t * 2.2) * .9 : j() * .1, (Math.random() < .07 ? 1.1 : .12) * (s(t * .7) > 0 ? 1 : -1));
    for (const [L, S, o] of [['legL', 'shinL', 0], ['legR', 'shinR', Math.PI]]) { p[L].rotation.set(s(w + o) * (run ? .95 : .5) - .22, 0, 0); p[S].rotation.x = Math.max(0, s(w + o + 1.2)) * (run ? 1.1 : .6) + .15; }
    if (run) { p.armL.rotation.set(-1.75 + s(w) * .22, 0, -.12); p.armR.rotation.set(-1.75 - s(w) * .22, 0, .12); p.foreL.rotation.x = -.3 + j() * .2; p.foreR.rotation.x = -.3 + j() * .2; p.handL.rotation.x = p.handR.rotation.x = -.5 + j() * .5; }
    else { p.armL.rotation.set(-.25 + s(w) * .16, 0, .1); p.armR.rotation.set(-.35 - s(w) * .16, 0, -.1); p.foreL.rotation.x = -.35; p.foreR.rotation.x = -.6; p.handL.rotation.x = s(t * 3) * .2; p.handR.rotation.x = s(t * 3.4) * .25; }
  }
}

export class WitnessModel extends Rig {
  constructor(crew, v = 0) {
    super({ body: { fn: b => { woundBody(b, crew ? 0 : v); if (crew) { HELMET(b); over(b, 'metalY', [[.7, .034], [1.08, .026], [1.45, .024]], { uv: [0, 0, 2, 2] }); over(b, 'linenW', [[.86, .042], [.92, .042]], { uv: [0, 0, 3, .3] }); } for (let i = 0; i < 4; i++) b.card('threads', Math.sin(i * 1.57) * (v ? .33 : .28), .1, Math.cos(i * 1.57) * (v ? .28 : .23), .34, 1.1, i * 1.57); } }, armA: { in: 'body', at: [.24, 1.37, .03], fn: b => woundArm(b, 1, sleeve(v, crew)) }, armB: { in: 'body', at: [-.24, 1.37, .03], fn: b => woundArm(b, 0, sleeve(v, crew)) },
      maw: { in: 'body', at: [0, 1.648, .112], fn: b => { b.cyl('black', 0, 0, -.012, .043, .043, .02, 14, { rx: Math.PI / 2, bot: true, noao: true }); /* a rim of torn linen, no two shreds alike, and threads still holding across */ for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), l = .008 + (i * 7 % 5) * .0035; b.limb(i % 3 ? 'linenW' : 'metalR', [c * .047, q * .047, .006], [c * (.043 - l), q * (.043 - l), .02 + (i % 4) * .005], .0075, .0015, 4); } for (const x of [-.024, -.004, .019]) b.limb('metalR', [x, .042, .014], [x + .007, -.042, .014], .0017, .0017, 3); } },
      eyes: { in: 'body', at: [0, 1.728, .108], fn: b => { for (const s of [-1, 1]) { b.cyl('black', s * .042, 0, -.006, .02, .02, .016, 10, { rx: Math.PI / 2, bot: true, noao: true }); b.box('glow', s * .042, -.003, .013, .007, .007, .005, { noao: true, tint: [1, .9, .75] }); } } } }, { glow: [1, .9, .75] }); this.p.maw.visible = this.p.eyes.visible = false;
  }
  set(k) { this.p.armA.rotation.x = .9 - k * 1.1; this.p.armB.rotation.x = 1.1 - k * 1.2; this.p.body.rotation.x = k * .16; this.p.body.rotation.z = Math.sin(k * 40) * .05; }
  // the bound one has you. t: seconds since the blow. It is there at once, both arms over your shoulders; a third of a second later the linen over the mouth tears and it screams into your face
  scare(t) { const p = this.p, rip = clamp((t - .32) / .07), j = () => Math.random() - .5, sh = Math.sin(t * 61) * (.03 + .05 * rip); p.maw.visible = p.eyes.visible = t > .3; p.maw.scale.set(1 + rip * .25 + j() * .1 * rip, .2 + rip * 1.15 + j() * .25 * rip, 1); p.body.rotation.set(-.1 + sh + rip * .06, j() * .05, .3 * (1 - clamp(t / .3)) - .12 * rip + sh); p.armA.rotation.set(-.85 + sh * 3, -.28, 0); p.armB.rotation.set(-.7 - sh * 3, .28, 0); return t < .32 ? 1 - .36 * clamp(t / .06) : .64 - .16 * rip + Math.sin(t * 40) * .015; }
  rest() { this.p.maw.visible = this.p.eyes.visible = false; this.p.body.rotation.set(0, 0, 0); this.p.armA.rotation.set(.9, 0, 0); this.p.armB.rotation.set(1.1, 0, 0); }
}

// ---------- players as others see them
export class Avatar extends Rig {
  constructor(i) { super(avatarParts(i)); this.p.cocoon.visible = false; this.ph = 0; }
  pose(P, dt, sp) {
    const p = this.p, s = Math.sin, down = P.down > 0; p.cocoon.visible = down; for (const k of ['hips', 'legL', 'legR']) p[k].visible = !down; if (down) { p.cocoon.rotation.z = s(performance.now() / 160) * .05; return; }
    sp = Math.min(sp, 5.2); this.ph += dt * sp * 2.35; const w = this.ph, a = clamp(sp / 4, 0, 1), cr = P.crouch ? 1 : 0; this.cr = damp(this.cr || 0, cr, 10, dt); const c = this.cr;
    p.hips.position.y = .88 - c * .34 + Math.abs(s(w)) * .04 * a; p.legL.position.y = p.legR.position.y = p.hips.position.y - .02; p.torso.rotation.set(.05 + c * .3 + a * .12, s(w) * .08, 0); p.head.rotation.x = -P.pitch * .8 - c * .34;
    p.legL.rotation.x = s(w) * .75 * a - c * 1.1; p.legR.rotation.x = -s(w) * .75 * a - c * 1.1; p.shinL.rotation.x = Math.max(0, -s(w - .7)) * a + c * 1.75; p.shinR.rotation.x = Math.max(0, s(w - .7)) * a + c * 1.75; p.armL.rotation.set(-s(w) * .6 * a - (P.crank ? 1.1 : 0), 0, .08); p.foreL.rotation.x = -.4 - (P.crank ? .6 + s(performance.now() / 60) * .2 : 0); p.armR.rotation.set((P.torch ? -.75 - P.pitch : s(w) * .6 * a), 0, -.08); p.foreR.rotation.x = P.torch ? -.8 : -.4;
  }
}

// ============================================================ host side minds
export const KS = { SPIN: 0, HUNT: 1, INVEST: 2, CHASE: 3, SEARCH: 4, STUN: 5, BACK: 6, LURED: 7 };
// how far from the mouth of a burning stove she will not come. Small on purpose: you have to stand at the fire
export const SAFE = 2.7;
const canPass = F => s => (s.door ? (F[s.door] || !s.locked) : s.when ? !s.when(F) : false);

// what the three winters change in their heads, not only in their legs. eye, ear: how far; cone: how wide; quick: how fast she is sure; calm: how fast a suspicion fades;
// run: added to her pace; track: for how many seconds after losing you she still knows where you went; lost: when she gives a chase up; search: how long she looks round;
// lists: wardrobes she opens after a chase and otherwise; find: the chance that she looks well, after a chase and otherwise; known: how much more in a place you have used before;
// near: her rounds keep this close to you; again: after a search she goes on hunting instead of going back; peek: how long she remembers having seen you hide; follow: seconds behind you through a door
// w*: the bound ones. reach: of their leash; still: how far and how exactly you have to look at them to stop them; keep: seconds they go on after losing you; dark: you can creep past them without a light
export const MIND = [
  { eye: .72, ear: .72, cone: .95, quick: .65, calm: .9, run: -.45, track: .9, lost: 4.5, search: 6, lists: [1, 0], find: [.12, 0], known: 0, near: 0, again: 0, peek: 1.2, follow: 1.6, dw: 1.1, stun: 7, up: 3.4, spin: 1.4, wPace: .7, wReach: .7, wStill: [20, 13, .85], wKeep: 0, wDark: 1, wRest: 1.5 },
  { eye: 1, ear: 1, cone: 1.15, quick: 1, calm: .45, run: 0, track: 2.2, lost: 8, search: 10, lists: [2, 1], find: [.28, .07], known: .1, near: 12, again: 0, peek: 2.4, follow: 0, dw: .75, stun: 5, up: 2.5, spin: 1, wPace: 1, wReach: 1, wStill: [17, 10, .74], wKeep: 1.5, wDark: 0, wRest: 1 },
  { eye: 1.32, ear: 1.3, cone: 1.4, quick: 1.5, calm: .2, run: .3, track: 4, lost: 14, search: 18, lists: [4, 2], find: [.42, .2], known: .25, near: 8, again: 1, peek: 4, follow: -.6, dw: .4, stun: 3.5, up: 1.7, spin: .7, wPace: 1.3, wReach: 1.4, wStill: [13, 7, .6], wKeep: 8, wDark: 0, wRest: .65 },
  { eye: 1.55, ear: 1.5, cone: 1.7, quick: 2, calm: .12, run: .4, track: 6, lost: 20, search: 24, lists: [6, 3], find: [.55, .32], known: .3, near: 6, again: 1, peek: 6, follow: -1, dw: .25, stun: 2.5, up: 1.2, spin: .5, wPace: 1.34, wReach: 1.8, wStill: [11, 5, .5], wKeep: 15, wDark: 0, wRest: .45 }];

export class Director {
  get mind() { return MIND[this.g.diff] || MIND[1]; }
  hid(Z, p) { const h = this.hideOf(Z, p); if (h) { const k = Z.id + Z.hides.indexOf(h); this.known.set(k, (this.known.get(k) || 0) + 1); } } // where somebody has hidden before her eyes
  constructor(g) { this.g = g; this.k = null; this.w = {}; this.cool = 0; this.reset(20); }
  reset(grace = 20) { if (!this.known || !(this.g.diff >= 2)) this.known = new Map(); /* only the worst winters remember your hiding places over a death */ this.k = null; this.cool = grace; this.w = {}; this.noises = []; }
  noise(zone, x, z, r, pid) { this.noises.push({ zone, x, z, r, pid }); }
  tick(dt) {
    const g = this.g, F = g.f, live = [...g.players.values()].filter(p => !(p.down > 0) && p.zone && !p.loading);
    this.cool -= dt; this.pick(dt, live); if (this.k) this.kiki(dt, live); if (this.k) this.unstick(dt, live); this.witness(dt, live); this.noises = [];
  }
  pick(dt, live) {
    const g = this.g, F = g.f, k = this.k;
    if (k) { const Z = g.zones[k.zone], here = live.some(p => p.zone === k.zone); if (!Z.kiki || !Z.kiki.when(F)) { const s = Z.kiki && Z.spawns[Z.kiki.leave]; /* her reason to be here is over: she walks out by the door, and is not blown out like a candle before somebody's eyes */ if (s && !k.follow) { k.leave = (k.leave || 0) + dt; if (k.leave < 1 || k.leave < 20 && !this.unseen(Z, k, live.filter(p => p.zone === k.zone))) return; g.sfxAt(k.zone, 'bigdoor', s.x, s.z, .8); } this.k = null; this.cool = 4; return; } k.alone = here ? 0 : (k.alone || 0) + dt;
      if (k.follow) { k.follow.t -= dt; if (k.follow.t <= 0) { const f = k.follow, to = g.zones[f.zone]; k.follow = null; if (to.kiki && to.kiki.when(F) && live.some(p => p.zone === f.zone)) { const s = to.spawns[f.spawn]; const dirt = to.stoves.some(q => q.lit(F) && dist2(q.x, q.z, s.x, s.z) < 3.4); if (!dirt) { this.enter(f.zone, s.x, s.z, KS.SEARCH, 9); g.sfxAt(f.zone, 'bigdoor', s.x, s.z, .7); return; } } this.k = null; this.cool = 9; } return; }
      if (!here && k.alone > (live.length ? 7 : 60)) { this.k = null; this.cool = 5; } return; }
    if (!live.length) return;
    const cand = live.map(p => p.zone).filter(z => { const Z = g.zones[z]; return Z.kiki && Z.kiki.when(F) && Z.nests.length && (this.cool <= 0 || Z.kiki.guard); /* where she keeps watch she is at home already */ }); if (!cand.length) return;
    const zone = cand[Math.random() * cand.length | 0], Z = g.zones[zone], ps = live.filter(p => p.zone === zone); let best = null, bd = -1; for (const n of Z.kiki.seat ? [Z.kiki.seat(F)] : Z.nests) { if (!this.unseen(Z, n, ps, Z.kiki.guard ? 1.5 : this.cool < -45 ? 6 : 8)) continue; const d = Math.min(...ps.map(p => dist2(p.x, p.z, n.x, n.z))) + Math.random() * 5; if (d > bd) { bd = d; best = n; } }
    if (!best) return; /* everybody is looking: she waits */
    this.enter(zone, best.x, best.z, KS.SPIN, Z.kiki.first || this.spinT(Z)); this.k.nest = best; this.k.yaw = best.ry ?? this.k.yaw; if (Z.kiki.guard && F.wheelDone) g.set('hushed', 0);
  }
  unseen(Z, q, ps, far = 7) { return ps.every(p => dist2(p.x, p.z, q.x, q.z) > far && !Z.los(p.x, p.z, q.x, q.z, this.g.f, 1.2)); }
  // on her rounds she walks round fires and lanterns instead of stopping short of them (if she stands in the light already she may walk out of it)
  dread(Z, k) {
    if (k.brave > 0 || this.safe(Z, k.x, k.z) || !(Z.stoves.length || Z.kiki.lantern)) return null; const N = Z.N, F = this.g.f, id = Z.stoves.map(s => s.lit(F) ? 1 : 0).join(''); if (Z._dread && Z._dread.id === id && Z._dread.N === N) return Z._dread.m;
    const m = new Uint8Array(N.w * N.h); for (let j = 0; j < N.h; j++) for (let i = 0; i < N.w; i++) if (this.safe(Z, i / 2, j / 2, SAFE + .15)) m[j * N.w + i] = 1; Z._dread = { id, N, m }; return m;
  }
  // She never stands about. Whoever sits at the wheel, listens at a wardrobe, reels from a flare or bends over the music box has a reason; anything else that keeps
  // her within a step of one place for a few seconds is a corner she cannot get out of, and she goes somewhere else.
  unstick(dt, live) {
    const k = this.k, Z = this.g.zones[k.zone], why = k.follow || k.st === KS.SPIN || k.st === KS.STUN || k.chk || (k.st === KS.LURED && dist2(k.x, k.z, k.lx, k.lz) < 1.2); if (why || k.ax === undefined || dist2(k.ax, k.az, k.x, k.z) > .8) { k.ax = k.x; k.az = k.z; k.at = 0; if (!why && k.moved !== undefined) k.moved += dt; if (k.moved > 3) k.jam = 0; k.brave = Math.max(0, (k.brave || 0) - dt); return; }
    k.brave = Math.max(0, (k.brave || 0) - dt); k.at += dt; if (k.at < (k.st === KS.CHASE ? 2.5 : k.jam ? 1.8 : 4.2)) return; k.at = 0; k.moved = 0; k.jam = (k.jam || 0) + 1; k.barred = 0; k.dw = null; k.pull = null;
    if (k.jam > 1) { const c = Z.N, seen = live.some(p => p.zone === k.zone && Z.los(p.x, p.z, k.x, k.z, this.g.f)); let b = null, bd = 1e9; for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) { const q = j * c.w + i, d = dist2(i / 2, j / 2, k.x, k.z); if (!c.g[q] && !c.d.has(q) && c.c[q] >= .45 && d < bd && d > .3) { bd = d; b = { x: i / 2, z: j / 2 }; } } if (b && bd > .8 && (seen || k.jam < 5)) b = null; if (!seen && k.jam > 6 && this.unseen(Z, k.nest, live.filter(p => p.zone === k.zone))) b = k.nest; if (b) { k.x = b.x; k.z = b.z; } }
    const far = [...Z.patrol, ...Z.nests].filter(p => dist2(p.x, p.z, k.x, k.z) > 5).sort(() => Math.random() - .5); for (const p of [...far.slice(0, 5), ...far.slice(0, 2)].map((p, i) => i === Math.min(5, far.length) ? (k.brave = 9, p) : p)) { const w = Z.path(k.x, k.z, p.x, p.z, this.pass(Z), 9000, .7, this.dread(Z, k)); if (w && w.length > 4) { k.st = KS.HUNT; k.t = Math.max(14, Math.min(40, k.t)); k.chk = null; k.list = []; k.path = null; k.pt = 0; k.gx = p.x; k.gz = p.z; k.arr = 0; k.wait = 1; k.grace = Math.max(k.grace, 1); return; } }
  }
  // and she does not go back to the seat she has just left
  otherNest(Z, k) { if (Z.kiki.seat) return Z.kiki.seat(this.g.f); const l = Z.nests.filter(n => n !== k.nest); return l.length ? l[Math.random() * l.length | 0] : k.nest; }
  spinT(Z) { const s = Z.kiki.spin; return (s[0] + Math.random() * (s[1] - s[0])) * this.mind.spin * .72; }
  enter(zone, x, z, st, t) { this.k = { zone, x, z, yaw: Math.random() * 6, st, t, see: new Map(), path: null, pt: 0, nest: this.g.zones[zone].nests[0], sp: 0, grace: 0 }; }
  // back on her seat she shuts the doors, so that the next time she comes out it can be heard
  home(k, Z, ps) { const g = this.g; k.called = 0; if (g.f.wheelDone) { g.set('hushed', 0); return; } for (const D of Z.doors) if (Z.kiki.guard.includes(D.id) && g.f[D.flag] && !ps.some(p => dist2(p.x, p.z, D.cx, D.cz) < 1.4)) { g.set(D.flag, 0); g.sfxAt(Z.id, 'doorshut', D.cx, D.cz, 1); } if (!k.told2 && k.told) { k.told2 = 1; for (const p of ps) g.tip(p.id, 'The shed door has closed. She is sitting again.', 'Dveře kůlny se zavřely. Zase sedí.'); } }
  set(k, st, t) { if (k.st === st) return; const g = this.g; if (k.st === KS.SPIN && g.zones[k.zone].kiki.guard && g.f.wheelDone && !g.f.hushed && k.spun) { g.set('hushed', 1); g.sfxAt(k.zone, 'snap', k.x, k.z, 1); } /* she gets up from the wheel and it stops */ k.st = st; k.t = t; k.path = null; k.pt = 0; k.nop = false; k.brave = 0; k.chk = null; if (st === KS.CHASE) k.hot = 1; if (st === KS.BACK) k.nest = this.otherNest(this.g.zones[k.zone], k); if (st === KS.SPIN || st === KS.BACK) k.hot = 0; if (st === KS.SEARCH) { const Z = g.zones[k.zone], x = k.tx ?? k.x, z = k.tz ?? k.z; const N = this.mind; k.list = Z.hides.map((h, i) => [dist2(h.ox, h.oz, x, z), h, N.known && this.known.has(Z.id + i) ? N.known * 24 : 0]).filter(q => q[0] < 7 + q[2] && !this.safe(Z, q[1].ox, q[1].oz)).sort((a, b) => a[0] - a[2] - b[0] + b[2]).slice(0, N.lists[k.hot ? 0 : 1]).map(q => q[1]); /* those you have used come first */ } if (st === KS.CHASE) g.sfxAt(k.zone, 'scream', k.x, k.z, 1); if (st === KS.HUNT) g.sfxAt(k.zone, 'clicks', k.x, k.z, .5); if (st === KS.INVEST) g.sfxAt(k.zone, 'notice', k.x, k.z, .8); }
  safe(Z, x, z, r = SAFE) { const F = this.g.f; for (const s of Z.stoves) if (s.lit(F) && dist2(s.lx, s.lz, x, z) < r && !Z.blocked(s.lx, s.lz, x, z)) return true; if (Z.kiki && Z.kiki.lantern) for (const l of Z.lanterns) if (dist2(l.x, l.z, x, z) < Z.kiki.lantern) return true; return false; }
  go(k, Z, tx, tz, sp, dt) { // follow a path, open doors, refuse the warm
    const F = this.g.f; k.pt -= dt; if (k.pt <= 0 || (!k.path && !k.nop)) { k.path = Z.path(k.x, k.z, tx, tz, this.pass(Z), 9000, .7, k.st === KS.HUNT || k.st === KS.BACK || k.st === KS.SEARCH ? this.dread(Z, k) : null); k.nop = !k.path; k.pt = k.st === KS.CHASE ? .3 : 1; } if (!k.path || !k.path.length) { k.sp = 0; return !k.path ? null : true; }
    let n = k.path[0]; while (n && dist2(n.x, n.z, k.x, k.z) < .3) { k.path.shift(); n = k.path[0]; } if (!n) { k.sp = 0; return true; }
    const d = dist2(n.x, n.z, k.x, k.z), st = Math.min(d, sp * dt), nx = k.x + (n.x - k.x) / d * st, nz = k.z + (n.z - k.z) / d * st;
    if (!(k.brave > 0) && this.safe(Z, nx, nz) && !this.safe(Z, k.x, k.z)) { k.sp = 0; k.barred = (k.barred || 0) + dt; return null; }
    for (const D of Z.doors) if (!F[D.flag] && dist2(D.cx, D.cz, nx, nz) < 1.1 && !this.locked(D)) { if (k.dw !== D.flag) { k.dw = D.flag; k.dwT = this.mind.dw; this.g.sfxAt(Z.id, 'locked', D.cx, D.cz, 1); } k.dwT -= dt; if (k.dwT > 0) { k.sp = 0; return false; } /* a shut door holds her for a moment */ k.dw = null; this.g.set(D.flag, 1); this.g.sfxAt(Z.id, 'door', D.cx, D.cz, 1); }
    k.yaw += angDiff(k.yaw, Math.atan2(n.x - k.x, n.z - k.z)) * Math.min(1, dt * 7); { const q = { x: nx, z: nz }; Z.collide(q, clamp(Math.min(Z.room(n.x, n.z), Z.room(k.x, k.z)) - .03, .28, .44), F); k.x = q.x; k.z = q.z; } /* her shoulders stay out of the plaster */ k.sp = sp; return dist2(tx, tz, k.x, k.z) < .7;
  }
  locked(D) { const F = this.g.f; return !!(D.need && !F['i:' + D.need]) || !!(D.lockIf && D.lockIf(F)); } // what is locked for the players is locked for everybody
  pass(Z) { const F = this.g.f; return s => { if (s.door) { if (F[s.door]) return true; const D = Z.doors.find(d => d.flag === s.door); return !this.locked(D); } return !s.when || !s.when(F); }; }
  kiki(dt, live) {
    const g = this.g, k = this.k, F = g.f, Z = g.zones[k.zone], C = Z.kiki, ps = live.filter(p => p.zone === k.zone), N = this.mind, rage = C.rage && C.rage(F); k.t -= dt; k.grace -= dt; if (k.follow) return;
    if (k.leave) { const s = Z.spawns[C.leave]; if (k.st !== KS.BACK) this.set(k, KS.BACK, 99); if (this.go(k, Z, s.x, s.z, 2.6, dt) === true) k.leave = 99; return; }
    // the wheel in the kitchen turns: whatever she was doing, she goes and sits down to it, past everybody
    if (C.guard && F.wheelDone && !k.spun && k.st !== KS.STUN && k.st !== KS.LURED) { const s = C.seat(F); k.up = 0; if (dist2(k.x, k.z, s.x, s.z) > .9) { if (k.st === KS.BACK) k.st = KS.SEARCH; this.set(k, KS.BACK, 60); k.called = 1; } k.spun = 1; }
    const calm = !C.guard || !F.wheelDone ? 0 : k.called ? 9 : k.st === KS.SPIN ? 1 : 0; // on the way she sees nobody; at the wheel only whoever comes within reach
    // into the wardrobe before her very eyes: she had not begun to run yet, but she knows where you are
    for (const p of ps) { p.seenT = p.seen ? 0 : (p.seenT ?? 9) + dt; if (p.hidden && !p.wasHid && p.seenT < .9 && k.st !== KS.STUN && k.st !== KS.LURED && k.st !== KS.CHASE) { this.set(k, KS.CHASE, 99); k.tid = p.id; k.pull = p.id; k.lost = 0; this.hid(Z, p); } p.wasHid = p.hidden; }
    // eyes
    let tgt = null, td = 1e9; for (const p of ps) { let v = k.see.get(p.id) || 0; const d = dist2(p.x, p.z, k.x, k.z); let sees = false; if (!p.hidden && k.grace <= 0 && !this.safe(Z, p.x, p.z) && !(calm && (calm > 1 || d > 1.5))) { let r = ((p.torch && p.charge > 5 ? 14 : 8.5) * (p.crouch ? .62 : 1) + (Z.power(F) && !Z.outdoor ? 2.5 : 0)) * N.eye; if (k.st === KS.SPIN) r *= .55; if (k.st === KS.CHASE) r = 22; if (Z.kiki.lantern) r *= .8; const fa = Math.abs(angDiff(k.yaw, Math.atan2(p.x - k.x, p.z - k.z))); if (d < r && (fa < N.cone || d < 2.2 || k.st === KS.CHASE) && Z.los(k.x, k.z, p.x, p.z, F, p.crouch ? .9 : 1.35)) { sees = true; v += dt * (d < 3.5 ? 4 : 1.7 - d / r) * (k.st === KS.SPIN ? .6 : 1) * N.quick; } } if (!sees) v -= dt * N.calm; v = clamp(v, 0, 1.3); k.see.set(p.id, v); p.seen = sees; if (sees && d < td && (v > .75 || k.st === KS.CHASE)) { td = d; tgt = p; } }
    if (rage && !tgt && k.st !== KS.STUN) for (const p of ps) { const d = dist2(p.x, p.z, k.x, k.z); if (!p.hidden && !this.safe(Z, p.x, p.z) && d < td) { td = d; tgt = p; } }
    // ears
    let heard = null; for (const n of this.noises) if (n.zone === k.zone && !(calm > 1)) { const d = dist2(n.x, n.z, k.x, k.z), r = n.r / (1 + (Z.loud ? Z.loud(F) * .45 : 0)) * (k.st === KS.SPIN ? .62 : 1) * N.ear; if (d < r && !this.safe(Z, n.x, n.z)) heard = n; }
    if (heard && heard.pid !== undefined) { const h = this.hideOf(Z, heard); if (h) { heard = { ...heard, x: h.ox, z: h.oz }; if (k.chk && k.chk.h === h && k.chk.t < k.chk.t0 - .5) { const p = g.players.get(heard.pid); if (p && p.hidden) return this.drag(k, p); } } }
    if (g.lure && g.lure.zone === k.zone && g.lure.t > 0 && k.st !== KS.STUN && !(k.st === KS.CHASE && td < 4)) { if (k.st !== KS.LURED) this.set(k, KS.LURED, 99); k.lx = g.lure.x; k.lz = g.lure.z; } else if (k.st === KS.LURED) this.set(k, KS.SEARCH, 5);
    const base = [4.3, 4.6, 4.85][clamp(C.lvl, 0, 2)] + N.run, slow = Z.kiki.lantern ? .74 : rage ? .93 : 1;
    if (tgt && k.st !== KS.STUN && k.st !== KS.LURED) { if (k.st !== KS.CHASE) this.set(k, KS.CHASE, 99); k.tx = tgt.x; k.tz = tgt.z; k.tid = tgt.id; k.lost = 0; }
    switch (k.st) {
      case KS.SPIN: k.sp = 0; { const n = k.nest, d = dist2(n.x, n.z, k.x, k.z), s = Math.min(d, dt * 1.1); if (d > .01) { k.x += (n.x - k.x) / d * s; k.z += (n.z - k.z) / d * s; } if (n.ry !== undefined) k.yaw += angDiff(k.yaw, n.ry) * Math.min(1, dt * 5); } if (C.guard) { if (heard && k.grace <= 0) { k.tx = heard.x; k.tz = heard.z; if (!(k.up > 0)) { k.up = N.up; g.sfxAt(k.zone, 'notice', k.x, k.z, 1); if (!F.wheelDone && !k.told) { k.told = 1; for (const p of ps) g.tip(p.id, 'Something has got up in the shed. Hide, or stand by the fire.', 'V kůlně něco vstalo. Schovej se, nebo jdi ke kamnům.'); } } } if (k.up > 0 && (k.up -= dt) <= 0) this.set(k, KS.INVEST, 14); } else if (heard && k.grace <= 0) { k.tx = heard.x; k.tz = heard.z; this.set(k, KS.INVEST, 12); } else if (k.t <= 0) this.set(k, KS.HUNT, 38 + Math.random() * 25); break;
      case KS.HUNT: { if (heard) { k.tx = heard.x; k.tz = heard.z; this.set(k, KS.INVEST, 12); break; } if (k.gx === undefined || k.arr) { const near = ps[Math.random() * ps.length | 0], away = Z.patrol.filter(p => dist2(p.x, p.z, k.x, k.z) > 2.5), opt = !N.near ? away : away.filter(p => !near || dist2(p.x, p.z, near.x, near.z) < N.near), wide = opt.length || !near ? opt : away.filter(p => dist2(p.x, p.z, near.x, near.z) < 12), l = wide.length && !(k.nowhere > 0) ? wide : away; const q = l[Math.random() * l.length | 0] || k.nest; k.gx = q.x; k.gz = q.z; k.arr = 0; k.wait = 1 + Math.random() * 1.4; k.path = null; k.nop = false; k.pt = 0; } const r = this.go(k, Z, k.gx, k.gz, 2.1 + C.lvl * .2, dt); if (r !== false) { if (r && dist2(k.x, k.z, k.gx, k.gz) < 1) k.at = 0; /* there: she stands and listens, that is not being stuck */ k.wait -= dt; if (r === null) { k.wait = Math.min(k.wait, .25); k.nowhere = 6; } /* too far to find the way in one go: she sets out for some other place and gets nearer by that */ if (k.wait < 0) k.arr = 1; } k.nowhere = Math.max(0, (k.nowhere || 0) - dt); if (k.t <= 0) this.set(k, KS.BACK, 40); break; }
      case KS.INVEST: { if (heard) { k.tx = heard.x; k.tz = heard.z; k.t = Math.max(k.t, 6); } const r = this.go(k, Z, k.tx, k.tz, 3.3, dt); if (r !== false || k.t <= 0) this.set(k, KS.SEARCH, 7); break; }
      case KS.CHASE: { const p = g.players.get(k.tid); if (!p || p.down > 0) { this.set(k, KS.BACK, 40); break; } if (p.zone !== k.zone) { if (p.lastExit && !k.follow && !ps.length) k.follow = { t: 2.3 + N.follow + (Z.climbs && Z.climbs[p.zone] ? 1.5 : 0) + dist2(k.x, k.z, p.lastExit.x, p.lastExit.z) / 4.5, zone: p.zone, spawn: p.lastExit.spawn }; else this.set(k, KS.SEARCH, 5); break; }
        if (!tgt) { k.lost += dt; if (k.lost < N.track && !p.hidden) { k.tx = p.x; k.tz = p.z; } if (p.hidden && k.pull !== p.id && k.lost - p.hidT < N.peek) { k.pull = p.id; this.hid(Z, p); k.path = null; } if (p.hidden && k.pull === p.id) { const h = this.hideOf(Z, p); if (h) { k.tx = h.ox; k.tz = h.oz; } if (dist2(p.x, p.z, k.x, k.z) < 1.4) { this.drag(k, p); break; } } } const r = this.go(k, Z, k.tx, k.tz, base * slow, dt), d = dist2(p.x, p.z, k.x, k.z); if (r === true && p.hidden && k.pull === p.id) { this.drag(k, p); break; } /* she stands before the door you are behind */
        if (d < 1 && !p.hidden && !p.loading && !this.safe(Z, p.x, p.z, SAFE - .3)) { k.pull = null; g.grab(p, 'k'); break; } if (k.barred > .8 || (!tgt && !p.hidden && this.safe(Z, p.x, p.z) && dist2(p.x, p.z, k.x, k.z) < 5)) { k.barred = 0; this.set(k, KS.SEARCH, N.search - 1); k.list = []; break; } /* at the fire: she walks round it and waits */ if ((r === true || r === null) && !tgt || k.lost > N.lost) { k.pull = null; this.set(k, KS.SEARCH, N.search); } break; }
      case KS.SEARCH: { if (heard) { k.tx = heard.x; k.tz = heard.z; this.set(k, KS.INVEST, 10); break; }
        if (k.chk) { const c = k.chk; k.sp = 0; c.t -= dt; k.yaw += angDiff(k.yaw, c.h.ry + Math.PI) * Math.min(1, dt * 5); if (c.t <= 0) { const q = ps.find(p => p.hidden && dist2(p.x, p.z, c.h.x, c.h.z) < .5); if (q && Math.random() < N.find[k.hot ? 0 : 1] + (this.known.has(Z.id + Z.hides.indexOf(c.h)) ? N.known : 0)) { this.drag(k, q); break; } k.chk = null; } break; }
        if (k.list && k.list.length) { const h = k.list[0], r = this.go(k, Z, h.ox, h.oz, 2.5, dt); if (r !== false) { k.list.shift(); if (r) { k.chk = { h, t: 3, t0: 3 }; g.sfxAt(k.zone, 'clicks', k.x, k.z, .7); } } break; }
        k.st2 = (k.st2 || 0) - dt; if (k.st2 <= 0) { k.st2 = 2.4; const a = Math.random() * 6.28; k.sx = clamp((k.tx ?? k.x) + Math.cos(a) * 4, 1, Z.size[0] - 1); k.sz = clamp((k.tz ?? k.z) + Math.sin(a) * 4, 1, Z.size[1] - 1); k.path = null; k.nop = false; } this.go(k, Z, k.sx, k.sz, 2.1, dt); if (k.t <= 0) this.set(k, (C.silent || (N.again && k.hot)) && !C.guard ? KS.HUNT : KS.BACK, 40); break; }
      case KS.STUN: { k.sp = 0; if (k.t <= 0) { if (k.cut) { k.cut = 0; k.grace = 1.5; this.set(k, KS.SEARCH, 8); } else { this.set(k, KS.BACK, 40); k.grace = rage ? 1 : 4; } } break; }
      case KS.BACK: { const r = this.go(k, Z, k.nest.x, k.nest.z, 2.9, dt); if (heard && k.grace <= 0) { k.tx = heard.x; k.tz = heard.z; this.set(k, KS.INVEST, 10); break; } if (dist2(k.x, k.z, k.nest.x, k.nest.z) < .85) { k.miss = 0; k.up = 0; this.set(k, KS.SPIN, this.spinT(Z)); if (C.guard) this.home(k, Z, ps); } else if (r === null || k.t <= 0) { /* no way to that seat: another one, and after that she just walks on */ k.miss = (k.miss || 0) + dt; if (k.miss > 1.2) { k.miss = 0; k.lap = (k.lap || 0) + 1; if (k.lap > Z.nests.length) { k.lap = 0; this.set(k, KS.HUNT, 25); } else { k.nest = this.otherNest(Z, k); k.path = null; k.nop = false; k.pt = 0; k.t = 40; } } } break; }
      case KS.LURED: { const r = this.go(k, Z, k.lx, k.lz, 3, dt); if (r) k.sp = 0; break; }
    }
  }
  hideOf(Z, p) { return Z.hides.find(h => dist2(h.x, h.z, p.x, p.z) < .5 || (h.ox === p.x && h.oz === p.z)); }
  drag(k, p) { k.pull = k.chk = null; this.hid(this.g.zones[k.zone], p); this.g.sfxAt(k.zone, 'wardrobe', p.x, p.z, 1); this.g.grab(p, 'k'); }
  stun(p) { const k = this.k; if (!k || k.zone !== p.zone || k.st === KS.STUN) return false; const d = dist2(k.x, k.z, p.x, p.z), a = Math.abs(angDiff(p.yaw + Math.PI, Math.atan2(k.x - p.x, k.z - p.z))); if (d > 15 || (a > .5 && d > 2.5) || !this.g.zones[k.zone].los(p.x, p.z, k.x, k.z, this.g.f)) return false; this.set(k, KS.STUN, this.mind.stun); this.g.sfxAt(k.zone, 'scream', k.x, k.z, 1); return true; }
  witness(dt, live) {
    const g = this.g, F = g.f, N = this.mind, [far, dim, wide] = N.wStill; for (const zid of new Set(live.map(p => p.zone))) {
      const Z = g.zones[zid]; if (!Z.witnesses.length) continue; const A = this.w[zid] || (this.w[zid] = Z.witnesses.map(w => ({ x: w.x, z: w.z, yaw: w.ry, d: w, k: 0, cd: 3 + Math.random() * 4, pt: 0 }))), ps = live.filter(p => p.zone === zid);
      for (const w of A) {
        w.on = !!w.d.when(F); if (!w.on || (w.d.wake && !w.d.wake(F))) { w.x = w.d.x; w.z = w.d.z; continue; } w.cd -= dt; let seen = false, t = null, td = 1e9;
        for (const p of ps) { const d = dist2(p.x, p.z, w.x, w.z), lit = (p.torch && p.charge > 3) || Z.power(F) > .7 || Z.outdoor || d < 1.8; if (!p.hidden) { const a = Math.abs(angDiff(p.yaw + Math.PI, Math.atan2(w.x - p.x, w.z - p.z))); if (lit && d < (p.torch && p.charge > 3 ? far : dim) && a < wide && Z.los(p.x, p.z, w.x, w.z, F, 1.45)) seen = true; if ((dist2(p.x, p.z, w.d.x, w.d.z) < w.d.leash * N.wReach || (w.hold > 0 && w.id === p.id)) && !(N.wDark && p.crouch && !p.torch && d > 2.5) && d < td && !this.safe(Z, p.x, p.z)) { td = d; t = p; } } }
        const near = t && dist2(t.x, t.z, w.d.x, w.d.z) < w.d.leash * N.wReach; if (near) { w.hold = N.wKeep; w.id = t.id; w.lx = t.x; w.lz = t.z; } else w.hold = Math.max(0, (w.hold || 0) - dt); if (t && !near) { w.lx = t.x; w.lz = t.z; } const goes = !t && w.hold > 0; /* they lost you: on to where you were last */
        w.seen = seen; if (seen || w.cd > 0) continue; const tx = t ? t.x : goes ? w.lx : w.d.x, tz = t ? t.z : goes ? w.lz : w.d.z; if (!t && dist2(w.x, w.z, tx, tz) < .6) { w.k = 0; continue; }
        w.pt -= dt; if (!w.path || w.pt < 0) { w.path = Z.path(w.x, w.z, tx, tz, this.pass(Z), 3500); w.pt = .8 + Math.random() * .5; } const n = w.path && w.path[0]; if (!n) { if (t && w.path && td < 1.25 && Z.los(w.x, w.z, t.x, t.z, F, 1.45)) { g.grab(t, 'w', A.indexOf(w)); w.cd = (w.d.crew ? 16 : 10) * N.wRest; w.path = null; } continue; } /* the way ends an arm's length from you: that is near enough */ const d = dist2(n.x, n.z, w.x, w.z); if (d < .3) { w.path.shift(); continue; } const s = Math.min(d, (w.d.crew ? 1.15 : 2) * N.wPace * dt), q = { x: w.x + (n.x - w.x) / d * s, z: w.z + (n.z - w.z) / d * s }; Z.collide(q, clamp(Math.min(Z.room(n.x, n.z), Z.room(w.x, w.z)) - .03, .28, .36), F); const nx = q.x, nz = q.z;
        if (this.safe(Z, nx, nz) || A.some(o => o !== w && o.on && dist2(o.x, o.z, nx, nz) < .62 && dist2(o.x, o.z, tx, tz) < dist2(w.x, w.z, tx, tz))) continue; for (const D of Z.doors) if (!F[D.flag] && dist2(D.cx, D.cz, nx, nz) < .8 && !this.locked(D)) { g.set(D.flag, 1); g.sfxAt(zid, 'creak', D.cx, D.cz, .8); }
        w.x = nx; w.z = nz; w.yaw = Math.atan2(tx - w.x, tz - w.z); w.k = t ? clamp(1.4 - td / 6, 0, 1) : 0; w.snd = (w.snd || 0) - dt; if (w.snd < 0) { w.snd = .8 + Math.random() * .5; g.sfxAt(zid, 'drag', w.x, w.z, .5); } if (t && td < .85) { g.grab(t, 'w', A.indexOf(w)); w.cd = (w.d.crew ? 16 : 10) * N.wRest; w.path = null; }
      }
    }
  }
}
