// Level kit: merged low-poly geometry with vertex-baked light, ASCII floor plans, collision, nav grid.
import * as THREE from 'three/webgpu';
import { worldMat, makeHalos } from '../core/gfx.js';
import { clamp, rng } from '../core/util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DOOR = /^(door[GWR]?|metaldoorR?)$/;
export class Builder {
  constructor() { this.b = new Map(); this.m = new THREE.Matrix4(); this.stack = []; this.tint = [1, 1, 1]; }
  buf(t) { let q = this.b.get(t); if (!q) this.b.set(t, q = { p: [], n: [], u: [], c: [], i: [], lit: [], s: [] }); return q; }
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    this.stack.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s)));
    fn(this); this.m = this.stack.pop(); return this;
  }
  // how thick the part being built is; the far level of detail drops the thin ones. Things that glow always stay
  part(sz, fn) { const o = this.sz; if (o === undefined) this.sz = sz; fn(); this.sz = o; return this; }
  size(t, o, sz) { return o.lod ? (o.lod < 0 ? -1 : 0) : o.lit || t === 'glow' ? 99 : (this.sz ?? sz) * this.m.getMaxScaleOnAxis(); }
  // a,b,c,d counter-clockwise from bottom-left; su/sv = subdivisions
  quad(t, a, b, c, d, uv = [0, 0, 1, 1], o = {}) {
    const q = this.buf(t), su = o.su || 1, sv = o.sv || 1, base = q.p.length / 3;
    const n = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(d[0] - a[0], d[1] - a[1], d[2] - a[2])).transformDirection(this.m);
    const tint = o.tint || this.tint, v = V();
    for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
      const s = i / su, r = j / sv;
      for (let k = 0; k < 3; k++) v.setComponent(k, (a[k] * (1 - s) + b[k] * s) * (1 - r) + (d[k] * (1 - s) + c[k] * s) * r);
      v.applyMatrix4(this.m); q.p.push(v.x, v.y, v.z); if (o.ns) q.n.push(...o.ns[j ? 3 - i : i]); else q.n.push(n.x, n.y, n.z);
      q.u.push(uv[0] + (uv[2] - uv[0]) * s, uv[1] + (uv[3] - uv[1]) * r);
      const ao = o.ao ? o.ao(r, s) : 1; q.c.push(tint[0] * ao, tint[1] * ao, tint[2] * ao); q.lit.push(o.lit || 0);
    }
    const sz = this.size(t, o, Math.min(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])));
    for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const k = base + j * (su + 1) + i, w = su + 1; q.i.push(k, k + 1, k + w + 1, k, k + w + 1, k + w); q.s.push(sz, sz); }
    if (o.two) this.quad(t, b, a, d, c, [uv[2], uv[1], uv[0], uv[3]], { ...o, two: 0 });
    return this;
  }
  // box standing on y, centred on x,z. t: one name or {top,side,front}
  box(t, x, y, z, w, h, d, o = {}) {
    const S = typeof t === 'string' ? { side: t } : t, k = o.uv || 1, f = o.fit;
    const X = w / 2, Z = d / 2, U = (a, b) => f ? [0, 0, 1, 1] : [0, 0, a * k, b * k], top = S.top || S.side, front = S.front || S.side, back = S.back || S.side;
    const ao = o.noao ? {} : { ao: r => .72 + .28 * r }, opt = { ...o, ...ao };
    const go = () => {
      this.quad(front, [-X, 0, Z], [X, 0, Z], [X, h, Z], [-X, h, Z], S.front ? (o.mir === 1 ? [1, 0, 0, 1] : [0, 0, 1, 1]) : U(w, h), opt);
      this.quad(back, [X, 0, -Z], [-X, 0, -Z], [-X, h, -Z], [X, h, -Z], S.back ? (o.mir === -1 ? [1, 0, 0, 1] : [0, 0, 1, 1]) : U(w, h), opt);
      this.quad(S.side, [X, 0, Z], [X, 0, -Z], [X, h, -Z], [X, h, Z], U(d, h), opt);
      this.quad(S.side, [-X, 0, -Z], [-X, 0, Z], [-X, h, Z], [-X, h, -Z], U(d, h), opt);
      this.quad(top, [-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z], S.top && o.fitTop ? [0, 0, 1, 1] : U(w, d), o);
      if (!o.nobot) this.quad(S.side, [-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z], U(w, d), { ...o, tint: (o.tint || this.tint).map(v => v * .6) });
    };
    return this.part([w, h, d].sort((a, b) => a - b)[1], () => this.at(x, y, z, o.ry || 0, go, o.rx || 0, o.rz || 0));
  }
  cyl(t, x, y, z, r0, r1, h, seg = 8, o = {}) {
    const go = () => {
      for (let i = 0; i < seg; i++) {
        const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, A = [Math.sin(a), Math.cos(a)], B = [Math.sin(b), Math.cos(b)], k = o.uv || 1, ur = o.ur || 2;
        this.quad(t, [A[0] * r0, 0, A[1] * r0], [B[0] * r0, 0, B[1] * r0], [B[0] * r1, h, B[1] * r1], [A[0] * r1, h, A[1] * r1], [i / seg * ur, 0, (i + 1) / seg * ur, o.fitv ? 1 : h * k], o);
        if (o.inner) { const w = .004, q = [r0 - w, r1 - w]; this.quad(o.inner, [B[0] * q[0], 0, B[1] * q[0]], [A[0] * q[0], 0, A[1] * q[0]], [A[0] * q[1], h, A[1] * q[1]], [B[0] * q[1], h, B[1] * q[1]], [0, 0, 1 / seg * ur, h * k], o); this.quad(o.inner, [A[0] * r1, h, A[1] * r1], [B[0] * r1, h, B[1] * r1], [B[0] * q[1], h, B[1] * q[1]], [A[0] * q[1], h, A[1] * q[1]], [0, 0, .1, .1], o); } // open vessels: the wall seen from inside, and its edge
        if (r1 > .001 && !o.open) this.quad(o.top || t, [A[0] * r1, h, A[1] * r1], [B[0] * r1, h, B[1] * r1], [0, h, 0], [0, h, 0], [0, 0, .5, .5], o);
        if (o.bot ?? (!o.open && !!(o.rx || o.rz))) this.quad(o.top || t, [B[0] * r0, 0, B[1] * r0], [A[0] * r0, 0, A[1] * r0], [0, 0, 0], [0, 0, 0], [0, 0, .5, .5], o);
      }
    };
    return this.part(2 * Math.max(r0, r1), () => this.at(x, y, z, o.ry || 0, go, o.rx || 0, o.rz || 0));
  }
  // tapered limb between two points
  limb(t, a, b, r0, r1, seg = 6, o = {}) {
    const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    this.stack.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(V(...a), q, V(1, 1, 1)));
    this.cyl(t, 0, 0, 0, r0, r1, h, seg, { bot: !o.open, ...o }); this.m = this.stack.pop(); return this;
  }
  // smooth body through elliptical sections [y, rx, rz, cx, cz], bottom to top. The texture wraps once, its middle column faces +z.
  // skip(i, j) leaves holes, shape(i, j, seg) scales the radius of one vertex
  loft(t, R, seg = 8, o = {}) {
    const q = this.buf(t), base = q.p.length / 3, uv = o.uv || [0, 0, 1, 1], n = R.length, tint = o.tint || this.tint, y0 = R[0][0], y1 = R[n - 1][0], v = V(), T = V(), U = V(), P = (i, j) => { const a = i / seg * 6.2832 - 3.1416, r = R[j], k = o.shape ? o.shape(i, j, seg) : 1; return [(r[3] || 0) + Math.sin(a) * r[1] * k, r[0], (r[4] || 0) + Math.cos(a) * r[2] * k]; };
    for (let j = 0; j < n; j++) for (let i = 0; i <= seg; i++) {
      const p = P(i, j), l = P((i + seg - 1) % seg, j), r = P((i + 1) % seg, j), d = P(i, Math.max(0, j - 1)), u = P(i, Math.min(n - 1, j + 1)); T.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]); U.set(u[0] - d[0], u[1] - d[1], u[2] - d[2]); T.cross(U); if (T.lengthSq() < 1e-14) T.set(0, 1, 0);
      T.normalize().transformDirection(this.m); v.set(...p).applyMatrix4(this.m); const s = (p[1] - y0) / (y1 - y0 || 1); q.p.push(v.x, v.y, v.z); q.n.push(T.x, T.y, T.z); q.u.push(uv[0] + (uv[2] - uv[0]) * i / seg, uv[1] + (uv[3] - uv[1]) * s); q.c.push(tint[0], tint[1], tint[2]); q.lit.push(o.lit || 0);
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { if (o.skip && o.skip(i, j)) continue; const k = base + j * (seg + 1) + i, w = seg + 1; q.i.push(k, k + 1, k + w + 1, k, k + w + 1, k + w); const z = this.size(t, o, 2 * Math.max(...R.map(r => r[1]))); q.s.push(z, z); }
    return this;
  }
  lathe(t, pts, seg = 8, o = {}) { for (let i = 0; i < pts.length - 1; i++) this.cyl(t, 0, pts[i][1], 0, pts[i][0], pts[i + 1][0], pts[i + 1][1] - pts[i][1], seg, { open: i < pts.length - 2, ...o }); return this; }
  card(t, x, y, z, w, h, ry = 0, o = {}) { // flat decal facing +z before ry
    return this.at(x, y, z, ry, () => { this.quad(t, [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], o.uv || [0, 0, 1, 1], o); if (DOOR.test(t) && !o.nogrip) { const k = o.uv && o.uv[0] > o.uv[2] ? -1 : 1; this.grip(/metal/.test(t), k * w * .398, h * .52, 0, k); } }, o.rx || 0, o.rz || 0);
  }
  // the lever of a door: a stem out of the leaf and a handle that points back to the hinge; k = which side the lock is on, f = front or back
  grip(metal, x, y, z, k, f = 1) { this.limb('metalY', [x, y, z], [x, y, z + f * .055], .011, .011, 5); metal ? this.box('metal', x - k * .06, y - .014, z + f * .055, .17, .028, .02, { noao: true }) : this.limb('metalY', [x + k * .008, y, z + f * .055], [x - k * .115, y - .006, z + f * .05], .012, .009, 5); return this; }
  // a board standing free: picture in front, bare wood behind
  board(t, x, y, z, w, h, ry = 0, o = {}) { return this.at(x, y, z, ry, () => this.box({ side: o.back || 'wood', front: t }, 0, 0, 0, w, h, o.d || .03, { noao: true, lit: o.lit })); }
  // flat round plate facing up, the picture laid over it whole
  disc(t, x, y, z, r, seg = 12, o = {}) {
    return this.at(x, y, z, o.ry || 0, () => { const q = this.buf(t), base = q.p.length / 3, n = V(0, 1, 0).transformDirection(this.m), v = V(), tint = o.tint || this.tint, put = (a, c, u, w) => { v.set(a, 0, c).applyMatrix4(this.m); q.p.push(v.x, v.y, v.z); q.n.push(n.x, n.y, n.z); q.u.push(u, w); q.c.push(...tint); q.lit.push(o.lit || 0); }; put(0, 0, .5, .5); for (let i = 0; i <= seg; i++) { const a = i / seg * 6.2832, s = Math.sin(a), c = Math.cos(a); put(s * r, c * r, .5 + s * .49, .5 - c * .49); } const sz = this.size(t, o, 2 * r); for (let i = 0; i < seg; i++) { q.i.push(base, base + 1 + i, base + 2 + i); q.s.push(sz); } }, o.rx || 0, o.rz || 0);
  }
  // a shut pair of doors: the leaves mirror each other, hinges outside and both handles at the meeting edge
  leaves(t, x, y, z, w, h, ry = 0, o = {}) { return this.at(x, y, z, ry, () => { this.card(t, -w / 4, 0, 0, w / 2, h, 0, { ...o, uv: [0, 0, 1, 1] }); this.card(t, w / 4, 0, 0, w / 2, h, 0, { ...o, uv: [1, 0, 0, 1] }); this.box('black', 0, 0, 0, .025, h, .01, { noao: true }); }); }
  // Every mesh carries two levels of detail in one index buffer: [far only | both | near only]. Far = first two parts, near = last two.
  // `min` is the thickness in metres below which a part disappears in the far one. With `cell` the result is cut into square blocks that own their vertices.
  build(light, base, cell = 0, min = .16, moves = false) { // light(x,y,z,nx,ny,nz) -> fills [ar,ag,ab,pr,pg,pb]
    const g = new THREE.Group(), L = [0, 0, 0, 0, 0, 0], v = V(), n = V(), blocks = new Map(); g.userData.blocks = [];
    for (const [t, q] of this.b) {
      const cnt = q.p.length / 3, la = new Float32Array(cnt * 3), lp = new Float32Array(cnt * 3);
      if (light) for (let i = 0; i < cnt; i++) {
        v.set(q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2]); n.set(q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]);
        if (base) { v.applyMatrix4(base); n.transformDirection(base); }
        light(v.x, v.y, v.z, n.x, n.y, n.z, L); const e = q.lit[i];
        // lit: >0 glows always, <0 glows with the mains
        for (let k = 0; k < 3; k++) { la[i * 3 + k] = L[k] + (e > 0 ? e : 0); lp[i * 3 + k] = L[k + 3] + (e < 0 ? -e : 0); }
      }
      const parts = new Map();
      for (let i = 0; i < q.i.length; i += 3) {
        const a = q.i[i], b = q.i[i + 1], c = q.i[i + 2], f = (o, m = 1) => Math.floor((q.p[a * 3 + o] + q.p[b * 3 + o] + q.p[c * 3 + o]) / 3 / cell) * m, k = cell ? f(0, 1000) + f(2) : 0, z = q.s[i / 3];
        let l = parts.get(k); if (!l) parts.set(k, l = [[], [], []]); l[z < 0 ? 0 : z >= min ? 1 : 2].push(a, b, c);
      }
      for (const [k, l] of parts) {
        const src = l.flat(), map = new Map(), idx = src.map(i => { let j = map.get(i); if (j === undefined) map.set(i, j = map.size); return j; }), pick = (a, w) => { const o = new Float32Array(map.size * w); let j = 0; for (const i of map.keys()) for (let u = 0; u < w; u++) o[j++] = a[i * w + u]; return new THREE.BufferAttribute(o, w); };
        const e = new THREE.BufferGeometry(); for (const [name, a, w] of [['position', q.p, 3], ['normal', q.n, 3], ['uv', q.u, 2], ['tint', q.c, 3], ...(light ? [['la', la, 3], ['lp', lp, 3]] : [])]) e.setAttribute(name, pick(a, w)); e.setIndex(idx); e.computeBoundingBox(); e.computeBoundingSphere();
        const lo = l[0].length, both = l[1].length; e.userData.lod = [[lo, idx.length - lo], [0, lo + both]]; e.setDrawRange(lo, idx.length - lo);
        const mesh = new THREE.Mesh(e, light ? worldMat(t, moves) : null); mesh.userData.tex = t; mesh.castShadow = mesh.receiveShadow = true; mesh.visible = idx.length > lo;
        if (!cell) { g.add(mesh); continue; } let B = blocks.get(k); if (!B) { blocks.set(k, B = { g: new THREE.Group(), box: new THREE.Box3(), on: false, live: false, far: 0 }); B.g.visible = false; g.add(B.g); g.userData.blocks.push(B); } B.g.add(mesh); B.box.union(e.boundingBox);
      }
    }
    return g;
  }
}
// switch everything under a group between the near (0) and the far (1) level of detail
export const setLod = (g, k) => g.traverse(o => { if (!o.isMesh || !o.geometry.userData.lod) return; const [a, n] = o.geometry.userData.lod[k]; o.geometry.setDrawRange(a, n); o.visible = n > 0; });

