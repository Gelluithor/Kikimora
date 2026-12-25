import { Zone, prop, HP, sign, paint, PW, L } from './common.js';
import { flagTex, paperTex } from '../core/pictures.js';
import { dist2, rng } from '../core/util.js';

function ground(z, W, H, kind, rough = .13) {
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s); }, b = z.b;
  const y = (i, j) => { let m = 1; for (const [a, c] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) if (kind(i + a + .5, j + c + .5) !== 'snow') m = 0; return m * (hash(i, j) * rough + .02); };
  const N = (i, j) => { const x = y(i - 1, j) - y(i + 1, j), q = y(i, j - 1) - y(i, j + 1), l = Math.hypot(x, 2, q); return [x / l, 2 / l, q / l]; }; // one normal per corner, so the torch does not draw the grid
  const tile = (t, i, j, s, lod) => { const k = t === 'snow' ? 3 : 4, e = i + s, f = j + s; b.quad(t, [i, y(i, f), f], [e, y(e, f), f], [e, y(e, j), j], [i, y(i, j), j], [i / k, -f / k, e / k, -j / k], { lod, ns: [N(i, f), N(e, f), N(e, j), N(i, j)] }); };
  for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) { // in the fog four tiles of one kind become one
    const q = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]], ks = q.map(p => kind(p[0] + .5, p[1] + .5)), one = i + 1 < W && j + 1 < H && ks[0] && ks.every(k => k === ks[0]); q.forEach((p, n) => { if (ks[n] && p[0] < W && p[1] < H) tile(ks[n], ...p, 1, one ? 1 : 0); }); if (one) tile(ks[0], i, j, 2, -1);
  }
}
const footprints = (z, pts, small) => { const t = paint('foot', 16, 32, (x) => { x.clearRect(0, 0, 16, 32); x.fillStyle = '#3d4656'; x.beginPath(); x.ellipse(8, 10, 5, 8, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(8, 25, 4, 5, 0, 0, 7); x.fill(); }, true); const hen = paint('hen', 32, 32, (x) => { x.clearRect(0, 0, 32, 32); x.strokeStyle = '#2f3644'; x.lineWidth = 3; x.beginPath(); x.moveTo(16, 30); x.lineTo(16, 14); x.moveTo(16, 18); x.lineTo(5, 4); x.moveTo(16, 18); x.lineTo(16, 1); x.moveTo(16, 18); x.lineTo(27, 4); x.stroke(); }, true);
  pts.forEach(([x, y, a], i) => z.b.at(x + (i % 2 ? .13 : -.13) * Math.cos(a), .03, y + (i % 2 ? .13 : -.13) * Math.sin(a), -a, b => b.quad(small === 'hen' ? hen : t, [-.12, 0, .18], [.12, 0, .18], [.12, 0, -.18], [-.12, 0, -.18]))); };

export function road() {
  const W = 44, H = 132, z = new Zone('road', { outdoor: true, size: [W, H], amb: [.25, .28, .33], fog: ['#76818c', 1.5, 25], power: () => 0, surface: 'snow', cold: .75, reverb: .12, snow: .85 });
  const cx = q => 22 + Math.sin(q / 17) * 5 * Math.min(1, (132 - q) / 25); z.cx = cx;
  ground(z, W, H, (x, y) => Math.abs(x - cx(y)) < 2.6 ? 'road' : 'snow', .22);
  for (let q = 1; q < H; q += 2.1) for (const s of [-1, 1]) { const c = cx(q); for (let k = 0; k < 4; k++) { const x = c + s * (4.6 + k * 3.4 + z.R() * 2.2), y = q + z.R() * 2; if (x > .6 && x < W - .6) prop.spruce(z, x, y, .75 + z.R() * .6, k < 1); } if (z.R() < .4) prop.mound(z, c + s * 3.4, q, .9, .3); }
  for (let q = 0; q < H; q += 2) for (const s of [-1, 1]) z.solid(cx(q) + s * 4.6, q, .8, 2.1, { h: 1 });
  z.solid(22, 131, 20, 1, { h: 2 });
  let pv = null; for (let q = 126; q > 4; q -= 20) { const x = cx(q) + 3.3; prop.pole(z, x, q, .1); if (pv) prop.wires(z, pv[0], pv[1], x, q); pv = [x, q]; }
  // the crew van, nose in the drift, hazard light still alive
  prop.van(z, cx(121) - .4, 121, Math.PI + .18); prop.mound(z, cx(118) - .5, 118.2, 1.6, .8);
  const vx = cx(121) - .4; z.lamp(vx, 1, 118.3, [1, .8, .5], 1.3, 8, false); z.lamp(vx + 1.2, 1.2, 124, [1, .3, .1], .8, 5, false).halo = false;
  z.b.box('glow', vx - .55, .6, 118.94, .2, .2, .04, { tint: [1, .85, .6], lit: 1.4 });
  z.b.box('metalR', vx + 1.6, 0, 123.6, .5, .3, .3); z.b.box('metalR', vx + 1.6, .3, 123.6, .06, .06, .2);
  z.spawn('start', vx + 2.2, 124.6, .35); z.spawn('fromVillage', cx(8), 8, Math.PI);
  // the work order: a clipboard leaning on a crate by the van, a storm lantern beside it, straight ahead when the game begins
  prop.crate(z, vx + 1.75, 122, .2, { s: .7 }); z.b.box('planksD', vx + 1.75, .595, 122, .6, .42, .56, { ry: .3 }); z.b.at(vx + 1.75, 1.015, 122, .3, b => { b.cyl('metalR', -.2, 0, -.05, .07, .07, .05, 8); b.cyl('glow', -.2, .05, -.05, .04, .045, .11, 8, { tint: [1, .75, .4], lit: 1.7 }); b.cyl('metalR', -.2, .16, -.05, .065, .02, .05, 8); b.limb('metal', [-.27, .05, -.05], [-.25, .27, -.05], .006, .006, 4); b.limb('metal', [-.13, .05, -.05], [-.15, .27, -.05], .006, .006, 4); b.limb('metal', [-.25, .27, -.05], [-.15, .27, -.05], .006, .006, 4); b.box('metalD', .1, 0, -.12, .3, .2, .06); }); z.lamp(vx + 1.6, 1.4, 122.25, [1, .72, .4], 1.2, 4.5, false);
  z.doc('order', vx + 1.86, 1.02, 122.02, { ry: .3, mesh: b => b.at(0, 0, .03, 0, q => { q.box('wood', 0, 0, 0, .27, .38, .012); q.card(paperTex(2), 0, .015, .016, .235, .325, 0, { lit: .35 }); q.box('metal', 0, .335, .012, .11, .035, .016); }, -.32), act: g => g.set('orderRead') });
  z.item('pliers', vx + 1.6, .37, 123.6, {}); z.pick('tea0', 'tea', vx + 1.35, .3, 123.62);
  z.b.board(sign('HLUCHOV\n3 km', { w: 128, h: 64, bg: '#c9b23a' }), cx(110) + 3.6, 1.4, 110.02, 1.1, .55, -.3, { back: 'metal' }); z.b.box('metal', cx(110) + 3.6, 0, 109.95, .06, 1.5, .06);
  // last year's van
  prop.van(z, cx(72) - 3, 72, .5, { snowed: true }); z.doc('oldvan', cx(72) - 1.9, 1.1, 72.6, { bare: true, label: L('Wipe the frost off the window', 'Otřít námrazu z okna') });
  prop.cross(z, cx(48) - 3.3, 48, .9); z.look('cross', cx(48) - 3.1, 1.3, 48.2, 'A wayside cross. Someone has wound the figure in thread, neatly, from the feet up. Only the ears are left free.', 'Boží muka. Někdo figuru pečlivě omotal nití od nohou nahoru. Volné nechal jen uši.');
  z.leaflet(0, cx(48) - 3.13, .52, 48.14);
  const fp = []; for (let i = 0; i < 26; i++) fp.push([cx(40 - i * .55) - .7, 40 - i * .55, 0]); footprints(z, fp); const hp = []; for (let i = 0; i < 16; i++) hp.push([cx(25.7 - i * .7) - .7 + i * .16, 25.7 - i * .7, .2]); footprints(z, hp, 'hen');
  z.look('prints', cx(26) - .7, .1, 26, 'Boot prints, one person, walking. Here they stop. A different kind of print goes on from the same place. Three toes.', 'Otisky bot, jeden člověk, šel krokem. Tady končí. Z téhož místa pokračují jiné. Tři prsty.', { r: 2.6 });
  // chain
  const gx = cx(12); prop.lamppost(z, gx - 3.4, 11.5, 0, { dead: true }); for (const s of [-1, 1]) { z.b.box('metalR', gx + s * 2.9, 0, 12, .18, 1.2, .18); z.solid(gx + s * 3.9, 12, 2.1, .4, { h: 1.2 }); }
  z.dyn({ x: gx, y: 0, z: 12 }, b => { for (let i = 0; i < 14; i++) { const t = i / 14, u = (i + 1) / 14; b.limb('metal', [-2.8 + t * 5.6, .95 - Math.sin(t * 3.14) * .28, 0], [-2.8 + u * 5.6, .95 - Math.sin(u * 3.14) * .28, 0], .028, .028, 4); } b.board(sign('ZÁKAZ\nVJEZDU', { w: 96, h: 64, bg: '#c4bda2', fg: '#7a1d17' }), 0, .42, .045, .8, .5, 0, { d: .02 }); }, (m, F) => { m.visible = !F.chainCut; });
  z.solids.push({ x0: gx - 3, x1: gx + 3, z0: 11.9, z1: 12.1, h: .9, when: F => !F.chainCut });
  z.use({ id: 'chain', x: gx, y: .8, z: 12, r: 2.4, hold: 2.5, label: L('Cut the chain', 'Přestřihnout řetěz'), when: F => !F.chainCut, need: 'pliers', lockMsg: L('Chained. You need something that cuts.', 'Je to na řetěz. Chce to něco, co stříhá.'), act: g => { g.set('chainCut'); g.sfx('chain', gx, 12); } });
  z.b.board(sign('HLUCHOV', { w: 128, h: 48, bg: '#c4bda2' }), gx + 3.6, 1.3, 9.01, 1.5, .55, 0, { back: 'metal' }); z.b.box('metal', gx + 3.6, 0, 8.95, .07, 1.4, .07);
  z.exit('toVillage', cx(3), 3, L('Walk into Hluchov', 'Vejít do Hluchova'), { zone: 'village', spawn: 'road' }, { r: 4.6, wide: 2.2, when: F => F.chainCut, surface: 'snow' });
  z.trigger('t-intro', vx + 2, 124, 8, 8, g => g.say('intro'));
  z.trigger('t-chain', gx, 17, 12, 11, g => g.say('chain')); // he speaks of it when it comes out of the fog, not when it lies cut
  z.trigger('t-hum', cx(88), 88, 9, 3, g => g.sfx('knock', cx(84) + 3.3, 84));
  z.trigger('t-glimpse', cx(40), 40, 9, 3, g => g.fx('glimpse', { zone: 'road', x: cx(18) + 1.5, z: 24.5, t: 2.6, far: 1 }));
  return z.finish();
}

export function village() {
  const S = 110, z = new Zone('village', { outdoor: true, size: [S, S], amb: [.23, .26, .31], fog: ['#7f8a95', 2, 27], power: PW, surface: 'snow', cold: .95, reverb: .22, snow: 1 });
  const R = z.R;
  const kind = (x, y) => {
    const onRoad = (Math.abs(x - 55 - Math.sin(y / 9) * .8) < 2.6 && y > 14.5) || (dist2(x, y, 55, 60) < 13.5 && dist2(x, y, 55, 58) > 3.6); if (onRoad) return 'road';
    const seg = (x0, y0, x1, y1, w) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return dist2(x, y, x0 + dx * t, y0 + dy * t) < w; };
    if (seg(64, 70.5, 92, 70.5, 1.3) || seg(92, 70.5, 92, 66, 1.2) || seg(92, 70, 104, 84, 1.1) || seg(48, 44, 30, 36, 1.4) || seg(30, 36, 30, 33, 1.4) || seg(57, 44, 72, 42, 1.3) || seg(72, 42, 84, 30, 1.2) || seg(84, 30, 95, 23, 1.2)) return 'path'; return 'snow';
  };
  ground(z, S, S, kind, .2);
  // civic buildings
  prop.house(z, 38, 72, 10, 7, { ry: HP, fac: 'facC', h: 3.6, roof: 2.4, lit: .1, door: null, wins: false }); // fire station
  z.b.at(41.5, 0, 72, HP, b => { b.leaves('metaldoorR', -1.6, .05, .04, 2.6, 2.7); b.card('door', 2.2, .1, .04, 1.05, 2.1, 0); b.card(sign('HASIČSKÁ ZBROJNICE', { w: 256, h: 32, bg: '#7a1f1a', fg: '#eadfc4', border: null }), 0, 2.95, .06, 5, .55, 0); });
  for (const [x, y, a] of [[39.4, 77, 0], [36.4, 67, Math.PI]]) { const s = a ? -1 : 1; z.b.card('win', x, 1, y + s * .03, 1, 1.25, a, { lit: .16 }); z.b.at(x, .93, y, a, b => b.box('snow', 0, 0, .08, 1.2, .08, .18)); } // the same two windows as inside
  z.b.box('brickD', 36, 0, 79, 2, 7.5, 2); z.b.box('snow', 36, 7.5, 79, 2.3, .2, 2.3); z.solid(36, 79, 2, 2, { h: 3 });
  prop.house(z, 34, 54, 16, 9, { ry: HP, fac: 'facB', h: 6.2, rows: 2, roof: 2.6, lit: .28, doorT: 'doorG', two: true });
  z.b.box('woodD', 38.545, 2.7, 54, .09, .8, 5.4); z.b.card(sign('MÍSTNÍ NÁRODNÍ VÝBOR HLUCHOV', { w: 256, h: 40, bg: '#a32a22', fg: '#efe5c8', border: null, star: true }), 38.6, 2.7, 54, 5.4, .8, HP);
  // flags hang straight down from a bar under the eaves: the wedge at the top pointing down, white on the left of whoever looks, the Czechoslovak one left of the Soviet one
  for (const [q, su] of [[56.67, 0], [51.33, 1]]) { for (const k of [-.5, .5]) z.b.limb('metal', [38.45, 5.74, q + k], [38.84, 5.74, q + k], .016, .016, 5); z.b.limb('metal', [38.84, 5.74, q - .56], [38.84, 5.74, q + .56], .02, .02, 6); const P = (u, v) => [38.86 + u * .05 + Math.sin(v * 11 + su * 2) * .035 * Math.min(1, .25 + u), 5.73 - u * 1.42 - Math.sin(v * 11 + su) * .012 * u, q + (v - .5) * .95 * (1 - u * .05)], N = 5, M = 10;
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const u = i / N, w = (i + 1) / N, v = j / M, t = (j + 1) / M; z.b.quad(flagTex(su), P(u, t), P(w, t), P(w, v), P(u, v), [u, t, w, v], { two: 1 }); } }
  prop.house(z, 76, 58, 18, 11, { ry: -HP, fac: 'facA', h: 4, roof: 3.4, lit: .75, doorT: 'doorR' });
  z.b.box('woodD', 70.455, 2.75, 58, .09, .7, 4.4); z.b.box('woodD', 70.455, 1.6, 59.3, .09, .2, .9); z.b.card(sign('HOSTINEC „U LÍPY"', { w: 256, h: 40, bg: '#2e3a2b', fg: '#dfcf9a' }), 70.4, 2.75, 58, 4.4, .7, -HP); z.b.card(sign('4. CENOVÁ SKUPINA', { w: 128, h: 24 }), 70.4, 1.6, 59.3, .9, .2, -HP);
  prop.house(z, 92, 64, 4.4, 4, { fac: 'brick', h: 5, roof: 1.6, wins: false, chim: false, doorT: 'metaldoor' }); z.b.card(sign('⚡ TS 04\nVYSOKÉ NAPĚTÍ\nŽIVOTU NEBEZPEČNO', { w: 128, h: 96, bg: '#c9b23a' }), 93.4, 1.5, 66.05, .9, .7, 0);
  prop.house(z, 74, 80, 12, 8, { ry: -HP, fac: 'facD', h: 3.4, roof: 0, wins: false, doorT: 'metaldoor' }); z.b.card(sign('JEDNOTA', { w: 256, h: 48, bg: '#22507a', fg: '#e8e2cc', border: null }), 69.9, 2.75, 80, 5, .6, -HP);
  for (const q of [-3.8, 3.4]) { z.b.card('win', 69.94, .8, 80 + q, 3.4, 1.7, -HP, { lit: .2 }); z.b.card(sign(q < 0 ? 'NEDOSTATKOVÉ ZBOŽÍ:\nDNES NENÍ' : 'BANÁNY\nPOUZE NA DĚTI', { w: 128, h: 64 }), 69.9, 1.4, 80 + q, 1.3, .65, -HP); }
  z.look('shop', 69.9, 1.4, 76.4, 'Pyramids of canned peas, stacked with great care. A handwritten card: "Bananas only for households with children." Someone has crossed out "with children".', 'Pyramidy hrášku, vyrovnané s velkou péčí. Cedulka: „Banány jen pro domácnosti s dětmi." Někdo přeškrtl „s dětmi".', { r: 2.6 });
  prop.house(z, 30, 28, 20, 10, { fac: 'facB', h: 6.2, rows: 2, roof: 3, lit: .12, doorT: 'doorG' }); z.b.box('woodD', 30, 2.7, 33.025, 5.4, .55, .05); z.b.card(sign('ZÁKLADNÍ DEVÍTILETÁ ŠKOLA', { w: 256, h: 28, bg: '#b0a78a' }), 30, 2.7, 33.06, 5.4, .55, 0);
  prop.house(z, 95, 18, 10, 8, { fac: 'facC', h: 2.9, roof: 3, lit: 0, num: 17, doorT: 'door' }); prop.fence(z, 86, 24.5, 93.6, 24.5); prop.fence(z, 96.4, 24.5, 103, 24.5); prop.fence(z, 86, 12, 86, 24.5); prop.fence(z, 103, 12, 103, 24.5);
  // chapel
  prop.house(z, 74, 36, 5, 6, { fac: 'plasterW', h: 3.6, roof: 2.6, wins: false, chim: false }); z.b.box('plasterW', 74, 0, 38.6, 2, 6, 1.6); z.b.cyl('metalG', 74, 5.98, 38.6, 1.62, .1, 2.42, 4, { ry: .785, bot: true }); z.b.box('metalY', 74, 8.3, 38.6, .05, .7, .05); z.b.box('metalY', 74, 8.7, 38.6, .35, .05, .05); z.b.card('door', 74, .1, 39.44, 1, 2.1); z.solid(74, 38.8, 2.2, 1.4, { h: 3 });
  z.look('chapel', 74, 1.2, 39.5, 'Locked since 1951, now a store for artificial fertiliser. Someone has pushed three candle ends under the door.', 'Zavřená od roku 1951, teď sklad umělých hnojiv. Někdo strčil pode dveře tři zbytky svíček.');
  // mill
  prop.house(z, 55, 7, 38, 14, { fac: 'brick', h: 11, rows: 3, roof: 0, lit: 0, door: 0, doorT: 'metaldoorR', front: false, two: true }); z.b.cyl('brickD', 68, 0, 3, 1.7, 1.1, 30, 9); z.b.box('metalD', 55, 6.6, 14.045, 9, 2.2, .09); z.b.box('metalD', 55, 3.6, 14.045, 11, .7, .09); z.b.card(sign('LINEX', { w: 256, h: 64, bg: '#1d1f1f', fg: '#d8cfae', border: null }), 55, 6.6, 14.1, 9, 2.2, 0); z.b.card(sign('n. p. ZÁVOD 04 HLUCHOV · PLNÍME PLÁN 5. PĚTILETKY', { w: 256, h: 20, bg: '#7a1f1a', fg: '#eadfc4', border: null }), 55, 3.6, 14.1, 11, .7, 0);
  [38.2, 41.4, 44.6, 47.8, 62.2, 65.4, 68.6, 71.8].forEach((x, i) => [1, 4, 7.4].forEach((y, j) => { const on = j && (i * 3 + j) % 5 < 2; z.b.box('woodD', x, y - .01, 14.035, 1.62, 1.82, .07); z.b.box('concrete', x, y - .08, 14.08, 1.8, .07, .16); z.b.card(on ? 'winLit' : 'win', x, y, 14.08, 1.6, 1.8, 0, on ? { lit: .7, tint: [1, .8, .7] } : { lit: .16 }); })); // clear of both signs
  z.lamp(55, 4, 17, [1, .45, .25], 1.2, 10, false).halo = false; prop.fence(z, 36, 17, 51, 17, { h: 1.7 }); prop.fence(z, 59, 17, 74, 17, { h: 1.7 });
  z.b.board(sign('SE SOVĚTSKÝM SVAZEM NA VĚČNÉ ČASY\nA NIKDY JINAK', { w: 256, h: 48, bg: '#9c2a22', fg: '#efe5c8', border: null }), 45, 1.85, 17.3, 7, 1.3, 0, { d: .06 }); for (const q of [41.9, 45, 48.1]) { z.b.box('woodD', q, 0, 17.2, .12, 3.3, .12); z.b.limb('woodD', [q, 1.7, 17.15], [q, 0, 16.3], .045, .045, 4); } z.b.box('snow', 45, 3.15, 17.28, 7.05, .06, .14);
  // homes
  [[41, 92, 9, 7, HP, 'facA', 4], [69.5, 97, 9, 7, -HP, 'facD', 11], [20, 72, 9, 7, HP, 'facC', 23], [18, 50, 8, 7, HP, 'facA', 31], [88, 44, 9, 7, -HP, 'facB', 9], [45, 33, 8, 6, 0, 'facC', 26], [18, 90, 9, 7, HP, 'facB', 5], [92, 92, 9, 7, Math.PI, 'facA', 14], [61, 28, 7, 6, -HP, 'facD', 28]].forEach(([x, y, w, d, ry, fac, num]) => prop.house(z, x, y, w, d, { ry, fac, num, lit: .3, roof: 2.6 + R() }));
  // the linden and the square
  prop.deadtree(z, 55, 58, 1.9); z.b.cyl('concrete', 55, 0, 58, 2, 2, .35, 10); z.solid(55, 58, 3.4, 3.4, { h: .4 }); for (const a of [0, 1.57, 3.14, 4.71]) prop.bench(z, 55 + Math.sin(a) * 2.9, 58 + Math.cos(a) * 2.9, a);
  z.b.box('concrete', 47, 0, 50, 1.6, 1, 1.6); z.b.box('concrete', 47, 1, 50, 1, 2.2, 1); z.b.box('metalR', 47, 3.2, 50, .5, .5, .5, { ry: .78 }); z.solid(47, 50, 1.6, 1.6, { h: 2 }); z.b.card(sign('PADLÝM\n1914–1918\n1939–1945', { w: 64, h: 96, bg: '#6d6c66', border: null }), 47.52, 1.3, 50, .8, 1.2, HP);
  z.b.box('woodD', 47, 0, 63.93, .12, 2.06, .12); z.b.box('woodD', 47, 0, 66.47, .12, 2.06, .12); z.b.box('snow', 47, 2, 65.2, .2, .07, 2.42); z.b.box('wood', 47, .8, 65.2, .08, 1.2, 2.5); z.solid(47, 65.2, .2, 2.5, { h: 2 });
  z.b.card(sign('ZVEME VÁS\nNA SILVESTRA\nHostinec U Lípy\n31. 12. v 18 h', { w: 96, h: 128 }), 47.06, .9, 64.6, .75, 1, HP); z.b.card(sign('UHELNÉ\nPRÁZDNINY\nškoly uzavřeny', { w: 96, h: 96, bg: '#a9a287' }), 47.06, 1.05, 65.6, .7, .7, HP);
  z.look('board', 47.1, 1.4, 65.2, 'NEW YEAR\'S EVE AT THE PUB, 18:00. COAL HOLIDAYS, SCHOOLS CLOSED. And under the glass a sheet with 41 thumbprints and no text at all.', 'Silvestr v hospodě, uhelné prázdniny. A pod sklem list se 41 otisky palců a bez jediného slova.');
  prop.phonebooth(z, 63, 67.5, Math.PI / 1); z.fuse('booth', 63.3, 1.045, 67.87, { r: 1.9 }); z.look('booth', 62.8, 1.55, 67.95, 'The receiver is warm. No dialling tone, only somebody breathing in, as if about to speak.', 'Sluchátko je teplé. Oznamovací tón žádný, jen se někdo nadechne, jako by chtěl promluvit.', { r: 1.3, when: F => !!F['fuse:booth'] });
  z.b.box('metalB', 50, 0, 93, .08, 2.4, .08); z.b.board(sign('ČSAD\nHLUCHOV\nnáves', { w: 64, h: 64, bg: '#c9b23a' }), 50, 1.8, 93.065, .55, .55, 0, { back: 'metal' }); z.look('bus', 50, 1.6, 93, 'The timetable ends on 31 December 1968. After that somebody has carefully ruled the empty lines.', 'Jízdní řád končí 31. prosince 1968. Pak někdo pečlivě nalinkoval prázdné řádky.');
  // lamps and loudspeakers
  [[51, 100, HP], [59, 86, -HP], [50.6, 76, HP], [45, 57, HP], [65.6, 62, -HP], [59, 45, -HP], [44, 41, HP], [80, 72.4, Math.PI], [60, 24, -HP], [80, 33, .8], [50.5, 26, HP]].forEach(([x, y, a], i) => { prop.lamppost(z, x, y, a, { dead: i === 9 }); if (i % 2 === 1) prop.speaker(z, x, y, 3.6, a + .7); });
  z.sounds.push({ n: 'pa', x: 55, z: 58, when: F => F.power && !F.marshOut });
  for (const [a, b, c, d] of [[32, 82, 45, 82], [24, 78, 24, 88], [79, 88, 88, 88], [64, 88, 64, 91], [82, 48, 82, 40.6], [36, 40, 22, 40], [50, 36, 50, 30]]) prop.fence(z, a, b, c, d);
  // wood closes the world
  for (let i = 0; i < 420; i++) { const x = R() * S, y = R() * S, e = Math.min(x, y, S - x, S - y); if (e > 9 && R() < .93) continue; if (kind(x, y) !== 'snow' || (y > 101 && Math.abs(x - 55) < 6) || (x > 98 && Math.abs(y - 84) < 5)) continue; if ((x > 67 && x < 81 && y > 38 && y < 52) || [-1.7, 1.7].some(d => kind(x + d, y) !== 'snow' || kind(x, y + d) !== 'snow')) continue; /* nothing before the chapel, no branches over a path */ let ok = true; for (const s of z.solids) { const m = s.tree ? .7 : 2.4; if (x > s.x0 - m && x < s.x1 + m && y > s.z0 - m && y < s.z1 + m) { ok = false; break; } } if (ok) (R() < .8 ? prop.spruce : prop.deadtree)(z, x, y, .8 + R() * .5); }
  for (let i = 0; i < 70; i++) { const x = 8 + R() * 94, y = 18 + R() * 84; if (kind(x, y) === 'snow') prop.mound(z, x, y, .8 + R() * 1.4, .14 + R() * .16); }
  for (const [x, y, w, d] of [[55, .3, S, 1], [.3, 55, 1, S], [S - .3, 55, 1, S], [24, S - .3, 54, 1], [84, S - .3, 54, 1]]) z.solid(x, y, w, d, { h: 3 });
  z.solid(55, S - .3, 8, 1, { h: 1 });
  // doors
  z.exit('road', 55, 107, L('Back to the van', 'Zpět k dodávce'), { zone: 'road', spawn: 'fromVillage' }, { r: 4.2, wide: 2.2, when: F => !F.power, surface: 'snow' });
  z.exit('fire', 41.8, 69.8, L('HASIČSKÁ ZBROJNICE: enter fire station', 'Hasičská zbrojnice'), { zone: 'fire', spawn: 'in' });
  z.exit('pub', 70, 58, L('HOSTINEC: enter the pub', 'Hostinec U Lípy'), { zone: 'pub', spawn: 'in' }, { lockIf: F => !F.power && L('Dark, and locked from inside. No light, no New Year\'s Eve.', 'Tma a zamčeno zevnitř. Není proud, není Silvestr.') });
  z.exit('mnv', 39, 54, L('MNV: enter committee building', 'Místní národní výbor'), { zone: 'mnv', spawn: 'in' }, { need: 'kMnv', lockMsg: L('Locked. A brass plate: MNV.', 'Zamčeno. Mosazný štítek: MNV.') });
  z.exit('trafo', 92, 66.4, L('TS 04: enter transformer station', 'Trafostanice TS 04'), { zone: 'trafo', spawn: 'in' }, { need: 'kTrafo', lockMsg: L('Padlocked. The key will be hanging somewhere official.', 'Visací zámek. Klíč bude viset někde úředně.') });
  z.exit('school', 30, 33.5, L('ŠKOLA: enter the school', 'Škola'), { zone: 'school', spawn: 'in' }, { need: 'kSchool', lockMsg: L('Locked. "Coal holidays".', 'Zamčeno. „Uhelné prázdniny".') });
  z.use({ id: 'sealed', x: 95, y: 1.2, z: 22.5, hold: 3, label: L('Break the seal', 'Strhnout pečeť'), when: F => !F.seal, lockIf: F => !F.slides && L('A red seal of the District Committee over the lock. No reason to break it. Not yet.', 'Přes zámek rudá pečeť ONV. Není důvod ji trhat. Zatím.'), act: (g, w) => { g.set('seal'); g.doc('seal', w); g.sfx('chain', 95, 22); g.chapter(5); } });
  z.dyn({ x: 95, y: 1, z: 22.06 }, b => b.card(sign('ZAPEČETĚNO\nONV ŠUMPERK', { w: 96, h: 64, bg: '#b8ae90', fg: '#8a1f1a' }), 0, 0, 0, .6, .4), (m, F) => { m.visible = !F.seal; });
  z.exit('house', 95, 22.5, L('Enter No. 17', 'Vejít do č. p. 17'), { zone: 'house', spawn: 'in' }, { when: F => F.seal });
  z.exit('mill', 55, 14.6, L('LINEX: enter the mill', 'Vejít do Linexu'), { zone: 'mill', spawn: 'in' }, { r: 3.4, wide: 1.4, lockIf: F => (!F['i:pass'] && L('The gate hums under your palm. It wants a card, not a visitor.', 'Vrata pod dlaní bzučí. Chtějí píchačku, ne návštěvu.')) || (F.marshOut && L('The gate is wound shut, layer on layer.', 'Vrata jsou zamotaná, vrstva na vrstvě.')) });
  z.spawn('road', 55, 103, 0); z.spawn('fire', 43, 69.8, -HP); z.spawn('pub', 69, 58, HP); z.spawn('mnv', 40, 54, -HP); z.spawn('trafo', 92, 67.6, Math.PI); z.spawn('school', 30, 34.6, Math.PI); z.spawn('house', 95, 23.6, Math.PI); z.spawn('mill', 55, 16, Math.PI); z.spawn('marsh', 104, 84, HP);
  z.trigger('t-village', 55, 98, 12, 6, g => { g.say('village'); g.save(); });
  z.trigger('t-dark', 102, 84, 20, 24, g => g.say('midnight'), { when: F => F.marshOut }); // only when they stand here and see the dark
  z.trigger('t-dog', 55, 78, 16, 3, g => g.fx('glimpse', { zone: 'village', x: 57, z: 63.5, t: 3.2, far: 1 }));
  z.leaflet(1, 62.75, .06, 67.75); z.leaflet(2, 74.7, .1, 39.9);
  // ch8: the forty
  const r2 = rng('forty'); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + r2() * .1, d = 6.5 + (i % 3) * 3.1 + r2(); z.witnesses.push({ x: 55 + Math.cos(a) * d, z: 58 + Math.sin(a) * d, ry: r2() * 6, when: F => F.marshOut && F.linexOff && !F.ending, leash: 24 }); }
  z.kiki = { when: F => ((F.phone1 || F.mnvIn) && !F.seal) || (F.marshOut && !F.ampOn), spin: [30, 55], lvl: 0 }; z.nests = [{ x: 36, z: 63.8 }, { x: 84, z: 60 }, { x: 60, z: 36 }, { x: 80, z: 91 }]; z.steps([[55, 90], [55, 72], [47, 60], [62, 52], [84, 70.5], [55, 40], [55, 24], [34, 36], [76, 42], [92, 68]]);
  z.sounds.push({ n: 'mill', x: 55, z: 10, vol: .5, ref: 9, when: F => !F.linexOff });
  return z.finish();
}

