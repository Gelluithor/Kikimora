import { Zone } from './kit.js';
import { prop, HP } from './props.js';
import { sign, paint, painters } from '../core/tex.js';
import { paperTex } from '../core/pictures.js';
import { ITEMS, DOCS, CONSUM } from '../story/text.js';
export { Zone, prop, HP, sign, paint };

export const PW = F => (F.power && (!F.marshOut || F.linexOff)) ? 1 : 0;
export const L = (en, cs) => [en, cs];
const itemMesh = {
  key: b => { b.cyl('metalY', 0, .012, 0, .035, .035, .01, 7, { bot: true }); b.box('metalY', .08, .01, 0, .11, .012, .016); b.box('metalY', .12, .01, .02, .02, .012, .03); b.box('white', -.07, .005, .02, .07, .008, .05, { ry: .5 }); },
  // on a hook: the ring goes over it, the key hangs down along the wall, the tag beside it. Faces +z, the middle of the ring is at 0
  hung: b => { for (let i = 0; i < 9; i++) { const a = i * .698, c = a + .698; b.limb('metalY', [Math.sin(a) * .032, Math.cos(a) * .032, 0], [Math.sin(c) * .032, Math.cos(c) * .032, 0], .0065, .0065, 5); } b.limb('metalY', [0, -.032, 0], [0, -.17, 0], .008, .008, 6); b.box('metalY', .02, -.168, 0, .034, .018, .009, { noao: true }); b.box('metalY', .017, -.138, 0, .026, .016, .009, { noao: true }); b.limb('linen', [-.008, -.028, .007], [-.036, -.07, .007], .003, .003, 4); b.box('white', -.042, -.125, .006, .042, .058, .004, { noao: true, rz: -.12 }); },
  tool: b => { b.box('metalR', -.05, .01, .02, .2, .025, .03, { ry: .2 }); b.box('metalR', -.05, .01, -.02, .2, .025, .03, { ry: -.2 }); b.box('metal', .09, .01, 0, .09, .03, .05); },
  box: b => b.box('cloth', 0, 0, 0, .1, .03, .06), matches: b => b.box({ side: 'metalD', top: matchTex() }, 0, 0, 0, .1, .028, .064, { fitTop: true, ry: .4, noao: true }), fuse: b => { b.limb('white', [-.045, .032, 0], [.045, .032, 0], .03, .03, 9, { tint: [1.1, 1.08, 1] }); for (const k of [-1, 1]) b.limb('metalY', [k * .045, .032, 0], [k * .066, .032, 0], .032, .026, 9); },
  flare: b => { b.at(0, .03, 0, .5, q => { q.limb('metalD', [-.02, 0, 0], [.17, .012, 0], .021, .02, 8); q.box('metalD', -.03, -.02, 0, .08, .045, .034); q.box('woodD', -.075, -.028, .03, .045, .03, .09, { ry: -.35 }); q.limb('metal', [-.02, -.012, .035], [-.02, -.012, .05], .008, .008, 4); }); b.limb('metalR', [.02, .022, -.08], [.11, .022, -.1], .021, .021, 8); b.limb('metalY', [.0, .022, -.075], [.022, .022, -.08], .023, .023, 8); }, blade: b => { b.at(0, 0, 0, .4, q => { q.box('metalD', -.03, 0, 0, .08, .03, .012); q.limb('metal', [.012, .008, 0], [.09, .014, .006], .009, .002, 4); q.box('metal', .012, 0, 0, .012, .026, .02); q.box('metalD', -.075, .004, 0, .02, .02, .008); q.cyl('metalD', -.095, .006, 0, .012, .012, .008, 6); }); },
  tea: b => { b.cyl('metalD', 0, 0, 0, .053, .053, .02, 10); b.cyl(teaTex(), 0, .02, 0, .05, .05, .19, 10, { ur: 1, fitv: 1 }); b.cyl('metal', 0, .21, 0, .052, .04, .02, 10); b.cyl('metal', 0, .23, 0, .043, .04, .065, 10); b.box('metal', .058, .24, 0, .03, .04, .012); }, coal: b => { for (let i = 0; i < 6; i++) b.box('coal', Math.sin(i * 1.9) * .06, (i % 2) * .03 + .06, Math.cos(i * 1.9) * .06, .1 + (i % 2) * .03, .085, .085, { ry: i * 1.3, rx: i * .5 }); b.cyl('metal', 0, 0, 0, .12, .16, .13, 9, { open: true, inner: 'metalD' }); b.cyl('coal', 0, .1, 0, .14, .1, .02, 9); },
  leaf: b => { b.box('white', 0, .004, 0, .13, .006, .19, { ry: .3, lit: .1 }); b.box('metalR', 0, .011, .05, .09, .001, .012, { ry: .3 }); }, wheel: b => { for (let i = 0; i < 10; i++) { const a = i * .628, c = a + .628; b.limb('metalR', [Math.sin(a) * .17, .03, Math.cos(a) * .17], [Math.sin(c) * .17, .03, Math.cos(c) * .17], .02, .02, 5); } b.box('metalR', 0, .02, 0, .32, .02, .03); b.box('metalR', 0, .02, 0, .03, .02, .32); },
  musicbox: b => { b.box('woodL', 0, 0, 0, .18, .075, .13, { noao: true }); b.box('woodD', 0, .075, 0, .19, .02, .14); b.box({ side: 'woodD', top: crowTex() }, 0, .095, 0, .11, .003, .09, { fitTop: true, noao: true }); b.limb('metalY', [.09, .045, 0], [.13, .045, 0], .006, .006, 5); b.limb('metalY', [.13, .045, 0], [.13, .09, 0], .006, .006, 5); b.limb('woodD', [.13, .09, 0], [.155, .09, 0], .01, .01, 6); }, spindle: b => { b.cyl('woodL', 0, .04, 0, .03, .03, .2, 6, { rz: 1.57 }); b.cyl('linenW', -.03, .04, 0, .055, .05, .12, 7, { rz: 1.57 }); }, band: b => { for (let i = 0; i < 8; i++) { const a = i * .785, c = a + .785; b.limb('linenW', [Math.sin(a) * .11, .015, Math.cos(a) * .08], [Math.sin(c) * .11, .015, Math.cos(c) * .08], .01, .01, 4); } }, treadle: b => b.box('woodL', 0, 0, 0, .13, .03, .34, { ry: .4 }),
  paper: b => b.box({ side: 'white', top: paperTex() }, 0, .003, 0, .21, .005, .29, { ry: .15, lit: .06, fitTop: true }), scissors: b => { b.box('metal', .06, .01, 0, .2, .01, .02, { ry: .15 }); b.box('metal', .06, .015, 0, .2, .01, .02, { ry: -.15 }); b.cyl('black', -.07, .01, .03, .03, .03, .01, 6); b.cyl('black', -.07, .01, -.03, .03, .03, .01, 6); }, bulb: b => { b.cyl('metal', 0, 0, 0, .02, .02, .05, 6); b.cyl('win', 0, .05, 0, .02, .045, .07, 7, { lit: .3 }); }, card: b => b.box('linenW', 0, .004, 0, .14, .006, .09, { ry: .2, lit: .06 }),
};
const LOOK = { pliers: 'tool', matches: 'matches', scissors: 'scissors', bulb: 'bulb', musicbox: 'musicbox', spindle: 'spindle', band: 'band', treadle: 'treadle', pass: 'card', handwheel: 'wheel', liftfuse: 'fuse' };
const matchTex = () => paint('matchbox', 48, 32, (x, w, h, R) => { x.fillStyle = '#c4a03a'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a1f1a'; x.fillRect(3, 3, w - 6, h - 6); x.fillStyle = '#e8d9a0'; x.font = 'bold 8px Arial'; x.textAlign = 'center'; x.fillText('SOLO', w / 2, 13); x.fillText('SUŠICE', w / 2, 24); });
const teaTex = () => paint('thermos', 48, 48, (x, w, h, R) => { painters.cloth(x, w, h, R, '#7a2a22'); x.fillStyle = 'rgba(225,205,160,.55)'; for (let i = 0; i < w; i += 12) { x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); } x.fillStyle = 'rgba(20,26,40,.6)'; for (let i = 5; i < w; i += 12) { x.fillRect(i, 0, 4, h); x.fillRect(0, i, w, 4); } });
const crowTex = () => paint('crowlid', 48, 48, x => { x.fillStyle = '#6e4c2a'; x.fillRect(0, 0, 48, 48); x.fillStyle = '#17171b'; x.beginPath(); x.ellipse(24, 27, 12, 7, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(34, 18, 6, 5, 0, 0, 7); x.fill(); x.fillRect(20, 33, 2, 8); x.fillRect(27, 33, 2, 8); x.beginPath(); x.moveTo(14, 25); x.lineTo(3, 33); x.lineTo(16, 32); x.fill(); x.fillStyle = '#9a8650'; x.fillRect(38, 16, 6, 3); x.fillRect(35, 16, 1.5, 1.5); });
// a winter coat on its hanger, faces +z; the hook is at 0, the hem 1.12 lower. `d` = how deep it is pressed
export const coat = (b, t, o = {}) => { const d = o.d || 1; b.loft(t, [[-1.119, .01, .01], [-1.12, .215, .075 * d], [-1.1, .22, .08 * d], [-.62, .18, .07 * d], [-.3, .195, .075 * d], [-.17, .185, .06 * d], [-.1, .09, .045 * d], [-.06, .055, .04 * d], [-.058, .01, .01]], 9, { uv: [0, 0, 2, 2] }); for (const s of [-1, 1]) { b.limb(t, [s * .235, -.72, .015], [s * .165, -.2, 0], .042, .055 * (d + 1) / 2, 6); b.quad(t, [s > 0 ? 0 : -.1, -.34, .083 * d], [s > 0 ? .1 : 0, -.34, .08 * d], [s > 0 ? .085 : -.02, -.1, .055 * d], [s > 0 ? .02 : -.085, -.1, .055 * d], [0, 0, .3, .4], { tint: [.75, .75, .75], two: 1 }); } for (let i = 0; i < 4; i++) b.box('black', .015, -.44 - i * .14, .077 * d, .018, .018, .008, { noao: true }); b.limb('metal', [0, -.08, 0], [0, .012, 0], .006, .006, 5); };
export const hung = itemMesh.hung;
export const meshFor = id => itemMesh[LOOK[id] || (id[0] === 'k' ? 'key' : id)] || itemMesh.box;

Object.assign(Zone.prototype, {
  // every place where she sits has its stool and its wheel. She faces the emptiest side of the room, so neither the wheel nor her elbows go into a wall
  seats() {
    const free = (x, z, m) => !(x < m || z < m || x > this.size[0] - m || z > this.size[1] - m) && (!this.at || [[-m, 0], [m, 0], [0, -m], [0, m]].every(([a, c]) => this.at(Math.floor(x + a), Math.floor(z + c)))) && !this.solids.some(s => x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m);
    this.rims = []; for (const n of this.nests) {
      let best = null; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let q = 0; q < 8; q++) { const x = n.x + i * .25, z = n.z + j * .25, a = q * Math.PI / 4, X = Math.sin(a), Y = Math.cos(a); if (!free(x, z, .52) || !free(x + X * .45, z + Y * .45, .5) || !free(x + X * .9, z + Y * .9, .47)) continue; let d = .9; while (d < 4 && free(x + X * d, z + Y * d, .3)) d += .25; const v = d - Math.hypot(i, j) * .3; if (!best || v > best.v) best = { v, x, z, ry: a }; }
      if (!best) { n.bare = true; continue; } n.x = best.x; n.z = best.z; n.ry = best.ry; const s = Math.sin(n.ry), c = Math.cos(n.ry), wx = n.x + s * .86, wz = n.z + c * .86;
      this.b.at(n.x - s * .04, 0, n.z - c * .04, n.ry, b => { b.cyl('woodD', 0, .44, 0, .17, .18, .045, 10, { bot: true }); for (const a of [.5, 2.6, 4.7]) b.limb('woodD', [Math.sin(a) * .17, 0, Math.cos(a) * .17], [Math.sin(a) * .1, .45, Math.cos(a) * .1], .018, .022, 5); });
      prop.wheel(this, wx, wz, n.ry + Math.PI); const g = this.dyn({ x: wx + s * .11, y: .84, z: wz + c * .11, ry: n.ry + Math.PI }, b => prop.wheelRim(b)); this.rims.push({ n, d: g }); this.solid(wx, wz, .55, .55, { h: 1 }); this.solid(n.x, n.z, .3, .3, { h: .45 }).pl = 1;
    }
  },
  exit(id, x, z, label, to, o = {}) { this.use({ id, x, z, y: 1.1, r: 3, wide: .8, label, to, ...o }); }, // wide: half the width of the way; it is hit anywhere from the floor to the lintel
  item(id, x, y, z, o = {}) { // unique story item
    const flag = 'i:' + id, when = o.when; this.dyn({ x, y, z, ry: o.ry || 0 }, o.mesh || meshFor(id), (m, F) => { m.visible = !F[flag] && (!when || when(F)); }, { glint: true, rest: !o.hang && !o.mesh });
    this.use({ id: 'get-' + id, x, y: y + .05, z, r: o.r || 2.1, label: o.label || L('Take: ' + ITEMS[id][0][0], 'Vzít: ' + ITEMS[id][0][1]), when: F => !F[flag] && (!when || when(F)), act: (g, w) => { g.item(id); if (o.act) o.act(g, w); } });
  },
  pick(id, kind, x, y, z, n = 1, o = {}) { // consumable
    const flag = `p:${this.id}:${id}`; this.dyn({ x, y, z, ry: (x * 7 + z * 3) % 6 }, itemMesh[kind], (m, F) => { m.visible = !F[flag] && (!o.when || o.when(F)); }, { glint: true, rest: true });
    this.use({ id: 'p-' + id, x, y: y + .05, z, label: L(`Take: ${CONSUM[kind][0]}`, `Vzít: ${CONSUM[kind][1]}`), when: F => !F[flag] && (!o.when || o.when(F)), act: g => { g.set(flag); g.inc('n:' + kind, n); g.sfx('pick'); g.toast(`+${n} ${CONSUM[kind][0]}`, `+${n} ${CONSUM[kind][1]}`); } });
  },
  fuse(id, x, y, z, o = {}) { const flag = 'fuse:' + id; this.dyn({ x, y, z }, itemMesh.fuse, (m, F) => { m.visible = !F[flag]; }, { glint: true, rest: true }); this.use({ id: 'fuse-' + id, x, y, z, label: L('Take: ceramic fuse', 'Vzít: keramická pojistka'), when: F => !F[flag], act: g => { g.set(flag); g.inc('fuses', 1); g.sfx('pick'); g.toast(`Fuses: ${g.f.fuses}/3`, `Pojistky: ${g.f.fuses}/3`); }, ...o }); },
  doc(id, x, y, z, o = {}) {
    const pose = { x, y, z, ry: o.ry || 0 };
    if (!o.bare) this.dyn(pose, o.mesh || (o.wall ? b => b.box({ side: 'white', front: paperTex(1) }, 0, 0, .015, o.w || .32, o.h || .44, .01, { lit: .06, noao: true }) : itemMesh.paper), (m, F) => { m.visible = !o.when || !!o.when(F); }, { glint: F => !F['doc:' + id], rest: !o.wall && !o.mesh });
    this.use({ id: 'doc-' + id, x, y: y + (o.wall ? .2 : 0), z, r: 2.1, label: o.label || L('Read: ' + DOCS[id].t[0], 'Číst: ' + DOCS[id].t[1]), when: o.when, act: (g, w) => { g.doc(id, w); if (o.act) o.act(g, w); } });
  },
  leaflet(n, x, y, z) { const flag = 'leaf:' + n; this.dyn({ x, y, z, ry: n }, itemMesh.leaf, (m, F) => { m.visible = !F[flag]; }, { glint: true, rest: true }); this.use({ id: 'leaf-' + n, x, y: y + .03, z, label: L('Take: folded leaflet', 'Vzít: složený leták'), when: F => !F[flag], act: (g, w) => { g.set(flag); g.inc('leaflets', 1); g.sfx('paper'); g.leaf(n); } }); },
  look(id, x, y, z, en, cs, o = {}) { this.use({ id: 'look-' + id, x, y, z, label: o.label || L('Examine', 'Prohlédnout'), look: L(en, cs), ...o }); },
  // cast-iron stove: warmth, light, sanctuary. Burning = she will not come right up to it (SAFE in monsters.js).
  stove(id, x, z, ry = 0, o = {}) {
    const flag = 'stove:' + id, lit = F => !!F[flag] || (o.lit && o.lit(F)), h = o.h || 2.8;
    this.b.at(x, 0, z, ry, b => { for (const [a, c] of [[-.2, -.18], [.2, -.18], [.2, .18], [-.2, .18]]) b.box('metalD', a, 0, c, .05, .2, .05); b.box('metalD', 0, .2, 0, .58, .72, .5); b.box('metal', 0, .92, 0, .64, .04, .56); b.cyl('metalD', 0, .95, -.1, .07, .07, h - .95, 7, { open: true }); b.box('metal', 0, .27, .26, .32, .15, .02); b.box('metalD', 0, .33, .275, .12, .025, .02); for (const k of [-1, 1]) { b.box('metal', k * .175, .445, .26, .04, .335, .02); b.cyl('metalD', k * .16, .96, .06, .11, .11, .008, 10); b.box('metal', k * .3, .5, 0, .02, .03, .4); } for (const k of [.445, .745]) b.box('metal', 0, k, .26, .31, .035, .02); b.box('metalY', .15, .6, .28, .025, .06, .03); for (const k of [1.3, h - .3]) b.cyl('metal', 0, k, -.1, .082, .082, .05, 8); b.box('black', 0, .48, .2545, .31, .265, .005, { noao: true }); });
    const q = Math.abs(Math.round(ry / HP)) % 2; this.solid(x, z, q ? .5 : .6, q ? .6 : .5, { h: .95 });
    const fx = x + Math.sin(ry) * .262, fz = z + Math.cos(ry) * .262;
    this.dyn({ x: fx, y: .48, z: fz, ry }, b => b.box('glow', 0, .003, 0, .3, .255, .01, { tint: [1, .42, .12], lit: 1.7, noao: true }), (m, F) => { m.visible = !!lit(F); });
    this.stoves.push({ id, flag, x, z, lit, lx: x + Math.sin(ry) * .7, lz: z + Math.cos(ry) * .7 });
    if (!o.lit) this.use({ id: 'stove-' + id, x: fx, y: .7, z: fz, r: 2, hold: 2.2, label: L('Light the stove (coal, matches)', 'Zatopit (uhlí, zápalky)'), when: F => !lit(F), act: (g, w) => {
      if (!g.f['i:matches']) return g.tip(w, 'You have nothing to light it with.', 'Nemáš čím zapálit.'); if (!(g.f['n:coal'] > 0)) return g.tip(w, 'You need coal.', 'Potřebuješ uhlí.');
      g.inc('n:coal', -1); g.set(flag); g.sfx('stove', x, z); if (o.act) o.act(g, w); } });
  },
  clock(x, z, ry = 0, o = {}) { // time clock: the save point
    this.b.at(x + Math.sin(ry) * .02, 1.15, z + Math.cos(ry) * .02, ry, b => { b.box('metalG', 0, 0, .1, .34, .52, .2); b.card(paint('clockface', 48, 48, (c, w, h) => { c.fillStyle = '#5b6a52'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6cfb4'; c.beginPath(); c.arc(24, 24, 20, 0, 7); c.fill(); c.strokeStyle = '#1a1916'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 24); c.lineTo(24, 8); c.moveTo(24, 24); c.lineTo(15, 14); c.stroke(); for (let i = 0; i < 12; i++) { c.fillStyle = '#1a1916'; c.fillRect(23 + Math.sin(i * .5236) * 17, 23 + Math.cos(i * .5236) * 17, 2, 2); } }), 0, .24, .222, .24, .24, 0, { lit: .25 }); b.box('metalD', 0, .22, .205, .28, .28, .02); b.box('metalD', 0, .07, .21, .22, .08, .03); b.box('black', 0, .1, .222, .16, .025, .02); b.box('clothW', .02, .115, .232, .09, .05, .004); });
    this.b.card(sign('PÍCHAČKY', { w: 96, h: 24 }), x + Math.sin(ry) * .035, 1.75, z + Math.cos(ry) * .035, .5, .13, ry);
    const X = x + Math.sin(ry) * .2, Z = z + Math.cos(ry) * .2; (this.clocks ||= []).push([X, Z]);
    this.use({ id: 'clock' + (o.id || ''), x: X, y: 1.4, z: Z, label: L('Punch in (save)', 'Píchnout si (uložit)'), act: g => g.save(true) });
  },
  shelfItems(x, z, y, ry, n = 5) { const t = ['white', 'metalR', 'metalB', 'linen', 'metalG', 'metalY']; this.b.at(x, y, z, ry, b => { for (let i = 0; i < n; i++) { const k = t[this.R() * 6 | 0], h = .12 + this.R() * .16; this.R() < .5 ? b.cyl(k, (i - n / 2 + .5) * .2, 0, 0, .05, .045, h, 6) : b.box(k, (i - n / 2 + .5) * .2, 0, 0, .12, h, .1); } }); },
  steps(pts) { this.patrol = pts.map(p => ({ x: p[0], z: p[1] })); },
});