// How dark the night is: what is left of the light that comes from nowhere (out of doors, in rooms), of the glow of the fog and of the lamps on the mains.
// The torch has to be worth cranking; the only true light is the one somebody carries or switches on.
export const NIGHT = { out: .43, room: .6, fog: .5, lamp: .85 };
export class Zone {
  constructor(id, o = {}) {
    Object.assign(this, { id, outdoor: false, amb: [.05, .055, .07], fog: ['#07090d', 3, 26], power: 'power', size: [20, 20], surface: 'wood', reverb: .3, cold: 0, wheel: true }, o);
    this.b = new Builder(); this.solids = []; this.lamps = []; this.uses = []; this.dyns = []; this.doors = []; this.spawns = {}; this.walls = null; this.hides = []; this.stoves = []; this.sounds = [];
    this.amb = this.amb.map(v => v * (this.outdoor ? NIGHT.out : NIGHT.room)); if (this.outdoor) this.fog = ['#' + [1, 3, 5].map(i => Math.round(parseInt(this.fog[0].slice(i, i + 2), 16) * NIGHT.fog).toString(16).padStart(2, '0')).join(''), ...this.fog.slice(1)];
    this.nests = []; this.patrol = []; this.witnesses = []; this.triggers = []; this.R = rng(id); this.group = null;
  }
  // ---- plan
  plan(rows, rooms, doors = [], o = {}) {
    this.rows = rows; const H = rows.length, W = Math.max(...rows.map(r => r.length)); this.size = [W, H]; this.rooms = rooms; this.edges = new Map();
    const at = (i, j) => (rows[j] && rows[j][i] && rows[j][i] !== '.' && rows[j][i] !== ' ') ? rows[j][i] : null; this.at = at;
    const dm = new Map(); for (const d of doors) for (let k = 0; k < (d.w || 1); k++) dm.set(d.dir === 'n' ? `n${d.x + k},${d.z}` : `w${d.x},${d.z + k}`, d);
    const b = this.b, def = o.h || 2.8, hole = (l, i, j) => !!l && l.some(([a, c, w, d]) => i >= a && i < a + w && j >= c && j < c + d);
    const wall = (c, ax, az, bx, bz, y0, y1, la = 1, lb = 1) => { // seen from room c, a->b left to right
      const r = rooms[c], t = r.wall, h = r.h || def; if (y1 === undefined) y1 = h; if (y1 <= y0) return;
      const e = y0 ? .03 : 0, ex = (bx - ax) * e, ez = (bz - az) * e, vs = r.dado ? Math.max(2.8, h) : (r.vs || 2), len = (1 + (la + lb) * e) / (r.us || 2), u0 = (ax + az - e * la) / (r.us || 2); ax -= ex * la; az -= ez * la; bx += ex * lb; bz += ez * lb; // over a door the wall laps its neighbours, so vertex wobble opens no seam; at a corner it must not, the lap would stand in the next room
      b.quad(t, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [u0, y0 / vs, u0 + len, y1 / vs], { sv: y1 - y0 > 1.5 ? 2 : 1, ao: s => { const y = y0 + (y1 - y0) * s; return .55 + .45 * Math.min(1, y / .9) - .25 * clamp((y - h + .6) / .6); }, tint: r.tint });
    };
    // the taller room's wall steps 12 mm in front of the lower ceiling behind it. The whole straight wall steps together: a step in the middle of a corridor looked like a room pushed out of line
    const HT = r => r ? rooms[r].h || def : 9, memo = new Map(), step = (dir, i, j, g) => { // g 0: the room at (i, j) looks at the wall, 1: the one across it
      const n = dir === 'n', me = k => n ? at(i + k, j - g) : at(i - g, j + k), ot = k => n ? at(i + k, j - 1 + g) : at(i - 1 + g, j + k), r = me(0); if (!r) return 0; const run = k => me(k) === r && ot(k) !== r; let a = 0; while (run(a - 1)) a--; const key = `${dir}${g}:${n ? i + a : i},${n ? j : j + a}`; if (memo.has(key)) return memo.get(key);
      let v = 0; for (let k = a; run(k); k++) if (HT(r) > HT(ot(k))) v = .012; memo.set(key, v); return v; };
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      const c = at(i, j);
      if (c) {
        const r = rooms[c], h = r.h || def, fs = r.fs || 2;
        const near = (x, z) => { let k = 0; for (const [a, d] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (at(x + a, z + d) !== c) k++; return k ? .62 : 1; };
        const F = (r2, s) => near(i + (s > .5 ? 1 : 0), j + (r2 > .5 ? 0 : 1));
        if (!hole(o.pit, i, j)) b.quad(r.floor, [i, 0, j + 1], [i + 1, 0, j + 1], [i + 1, 0, j], [i, 0, j], [i / fs, -(j + 1) / fs, (i + 1) / fs, -j / fs], { ao: F, tint: r.ftint });
        if (r.ceil !== null && !hole(o.shaft, i, j)) b.quad(r.ceil || 'ceil', [i, h, j], [i + 1, h, j], [i + 1, h, j + 1], [i, h, j + 1], [i / 2, j / 2, (i + 1) / 2, (j + 1) / 2], { ao: (r2, s) => near(i + (s > .5 ? 1 : 0), j + (r2 > .5 ? 1 : 0)) });
      }
      for (const dir of ['n', 'w']) {
        const o2 = dir === 'n' ? at(i, j - 1) : at(i - 1, j); if (o2 === c) continue;
        const key = `${dir}${i},${j}`, d = dm.get(key), dh = d ? (d.h || 2.1) : 0;
        // c sees the wall from inside its cell, o2 from the other side
        const e = step(dir, i, j, 0), q = step(dir, i, j, 1);
        const S = (r2, x, y) => at(x, y) === r2 ? 1 : 0;
        if (dir === 'n') { if (c) wall(c, i, j + e, i + 1, j + e, dh, undefined, S(c, i - 1, j), S(c, i + 1, j)); if (o2) wall(o2, i + 1, j - q, i, j - q, dh, undefined, S(o2, i + 1, j - 1), S(o2, i - 1, j - 1)); }
        else { if (c) wall(c, i + e, j + 1, i + e, j, dh, undefined, S(c, i, j + 1), S(c, i, j - 1)); if (o2) wall(o2, i - q, j, i - q, j + 1, dh, undefined, S(o2, i - 1, j - 1), S(o2, i - 1, j + 1)); }
        // where a stepped wall ends at an outer corner, close the 12 mm slit
        // (only there: a filler standing in the middle of a wall shows through it as a row of black dots)
        const stepped = (r2, u) => { const k = u ? 1 : -1, g = r2 === c ? 0 : 1, A = dir === 'n' ? [i + k, j - g] : [i - g, j + k], B = dir === 'n' ? [i + k, j - 1 + g] : [i - 1 + g, j + k]; if (at(...A) !== r2) return at(...B) !== r2; return at(...B) !== r2; };
        for (const [r2, s, g] of [[c, e, 1], [o2, q, -1]]) if (r2 && s) for (const u of [0, 1]) { if (stepped(r2, u)) continue; const A = dir === 'n' ? [i + u, j - .002 * g] : [i - .002 * g, j + u], B = dir === 'n' ? [i + u, j + s * g] : [i + s * g, j + u]; b.quad(rooms[r2].wall, [A[0], dh, A[1]], [B[0], dh, B[1]], [B[0], rooms[r2].h || def, B[1]], [A[0], rooms[r2].h || def, A[1]], [0, 0, .01, 1], { two: 1, tint: rooms[r2].tint }); }
        if (!d) { this.edges.set(key, 1); }
      }
    }
    // merge collinear wall edges to solids
    const seen = new Set();
    for (const k of this.edges.keys()) {
      if (seen.has(k)) continue; const dir = k[0], [x, z] = k.slice(1).split(',').map(Number); let a = 0, e = 1;
      const kk = n => dir === 'n' ? `n${x + n},${z}` : `w${x},${z + n}`;
      while (this.edges.has(kk(a - 1))) a--; while (this.edges.has(kk(e))) e++;
      for (let n = a; n < e; n++) seen.add(kk(n));
      if (dir === 'n') this.solids.push({ x0: x + a - .05, x1: x + e + .05, z0: z - .06, z1: z + .06, h: 3 }); else this.solids.push({ x0: x - .06, x1: x + .06, z0: z + a - .05, z1: z + e + .05, h: 3 });
    }
    for (const d of doors) this.addDoor(d);
    return this;
  }
  addDoor(d) {
    const w = d.w || 1, h = d.h || 2.1, n = d.dir === 'n', cx = n ? d.x + w / 2 : d.x, cz = n ? d.z : d.z + w / 2, ry = n ? 0 : Math.PI / 2, f = d.frame || 'woodD';
    // a jamb laps the wall it ends, but never a wall that meets it at a right angle: there it would show in the next room
    const perp = s => { const x = n ? d.x + (s ? w : 0) : d.x, y = n ? d.z : d.z + (s ? w : 0); return n ? this.edges.has(`w${x},${y}`) || this.edges.has(`w${x},${y - 1}`) : this.edges.has(`n${x},${y}`) || this.edges.has(`n${x - 1},${y}`); }, lap = s => perp(n ? s : 1 - s) ? -.018 : .01;
    this.b.at(cx, 0, cz, ry, b => { b.box(f, -w / 2 + .05 - lap(0), 0, 0, .1, h, .22); b.box(f, w / 2 - .05 + lap(1), 0, 0, .1, h, .22); b.box(f, 0, h - .04, 0, w - .014, .1, .2); });
    for (const s of [-1, 1]) this.solids.push(n ? { x0: cx + s * w / 2 - .08, x1: cx + s * w / 2 + .08, z0: cz - .11, z1: cz + .11, h: 3 } : { x0: cx - .11, x1: cx + .11, z0: cz + s * w / 2 - .08, z1: cz + s * w / 2 + .08, h: 3 });
    (this.ways ||= []).push({ id: d.id || 'opening', cx, cz, n, w });
    if (!d.id) return;
    const flag = `d:${this.id}:${d.id}`, solid = n ? { x0: d.x, x1: d.x + w, z0: d.z - .06, z1: d.z + .06, h: 3, door: flag } : { x0: d.x - .06, x1: d.x + .06, z0: d.z, z1: d.z + w, h: 3, door: flag };
    this.solids.push(solid);
    const D = { ...d, flag, cx, cz, solid, n }; this.doors.push(D);
    const swing = d.swing || 1, metal = /metal/.test(d.tex || ''), pa = .135 - lap(0), pb = w - .135 + lap(1), lw = w === 1 ? pb + .029 - pa : w / 2 - .003 - pa, lv = pb - w / 2 - .003; // pa, pb: the hinges, 35 mm inside the jambs; lw, lv: from the hinge to the free edge
    const leaf = (b, l, k) => b.box({ side: 'woodD', front: d.tex || 'door', back: d.tex || 'door' }, k * (l - .029) / 2, 0, 0, l + .029, h - .05, .06, { mir: -k });
    // the handle stands off the leaf on both sides; k = which way from the hinge
    const grip = (b, k) => { if (d.nogrip) return; const x = k * (k > 0 ? lw : lv) * .9, y = (h - .05) * .52; for (const s of [-1, 1]) b.grip(metal, x, y, s * .03, k, s); };
    // a leaf has weight: the latch gives first, then it swings, overshoots a little when it opens and knocks once against the frame when it shuts
    const move = (o, t, dt) => { const u = o.userData; if (u.a === undefined) { u.a = t; u.v = 0; u.t = t; return u.a; } if (u.t !== t) { u.t = t; u.w = u.a === 0 ? .14 : 0; } if (u.w > 0) { u.w -= dt; return u.a; } if (u.a === t && !u.v) return t; for (let n = Math.ceil(dt / .012), s = dt / n; n--;) { u.v += ((t - u.a) * (t ? 17 : 24) - u.v * (t ? 5.4 : 5.2)) * s; u.a += u.v * s; if (!t && u.a * u.s <= 0) { u.a = 0; u.v *= -.22; if (Math.abs(u.v) < .3) u.v = 0; } } if (t) u.s = Math.sign(t); if (Math.abs(t - u.a) < .002 && Math.abs(u.v) < .02) { u.a = t; u.v = 0; } return u.a; };
    D.lw = lw; D.leaf = this.dyn({ x: n ? d.x + pa : d.x, y: 0, z: n ? d.z : d.z + w - pa, ry }, b => { leaf(b, lw, 1); grip(b, 1); // seen from behind the picture turns over, the handle stays off the hinge
    }, (o, F, dt) => { o.rotation.y = ry + move(o, F[flag] ? -1.5 * swing : 0, dt); });
    if (w > 1) this.dyn({ x: n ? d.x + pb : d.x, y: 0, z: n ? d.z : d.z + w - pb, ry }, b => { leaf(b, lv, -1); grip(b, -1); },
      (o, F, dt) => { o.rotation.y = ry + move(o, F[flag] ? 1.5 * swing : 0, dt); });
    this.uses.push({ id: d.id, x: cx, y: 1.1, z: cz, r: 1.9, door: D, label: d.label, need: d.need, lockMsg: d.lockMsg, lockIf: d.lockIf, when: d.when, hold: d.hold, act: d.act });
  }
  // height of the stairs under (x, z); everywhere else the floor is flat
  ground(x, z) { for (const r of this.ramps || []) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r.y0 + (r.y1 - r.y0) * (x - r.x0) / (r.x1 - r.x0); return 0; }
  solid(x, z, w, d, o = {}) { const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: o.h === undefined ? 1 : o.h, when: o.when }; this.solids.push(s); return s; }
  lamp(x, y, z, c = [1, .78, .48], i = 1, r = 6, pw = true) { const l = { x, y, z, c, i, r, pw }; this.lamps.push(l); return l; }
  dyn(at, fn, update, o = {}) { const d = { at: { x: 0, y: 0, z: 0, ry: 0, ...at }, fn, update, ...o }; this.dyns.push(d); return d; }
  use(u) { this.uses.push({ y: 1, r: 2.1, ...u }); return u; }
  hide(x, z, o = {}) { this.hides.push({ x, z, ox: x, oz: z + 1, ry: 0, y: 1.35, ...o }); }
  trigger(id, x, z, w, d, act, o = {}) { this.triggers.push({ id, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, act, ...o }); }
  spawn(name, x, z, yaw = 0) { this.spawns[name] = { x, z, yaw }; }

  // ---- light bake
  blocked(ax, az, bx, bz) { // does a plan wall sit between two points
    if (!this.edges) return false; const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .3); let ci = Math.floor(ax), cj = Math.floor(az);
    for (let k = 1; k <= n; k++) {
      const i = Math.floor(ax + (bx - ax) * k / n), j = Math.floor(az + (bz - az) * k / n);
      if (i !== ci && j !== cj) { if (this.edges.has(`w${Math.max(i, ci)},${cj}`) && this.edges.has(`n${ci},${Math.max(j, cj)}`)) return true; }
      if (i !== ci && this.edges.has(`w${Math.max(i, ci)},${j}`)) return true;
      if (j !== cj && this.edges.has(`n${ci},${Math.max(j, cj)}`)) return true;
      ci = i; cj = j;
    } return false;
  }
  light = (x, y, z, nx, ny, nz, L) => {
    const up = this.outdoor ? .72 + .28 * ny : .85 + .15 * ny; L[0] = this.amb[0] * up; L[1] = this.amb[1] * up; L[2] = this.amb[2] * up; L[3] = L[4] = L[5] = 0;
    for (const l of this.lamps) {
      const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz); if (d > l.r) continue;
      const nd = (nx * dx + ny * dy + nz * dz) / (d || 1), k = l.i * (l.pw && !this.outdoor ? NIGHT.lamp : 1) * (1 - (d / l.r) ** 2) ** 2 * (.22 + .78 * Math.max(0, nd)); if (k < .004) continue;
      if (this.blocked(x + nx * .08, z + nz * .08, l.x, l.z)) continue;
      const o = l.pw ? 3 : 0; L[o] += l.c[0] * k; L[o + 1] += l.c[1] * k; L[o + 2] += l.c[2] * k;
    }
  };
  sample(x, z, p, out) { const L = this._L || (this._L = [0, 0, 0, 0, 0, 0]); this.light(x, 1.1, z, 0, .4, 0, L); out[0] = L[0] + L[3] * p; out[1] = L[1] + L[4] * p; out[2] = L[2] + L[5] * p; return out; }

  // what can be taken or read lies on whatever is under it: lowered until it touches (up to 35 cm). `hang` = it is held by something else
  settle() {
    const I = this.dyns.filter(d => d.rest); if (!I.length) return; for (const d of I) { const b = new Builder(); d.fn(b); let lo = 9; for (const q of b.b.values()) for (let i = 1; i < q.p.length; i += 3) lo = Math.min(lo, q.p[i]); d.lo = d.at.y + lo; d.top = -9; }
    for (const { p, i: T } of this.b.b.values()) for (let k = 0; k < T.length; k += 3) {
      const a = T[k] * 3, b = T[k + 1] * 3, c = T[k + 2] * 3, x0 = Math.min(p[a], p[b], p[c]) - .06, x1 = Math.max(p[a], p[b], p[c]) + .06, z0 = Math.min(p[a + 2], p[b + 2], p[c + 2]) - .06, z1 = Math.max(p[a + 2], p[b + 2], p[c + 2]) + .06;
      for (const d of I) { if (d.at.x < x0 || d.at.x > x1 || d.at.z < z0 || d.at.z > z1) continue; const X1 = p[b] - p[a], Z1 = p[b + 2] - p[a + 2], X2 = p[c] - p[a], Z2 = p[c + 2] - p[a + 2], D = X1 * Z2 - X2 * Z1; if (Math.abs(D) < 1e-7) continue;
        for (const [ox, oz] of [[0, 0], [.05, 0], [-.05, 0], [0, .05], [0, -.05]]) { const x = d.at.x + ox - p[a], z = d.at.z + oz - p[a + 2], u = (x * Z2 - X2 * z) / D, v = (X1 * z - x * Z1) / D; if (u < 0 || v < 0 || u + v > 1) continue; const y = p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[c + 1] - p[a + 1]); if (y < d.lo + .012 && y > d.lo - .35 && y > d.top) d.top = y; } }
    }
    for (const d of I) if (d.top > -9) { const k = d.lo - d.top - .001; d.at.y -= k; for (const u of this.uses) if (k > .03 && u.x === d.at.x && u.z === d.at.z) u.y -= k; }
  }
  finish() {
    if (this.kiki && !this.kiki.silent) this.seats(); this.settle();
    this.group = new THREE.Group(); this.group.name = this.id; this.group.visible = false;
    const w = this.b.build(this.light, null, 14); this.group.add(w); this.blocks = w.userData.blocks; this.b = null; { const l = this.lamps.filter(q => q.halo !== false); if (this.outdoor && l.length) this.group.add(this.halos = makeHalos(l)); }
    for (const d of this.dyns) {
      const b = new Builder(); d.fn(b); const o = new THREE.Group(); o.position.set(d.at.x, d.at.y, d.at.z); o.rotation.y = d.at.ry; o.updateMatrix();
      o.add(b.build(this.light, o.matrix, 0, .16, true)); if (d.noshadow) o.traverse(m => m.castShadow = false); d.obj = o; this.group.add(o);
    }
    this.hash(); this.nav(); return this;
  }
  // ---- what exists around (x, z) in fog that ends at `far`. A block is switched on inside the last metres of full fog, two per frame at most,
  // so the graphics card receives it while there is still nothing to see; well behind the fog its memory is given back
  stream(x, z, far, lod, now) {
    let quota = now ? 1e9 : 2; const want = []; const D = b => Math.hypot(Math.max(b.box.min.x - x, 0, x - b.box.max.x), Math.max(b.box.min.z - z, 0, z - b.box.max.z));
    for (const b of this.blocks) {
      const d = D(b); if (!b.on && d < far + 3) want.push([d, b]); else if (b.on && d > far + 4) { b.on = b.g.visible = false; } if (b.live && d > far + 6) this.drop(b);
      const k = b.far ? (d > lod - 1 ? 1 : 0) : d > lod ? 1 : 0; if (k !== b.far) { b.far = k; setLod(b.g, k); }
    }
    if (want.length) { want.sort((a, b) => a[0] - b[0]); for (const [d, b] of want) { if (quota-- <= 0 && d > far) break; b.on = b.live = b.g.visible = true; } }
    for (const d of this.dyns) { const m = d.obj.children[0], q = Math.hypot(d.at.x - x, d.at.z - z); m.visible = q < far + 3; }
  }
  // one mesh of every material, drawn for a moment while the screen is still black: otherwise the first spruce or fence to come out of the fog makes the picture stutter
  warm(on) {
    if (this.wg) { this.group.remove(this.wg); this.wg = null; } if (!on) return; const seen = new Set(); this.wg = new THREE.Group();
    for (const b of this.blocks) for (const m of b.g.children) if (m.visible && !seen.has(m.userData.tex)) { seen.add(m.userData.tex); const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; b.live = true; this.wg.add(c); } this.group.add(this.wg);
  }
  drop(b) { b.live = false; b.g.traverse(o => o.isMesh && o.geometry.dispose()); }
  leave() { this.warm(false); this.group.visible = false; for (const b of this.blocks) { b.on = b.g.visible = false; if (b.live) this.drop(b); } }
  // ---- collision (4 m buckets) and nav (0.5 m grid, nodes on half metres so 1 m doorways have a node on their axis)
  hash() { this.H = new Map(); for (const s of this.solids) for (let i = Math.floor((s.x0 - .5) / 4); i <= Math.floor((s.x1 + .5) / 4); i++) for (let j = Math.floor((s.z0 - .5) / 4); j <= Math.floor((s.z1 + .5) / 4); j++) { const k = i * 1000 + j; let a = this.H.get(k); if (!a) this.H.set(k, a = []); a.push(s); } }
  near(x, z) { return this.H.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || []; }
  open(s, F) { return (s.door && F[s.door]) || (s.when && !s.when(F)); }
  collide(p, r, F, me) { // `pl`: things that stop people but not her, like the stool she sits on
    for (let it = 0; it < 2; it++) for (const s of this.near(p.x, p.z)) {
      if (this.open(s, F) || (s.pl && !me)) continue; const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); let dx = p.x - cx, dz = p.z - cz; const d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-4) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
      else { const l = p.x - s.x0, rr = s.x1 - p.x, t = p.z - s.z0, b = s.z1 - p.z, m = Math.min(l, rr, t, b); if (m === l) p.x = s.x0 - r; else if (m === rr) p.x = s.x1 + r; else if (m === t) p.z = s.z0 - r; else p.z = s.z1 + r; }
    }
  }
  los(ax, az, bx, bz, F, h = 1.3) {
    const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz), dx = bx - ax, dz = bz - az;
    for (const s of this.solids) {
      if (s.h < h || s.x1 < x0 || s.x0 > x1 || s.z1 < z0 || s.z0 > z1 || this.open(s, F)) continue;
      let t0 = 0, t1 = 1;
      if (Math.abs(dx) < 1e-6) { if (ax < s.x0 || ax > s.x1) continue; } else { let a = (s.x0 - ax) / dx, b = (s.x1 - ax) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
      if (Math.abs(dz) < 1e-6) { if (az < s.z0 || az > s.z1) continue; } else { let a = (s.z0 - az) / dz, b = (s.z1 - az) / dz; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
      if (t0 < t1) return false;
    } return true;
  }
  nav() {
    const N = this.N = { w: this.size[0] * 2 + 1, h: this.size[1] * 2 + 1 }; N.g = new Uint8Array(N.w * N.h); N.d = new Map(); N.c = new Float32Array(N.w * N.h).fill(.9); const r = .3; // c = how far the nearest wall or piece of furniture is, up to .9 m
    for (let j = 0; j < N.h; j++) for (let i = 0; i < N.w; i++) {
      const x = i / 2, z = j / 2, k = j * N.w + i;
      if (this.at && !this.at(Math.floor(x), Math.floor(z))) { N.g[k] = 1; continue; }
      for (const s of this.near(x, z)) { if (s.pl) continue; const dx = x - clamp(x, s.x0, s.x1), dz = z - clamp(z, s.z0, s.z1), dd = Math.hypot(dx, dz); if (dd < N.c[k] && !s.door && !s.when) N.c[k] = dd; if (dd < r) { if (s.door || s.when) { let a = N.d.get(k); if (!a) N.d.set(k, a = []); a.push(s); } else { N.g[k] = 1; break; } } }
    }
  }
  // corners cut off behind furniture (under 3 square metres) are no place to walk from or to
  pockets() { const N = this.N, n = N.w * N.h, seen = new Uint8Array(n); N.pk = new Uint8Array(n); for (let a = 0; a < n; a++) { if (seen[a] || N.g[a]) continue; const q = [a]; seen[a] = 1; for (let h = 0; h < q.length; h++) { const x = q[h] % N.w, y = q[h] / N.w | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, k = Y * N.w + X; if (X < 0 || Y < 0 || X >= N.w || Y >= N.h || seen[k] || N.g[k]) continue; seen[k] = 1; q.push(k); } } if (q.length < 12) for (const k of q) N.pk[k] = 1; } }
  cell(x, z) { return clamp(Math.round(z * 2), 0, this.N.h - 1) * this.N.w + clamp(Math.round(x * 2), 0, this.N.w - 1); }
  // free room around a point of the grid
  room(x, z) { return this.N.c[this.cell(x, z)]; }
  // pass(s): may this door / conditional solid be walked through. BFS with 8 directions, returns list of {x,z}
  path(ax, az, bx, bz, pass, limit = 9000, wide = 0, bar = null) { // wide: prefers the middle of rooms to the skirting board
    const N = this.N, free = k => { if (N.g[k]) return false; const d = N.d.get(k); return !d || d.every(pass); };
    let s = this.cell(ax, az), e = this.cell(bx, bz);
    if (!N.pk) this.pockets(); const fix = c => { if (free(c) && !N.pk[c]) return c; const cx = c % N.w, cy = c / N.w | 0; for (let r = 1; r < 5; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = cx + i, y = cy + j; if (x >= 0 && y >= 0 && x < N.w && y < N.h && free(y * N.w + x) && !N.pk[y * N.w + x]) return y * N.w + x; } return -1; };
    s = fix(s); e = fix(e); if (s < 0 || e < 0) return null; if (s === e) return [{ x: bx, z: bz }];
    if (!N.gs) { N.gs = new Float32Array(N.w * N.h); N.from = new Int32Array(N.w * N.h); }
    N.gs.fill(1e9); N.from.fill(-1); N.gs[s] = 0; const ex = e % N.w, ey = e / N.w | 0; const heap = [[0, s]]; let cnt = 0;
    const push = v => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    while (heap.length && cnt++ < limit) {
      const [, k] = pop(); if (k === e) break; const cx = k % N.w, cy = k / N.w | 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if (!i && !j) continue; const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= N.w || y >= N.h) continue; const q = y * N.w + x;
        if (!free(q) || (i && j && (!free(cy * N.w + x) || !free(y * N.w + cx)))) continue;
        if (bar && bar[q]) continue; const g = N.gs[k] + (i && j ? 1.414 : 1) * (N.c[q] < wide ? 1 + (wide - N.c[q]) * 5 : 1); if (g < N.gs[q]) { N.gs[q] = g; N.from[q] = k; push([g + Math.hypot(x - ex, y - ey), q]); }
      }
    }
    if (N.from[e] < 0) return null; const out = []; for (let k = e; k !== s && k >= 0; k = N.from[k]) out.push({ x: (k % N.w) / 2, z: (k / N.w | 0) / 2 }); return out.reverse();
  }
}