export function marsh() {
  const W = 50, H = 112, z = new Zone('marsh', { outdoor: true, size: [W, H], amb: [.21, .25, .3], fog: ['#7a8a94', 1.5, 21], power: () => 0, surface: 'snow', cold: 1.15, reverb: .15, snow: .5 });
  const shore = (x, y) => { const e = 25 + Math.sin(y / 11) * 6; return Math.abs(x - e) < 12 + Math.sin(y / 5) * 1.5 && y > 14 && y < 96; }; z.ice = (x, y) => shore(x, y) && dist2(x, y, 25, 100) > 6;
  const LN = [[25, 97], [31, 86], [20, 76], [30, 65], [35, 54], [24, 45], [16, 35], [26, 26], [25, 15]]; z.lanterns = LN.map(p => ({ x: p[0], z: p[1] }));
  ground(z, W, H, (x, y) => shore(x, y) ? 'ice' : 'snow', .2);
  LN.forEach(([x, y], i) => { z.b.box('snow', x, -.05, y, 2.6, .12, 2.6); z.b.cyl('woodD', x, 0, y, .05, .05, 1.7, 5); z.b.box('glow', x, 1.5, y, .16, .24, .16, { tint: [1, .7, .32], lit: 1.8, noao: true }); z.b.box('metalD', x, 1.74, y, .22, .05, .22); z.lamp(x, 1.8, y, [1, .62, .3], 1.7, 8.5, false); z.solid(x, y, .15, .15, { h: .4 }); });
  for (let i = 0; i < 160; i++) { const x = z.R() * W, y = z.R() * H; if (!shore(x, y) && !(Math.abs(x - 25) < 4 && (y > 94 || y < 18)) && !LN.some(l => dist2(x, y, l[0], l[1]) < 3.6)) (z.R() < .6 ? prop.spruce : prop.deadtree)(z, x, y, .8 + z.R() * .4); }
  for (let i = 0; i < 130; i++) { const x = 6 + z.R() * 38, y = 14 + z.R() * 82; z.b.card('grass', x, 0, y, .8, .9, z.R() * 3); }
  for (let i = 0; i < 9; i++) { const x = 14 + z.R() * 22, y = 24 + z.R() * 62; if (LN.some(l => dist2(x, y, l[0], l[1]) < 4)) continue; z.b.box('flax', x, 0, y, 1.1, 1 + z.R() * .6, 1.1, { ry: z.R() * 3 }); z.solid(x, y, 1.2, 1.2, { h: 1.4 }); }
  // One can walk a good way into the wood on both sides; where it ends stands a thicket, so it is trees that stop you and not the air
  { const E = []; for (let y = 0; y < H; y++) { let l = 1, r = W - 1; for (let x = 1; x < 25; x++) if (shore(x, y)) { l = x; break; } for (let x = W - 1; x > 25; x--) if (shore(x, y)) { r = x; break; } const w = Math.sin(y * .7) * .9 + Math.sin(y * .31) * 1.1; if (y <= 15 || y >= 95) { l = 19; r = 31; } l = Math.max(2.6, l - 7 + w); r = Math.min(W - 2.6, r + 7 + w); for (const [a, c] of LN) if (Math.abs(y - c) < 5) { l = Math.min(l, a - 4.5); r = Math.max(r, a + 4.5); } /* right round every lantern */ if (y < 4 || y >= 108) { l = 18.4; r = 31.6; } E.push([l, r]); }
    for (const [a, b, d] of [[5, 107, 1], [106, 4, -1]]) for (let y = a; y !== b; y += d) if (y - d >= 4 && y - d < 108) { E[y][0] = Math.min(E[y][0], E[y - d][0] + 1.1); E[y][1] = Math.max(E[y][1], E[y - d][1] - 1.1); } // towards both ends the wood closes in slowly
    E.forEach(([l, r], y) => { const [pl, pr] = E[y - 1] || [l, r]; z.solids.push({ x0: l - 1, x1: l, z0: y, z1: y + 1, h: .5 }, { x0: r, x1: r + 1, z0: y, z1: y + 1, h: .5 }, { x0: Math.min(l, pl) - 1, x1: Math.max(l, pl), z0: y - .1, z1: y + .1, h: .5 }, { x0: Math.min(r, pr), x1: Math.max(r, pr) + 1, z0: y - .1, z1: y + .1, h: .5 }); }); /* no gap where the edge jumps by more than its own width */
    const tree = (x, y) => { if (!LN.some(l => dist2(x, y, l[0], l[1]) < 3.4)) (z.R() < .85 ? prop.spruce : prop.deadtree)(z, x, y, .85 + z.R() * .35); }; for (let y = 5; y < 107; y += 1.9) for (const [e, k] of [[0, -1], [1, 1]]) tree(E[y | 0][e] + k * (.1 + z.R() * .5), y + z.R() * .5); for (const [n, y] of [[4, 3.7], [107, 108.3]]) { for (let x = 17.2; x > E[n][0] - 1; x -= 1.8) tree(x, y); for (let x = 32.8; x < E[n][1] + 1; x += 1.8) tree(x, y); } }
  z.solid(25, 110.5, 14, 1, { h: 2 }); z.solid(25, 110, 5.1, 1.5, { h: 3 }); z.b.box('concrete', 25, 0, 110, 5, 3, 1.4); z.b.box('snow', 25, 3, 110, 5.2, .16, 1.6); z.b.cyl('black', 25, 1.1, 109.2, .95, .95, .1, 14, { rx: 1.57 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, c = (i + 1) / 14 * 6.2832; z.b.limb('concreteD', [25 + Math.sin(a) * 1.02, 1.1 + Math.cos(a) * 1.02, 109.24], [25 + Math.sin(c) * 1.02, 1.1 + Math.cos(c) * 1.02, 109.24], .1, .1, 6); }
  for (const k of [-1, 1]) { z.b.at(25 + k * 3.5, 0, 109.4, k * .55, b => { b.box('concrete', 0, 0, 0, 2.6, 1.5, .4); b.box('snow', 0, 1.5, 0, 2.7, .12, .5); }); z.solid(25 + k * 3.5, 109.4, 2.4, 1.5, { h: 1.6 }); }
  // the dam at the far end: a slope of snow with timber steps, a lantern and a sign, so one can see where the way leads
  z.solid(25, 2, 14, 3.4, { h: 2 }); z.b.quad('snow', [17, 0, 4.1], [33, 0, 4.1], [33, 2.6, .4], [17, 2.6, .4], [0, 0, 6, 1.6], { su: 8, sv: 2 }); for (const k of [-1, 1]) z.b.quad('snow', k > 0 ? [33, 0, 4.1] : [17, 0, .4], k > 0 ? [33, 0, .4] : [17, 0, 4.1], [k > 0 ? 33 : 17, 2.6, .4], [k > 0 ? 33 : 17, 2.6, .4], [0, 0, 1.4, 1]); for (let i = 0; i < 9; i++) z.b.box('woodD', 25, i * .28, 3.95 - i * .4, 1.8, .16, .3); for (const k of [-1, 1]) { for (const [y, h] of [[4, 0], [2.3, 1.2], [.7, 2.35]]) z.b.box('woodD', 25 + k * 1.05, h, y, .08, 1, .08); z.b.limb('woodD', [25 + k * 1.05, .95, 4], [25 + k * 1.05, 3.3, .7], .035, .035, 5); }
  z.b.box('glow', 26.3, 1.05, 4.1, .16, .24, .16, { tint: [1, .7, .32], lit: 1.8, noao: true }); z.b.box('metalD', 26.3, 1.29, 4.1, .22, .05, .22); z.b.cyl('woodD', 26.3, 0, 4.1, .05, .05, 1.05, 5); z.lamp(26, 1.6, 4.9, [1, .62, .3], 1.7, 8.5, false); z.b.board(sign('HRÁZ →\nHLUCHOV', { w: 96, h: 48, bg: '#c4bda2' }), 23.2, 1.2, 4.35, 1, .5, 0, { back: 'metal' }); z.b.box('metal', 23.2, 0, 4.3, .06, 1.3, .06); z.b.card(sign('KANÁL Č. 3', { w: 96, h: 32 }), 25, 2.3, 109.28, 1, .33, Math.PI);
  z.spawn('in', 25, 106.5, 0); z.exit('toVillage', 25, 5, L('Climb the dam to the village', 'Vylézt po hrázi do vsi'), { zone: 'village', spawn: 'marsh' }, { r: 4.2, wide: 1.8, surface: 'snow', act: g => { if (!g.f.marshOut) { g.set('marshOut'); g.chapter(8); g.save(); } } });
  z.trigger('t-marsh', 25, 104, 10, 6, g => { g.set('marshIn'); g.say('marsh'); g.save(); }); prop.crate(z, 35.9, 54.5, .3, { s: .55 }); z.leaflet(10, 35.9, .47, 54.5);
  z.pick('tea9', 'tea', 25.6, .1, 97.3); z.kiki = { when: () => true, spin: [3, 5], lvl: 1, silent: true, lantern: 3.2 }; z.nests = [{ x: 25, z: 100 }, { x: 14, z: 60 }, { x: 36, z: 34 }]; z.steps([[25, 90], [30, 70], [28, 58], [20, 44], [22, 32], [26, 22]]);
  return z.finish();
}
