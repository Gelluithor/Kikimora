// The freight lift between the mill and the drying rooms. A small set of its own, sixty metres above whatever the player just left:
// a steel cage, a folding gate, and a shaft that slides past it. Nobody can hurt you in here, which is the point.
import { Rig } from './monsters.js';
import { sign } from '../core/tex.js';
import { clamp } from '../core/util.js';
export const LIFT_Y = 60; const W = 1.2, D = 1.15, H = 2.5, DROP = 11, G = .78, GH = 2.15; // half width, half depth, height; how deep it goes; the gate: half width, height
const S = { start: .5, shut: 1.7, go: 2.3, stop: 8.6, open: 9.1, end: 10.6 };
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export class Lift {
  constructor(scene) {
    const wall = (b, t, x0, z0, x1, z1, y0, y1, o) => { const l = Math.hypot(x1 - x0, z1 - z0); b.quad(t, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [0, 0, l, (y1 - y0) / 1.2], o); };
    const gate = s => b => { for (let i = 0; i < 6; i++) { const x = -s * (i + .5) * G / 6, a = -s * i * G / 6, c = -s * (i + 1) * G / 6; b.box('metal', x, .02, 0, .018, GH - .04, .02, { noao: true }); for (let j = 0; j < 5; j++) { const y = .1 + j * .4; b.limb('metalD', [a, y, .012], [c, y + .38, .012], .008, .008, 4); b.limb('metalD', [a, y + .38, -.012], [c, y, -.012], .008, .008, 4); } } b.box('metalD', -s * G, .02, 0, .035, GH - .04, .04, { noao: true }); };
    this.rig = new Rig({
      cab: { fn: b => {
        const m = 'metalG', d = { tint: [.75, .78, .74] }; wall(b, m, -W, D, -W, -D, 0, H); wall(b, m, W, -D, W, D, 0, H); wall(b, m, W, D, -W, D, 0, H); for (const s of [-1, 1]) { const a = s < 0 ? -W : G, c = s < 0 ? -G : W; wall(b, m, a, -D, c, -D, 0, H); wall(b, 'metalD', s < 0 ? -G : G, s < 0 ? -D : -D - .12, s < 0 ? -G : G, s < 0 ? -D - .12 : -D, 0, GH); } wall(b, m, -G, -D, G, -D, GH, H);
        b.quad('planksD', [-W, 0, D], [W, 0, D], [W, 0, -D - .12], [-W, 0, -D - .12], [0, 0, 2.4, 2.4]); b.quad('metalD', [-W, H, -D], [W, H, -D], [W, H, D], [-W, H, D], [0, 0, 2, 2], d); b.box('metalY', 0, .001, -D - .03, 2 * G, .006, .12, { noao: true });
        for (const s of [-1, 1]) { for (const y of [.35, 1, 1.75]) b.box('metalD', s * (W - .02), y, 0, .04, .07, 2 * D, { noao: true }); for (const z of [-.6, 0, .6]) b.box('metalD', s * (W - .015), 0, z, .03, H, .06, { noao: true }); } b.box('woodD', 0, .95, D - .03, 2 * W, .1, .05);
        b.box('metalD', W - .05, 1.05, -.86, .08, .5, .26, { noao: true }); b.at(W - .095, 0, -.86, -Math.PI / 2, q => { q.card(sign('NÁKLADNÍ VÝTAH\n1 000 kg', { w: 96, h: 32, bg: '#d9d2bb', fg: '#1a1a18' }), 0, 1.62, .06, .34, .12); for (let i = 0; i < 3; i++) q.box(i === 1 ? 'metalR' : 'black', 0, 1.14 + i * .13, .01, .06, .06, .03, { noao: true }); });
        b.card(sign('ZÁKAZ\nDOPRAVY OSOB', { w: 128, h: 64, bg: '#9c2a22', fg: '#efe5c8' }), -G - .21, 1.5, -D + .012, .36, .18, 0); // the dial over the gate
        b.card(sign('1    0   -1', { w: 96, h: 24, bg: '#d9d2bb', fg: '#1a1a18' }), 0, GH + .05, -D + .012, .62, .16, 0); b.box('metalD', 0, H - .06, 0, .3, .06, .3); b.box('glow', 0, H - .1, 0, .16, .05, .16, { noao: true, tint: [1, .8, .5] }); for (let i = -1; i < 2; i++) b.box('metalD', i * .06, H - .12, 0, .012, .02, .2, { noao: true }); } },
      needle: { at: [0, GH + .05, -D + .022], fn: b => b.box('metalR', 0, 0, 0, .012, .13, .008, { noao: true }) },
      gateL: { at: [-G, 0, -D - .05], fn: gate(-1) }, gateR: { at: [G, 0, -D - .05], fn: gate(1) },
      shaft: { fn: b => { // level 1 stands at 0, level -1 DROP metres below
        const z = -D - .3, X = W + .1, holes = [[0, GH + .05], [-DROP, -DROP + GH + .05]], bands = [[holes[0][1], 6], [holes[1][1], 0], [-DROP - 5, -DROP]];
        for (const [a, c] of bands) for (let y = a; y < c - .01; y += 1.5) { const e = Math.min(c, y + 1.5); b.quad('brickD', [-X, y, z], [X, y, z], [X, e, z], [-X, e, z], [0, y / 1.2, 2.2, e / 1.2]); } for (const [y0, y1] of holes) for (const s of [-1, 1]) b.quad('brickD', [s < 0 ? -X : G, y0, z], [s < 0 ? -G : X, y0, z], [s < 0 ? -G : X, y1, z], [s < 0 ? -X : G, y1, z], [0, y0, .5, y1]);
        for (let y = -DROP - 3.4; y < 5; y += 2.75) if (!holes.some(([a, c]) => y > a - .3 && y < c + .1)) b.box('metalD', 0, y, z + .05, 2 * X, .16, .1); for (const s of [-1, 1]) b.box('metal', s * (G + .16), -DROP - 5, z + .07, .05, DROP + 11, .06, { noao: true });
        for (const y of [-2.6, -5.5, -8.4]) { b.box('metalD', -.55, y, z + .05, .16, .26, .09, { noao: true }); b.box('glow', -.55, y + .06, z + .1, .09, .14, .05, { noao: true, tint: [1, .62, .3] }); } b.card(sign('SKLAD  0', { w: 96, h: 32, bg: null, fg: '#b9ab84' }), .3, -4.3, z + .012, .9, .3); b.card(sign('↓ SUŠÁRNY', { w: 96, h: 24, bg: '#c9b23a' }), .2, -7.2, z + .012, .9, .22);
        for (const [y0] of holes) b.box('metalY', 0, y0 - .06, z + .06, 2 * G, .06, .14, { noao: true }); } },
      ...Object.fromEntries([[0, 'A'], [-DROP, 'B']].flatMap(([y, n]) => [-1, 1].map(s => ['out' + n + (s < 0 ? 'L' : 'R'), { in: 'shaft', at: [s * G / 2, y, -D - .34], fn: b => b.quad('liftdoor', [-G / 2, 0, 0], [G / 2, 0, 0], [G / 2, GH + .05, 0], [-G / 2, GH + .05, 0], s < 0 ? [0, 0, .5, 1] : [.5, 0, 1, 1]) }]))),
    }, { glow: [1, .62, .3] });
    this.rig.root.visible = false; scene.add(this.rig.root); this.t = -1;
  }
  get on() { return this.t >= 0; }
  begin(x, z, yaw, down, done) { Object.assign(this, { t: 0, down, done, x, z, yaw, last: -1, clack: 0 }); this.rig.root.position.set(x, LIFT_Y, z); this.rig.root.rotation.y = yaw; }
  stop() { this.t = -1; this.rig.root.visible = false; }
  // returns what the camera should do: shake, fade; plays its own sounds
  tick(dt, play, loop) {
    const o = this.t, t = this.t = o + dt, p = this.rig.p, at = k => o < k && t >= k, run = S.stop - S.go, k = clamp((t - S.go) / run), sp = k <= 0 || k >= 1 ? 0 : Math.min(1, k / .16, (1 - k) / .12);
    // distance: speed ramps up, holds, ramps down
    const a = .16, c = .12, full = 1 - a / 2 - c / 2, d = (k < a ? k * k / (2 * a) : k > 1 - c ? full - (1 - k) ** 2 / (2 * c) : k - a / 2) / full, y = DROP * (this.down ? d : 1 - d);
    if (at(S.start)) play('bigdoor', .55, 1.25); if (at(S.shut - .12)) play('breaker', .8, .8); if (at(S.go)) { play('powerup', .5, .8); play('knock1', .5, .6); } if (at(S.stop - .8)) play('creak', .8, .6); if (at(S.stop)) { play('breaker', 1, .6); play('powerdown', .35, .9); } if (at(S.open)) play('bigdoor', .6, 1.15);
    loop(sp > 0 ? { vol: .55 * sp, rate: .55 + .25 * sp, verb: .4 } : null); this.clack += sp * dt * 1.6; if (this.clack > 1) { this.clack -= 1; play('stone', .28, .7); }
    const g = 1 - ease((t - S.start) / (S.shut - S.start)) + ease((t - S.open) / 1.1); for (const n of ['gateL', 'gateR']) p[n].scale.x = Math.max(.14, 1 - g * .86); const first = this.down ? 'A' : 'B', lastD = this.down ? 'B' : 'A', q = ease((t - S.open - .35) / 1.1) * G * .96; for (const [n, v] of [[first, 0], [lastD, q]]) { p['out' + n + 'L'].position.x = -G / 2 - v; p['out' + n + 'R'].position.x = G / 2 + v; }
    p.shaft.position.y = y; p.needle.position.x = -.23 + .46 * (y / DROP); const lamp = Math.max(0, ...[-2.6, -5.5, -8.4].map(l => 1 - Math.abs(l + y - 1.2) / 1.1)) * (sp > 0 ? 1 : 0), dip = (t > 5 && t < 5.7 && Math.sin(t * 47) > -.2) ? .16 : .92 + .08 * Math.sin(t * 31) * Math.sin(t * 13); const v = .2 * dip; this.rig.light([v + lamp * .2, v * .78 + lamp * .12, v * .5 + lamp * .05]); this.rig.root.visible = true;
    if (t >= S.end) { const f = this.done; this.stop(); loop(null); f(); return { shake: 0, fade: 1, sway: 0 }; }
    return { shake: (at(S.go) || at(S.stop) ? .75 : 0), sway: sp, fade: t < .18 || t > S.end - .5 ? 1 : 0 };
  }
}
