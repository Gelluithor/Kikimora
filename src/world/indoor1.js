import { figure } from '../game/bodies.js';
import { Zone, prop, HP, sign, paint, PW, L, meshFor } from './common.js';
import { yarn } from '../core/tex.js';
const PI = Math.PI;
const FOG = ['#06080b', 2, 24];

export function fire() {
  const z = new Zone('fire', { amb: [.085, .095, .12], fog: FOG, power: PW, surface: 'stone', indoorCold: .12 });
  z.plan(['GGGGGGGSSSS', 'GGGGGGGSSSS', 'GGGGGGGSSSS', 'GGGGGGGSSSS', 'GGGGGGGKKKK', 'GGGGGGGKKKK', 'GGGGGGGKKKK'], { G: { floor: 'concrete', wall: 'dadoR', dado: 1, h: 3.2 }, S: { floor: 'planks', wall: 'dado', dado: 1 }, K: { floor: 'concrete', wall: 'brick' } },
    [{ x: 5, z: 7, dir: 'n', frame: 'metalD' }, { id: 'ds', x: 7, z: 2, dir: 'w', label: L('Door', 'Dveře') }, { id: 'dk', x: 7, z: 5, dir: 'w', tex: 'metaldoor', label: L('SKLAD: store', 'Sklad') }]);
  z.b.card('door', 5.5, 0, 6.98, 1, 2.1, PI); z.solid(5.5, 7.1, 1.2, .2, { h: 3 }); z.spawn('in', 5.5, 6, 0); z.exit('out', 5.5, 6.9, L('Go outside', 'Ven na náves'), { zone: 'village', spawn: 'fire' });
  // hand pump wagon
  z.b.at(2.4, 0, 3.2, 0, b => { b.box('metalR', 0, .5, 0, 1.2, .5, 2.4); b.cyl('metalY', 0, 1, .4, .3, .25, .6, 8); b.limb('wood', [-1, 1.5, -.4], [1, 1.5, -.4], .04, .04, 6); b.box('metal', 0, 1, -.4, .1, .5, .1); for (const [x, y] of [[-.7, -.8], [.7, -.8], [-.7, .8], [.7, .8]]) b.at(x, .42, y, 0, q => { q.cyl('woodD', 0, -.05, 0, .42, .42, .1, 10, { bot: true }); }, 0, HP); b.card(sign('SDH HLUCHOV 1911', { w: 128, h: 24, bg: '#6b2a20', fg: '#d8c27a', border: null }), 0, .65, 1.22, 1, .2); }); z.solid(2.4, 3.2, 1.6, 2.5, { h: 1.3 });
  for (let i = 0; i < 5; i++) { z.b.box('clothK', .25, 1, 1 + i * .5, .14, .8, .36); z.b.cyl('metalY', .25, 1.85, 1 + i * .5, .14, .06, .14, 7); } prop.poster(z, 3.4, .0, 0, 'KDYŽ HOŘÍ,\nVOLEJ 150', { w: 1.2, h: .8 }); prop.poster(z, 6.97, 3.5, -HP, 'ČEST PRÁCI', { w: 1.1, h: .4, bg: '#9c2a22', fg: '#efe5c8' });
  prop.bulb(z, 3.4, 3.5, 3.2); prop.window(z, 1.6, 6.97, PI); prop.barrel(z, .6, 6.2); prop.sacks(z, 4.4, .6, 0, { n: 4 });
  // stove room
  z.stove('fire', 10.4, .5, 0, { act: g => { g.save(); g.say('stoveTip'); } }); z.clock(8.4, 0, 0); prop.table(z, 8.5, 3.2, 0, { cloth: 'check', w: 1.3 }); prop.chair(z, 8.5, 2.55, 0); prop.bench(z, 10.7, 2.8, HP); prop.bulb(z, 9, 1.8); prop.window(z, 10.97, 1.9, -HP, { curtain: 'check' });
  // key board
  z.b.at(7.03, 1.25, 1, HP, b => { b.box('wood', 0, 0, 0, .9, .6, .04); ['TRAFO', 'ŠKOLA', 'MNV', 'KAPLE'].forEach((t, i) => { b.card(sign(t, { w: 48, h: 16, border: null }), -.32 + i * .215, .42, .045, .19, .07); b.box('metal', -.32 + i * .215, .36, .05, .02, .03, .04); }); });
  z.item('kTrafo', 7.14, 1.52, 1.32, { mesh: b => b.at(0, 0, 0, HP, q => q.at(0, 0, 0, 0, meshFor('kTrafo'), HP, HP)), act: g => g.say('keyTrafo') });
  z.look('board', 7.1, 1.5, .8, 'Four hooks: TRAFO, ŠKOLA, MNV, KAPLE. Three of the keys are missing.', 'Čtyři háčky: TRAFO, ŠKOLA, MNV, KAPLE. Tři klíče chybí.');
  prop.phone(z, 8.9, 3.3, .78, 0); z.pick('tea1', 'tea', 8.2, .78, 3.2); z.leaflet(3, 10.72, .48, 3.35);
  // store
  prop.coal(z, 10.2, 6.2, 1); z.pick('coal1', 'coal', 9.6, .28, 5.85, 2); prop.shelf(z, 9, 4.2, 0, { w: 1.8, t: 'planks', h: .9 }); z.item('matches', 8.6, .95, 4.25); z.fuse('store', 9.3, .97, 4.25); z.pick('fl1', 'flare', 9.75, .95, 4.2); prop.crate(z, 7.5, 6.55); prop.bulb(z, 9, 5.5, 2.8, { i: .8 }); z.lamp(9, 1.6, 5.4, [.35, .42, .6], .5, 3.4, false);
  z.look('flares', 9.75, 1.1, 4.2, 'A signal pistol, vz. 44, and one flare. It will not kill anything. It will make it look away.', 'Signální pistole vz. 44 a světlice. Nic nezabije. Ale přinutí to uhnout pohledem.', { when: F => !F['p:fire:fl1'] });
  return z.finish();
}

export function trafo() {
  const z = new Zone('trafo', { amb: [.075, .085, .105], fog: FOG, power: F => F.power && !F.marshOut || F.linexOff ? 1 : .0, surface: 'stone', indoorCold: .2 });
  z.plan(['PPPPPCCC', 'PPPPPCCC', 'PPPPPCCC', 'PPPPPMMM', 'PPPPPMMM', 'PPPPPMMM'], { P: { floor: 'concrete', wall: 'dadoB', dado: 1, h: 3.6 }, C: { floor: 'concrete', wall: 'brickD', h: 3.6 }, M: { floor: 'concrete', wall: 'dadoB', dado: 1, h: 3.6 } }, [{ x: 2, z: 6, dir: 'n', frame: 'metalD' }, { x: 5, z: 4, dir: 'w' }, { x: 5, z: 1, dir: 'w', h: 2.2 }]);
  z.b.card('metaldoor', 2.5, 0, 5.98, 1, 2.1, PI); z.solid(2.5, 6.1, 1.2, .2, { h: 3 }); z.spawn('in', 2.5, 5, 0); z.exit('out', 2.5, 5.9, L('Go outside', 'Ven'), { zone: 'village', spawn: 'trafo' });
  z.b.card('grate', 5, 0, 1.5, 1, 2.2, HP, { uv: [0, 0, 4, 8] }); z.solid(5, 1.5, .1, 1, { h: .4 });
  z.b.box('metalG', 6.6, 0, 1.4, 1.7, 1.9, 1.5); for (let i = 0; i < 3; i++) { z.b.cyl('white', 6.1 + i * .5, 1.9, 1.4, .09, .05, .4, 7); z.b.limb('metalD', [6.1 + i * .5, 2.3, 1.4], [6.1 + i * .5, 3.6, 1.1], .02, .02, 4); } for (let i = 0; i < 8; i++) z.b.box('metalD', 5.73, .3, .8 + i * .17, .08, 1.3, .06); z.lamp(6.6, 2.7, 1.4, [1, .2, .1], .7, 4, false);
  // breaker panel along the west wall
  const br = [['ŠKOLA', 'skola'], ['OSVĚTLENÍ', 'svetla'], ['MNV', 'mnv'], ['HOSTINEC', 'pub']], order = ['svetla', 'skola', 'pub', 'mnv'], N = { skola: L('ŠKOLA (school)', 'ŠKOLA'), svetla: L('OSVĚTLENÍ (street lighting)', 'OSVĚTLENÍ'), mnv: L('MNV (committee)', 'MNV'), pub: L('HOSTINEC (pub)', 'HOSTINEC') };
  z.b.box('metalG', .12, .3, 2.4, .24, 2.2, 3.4); z.solid(.12, 2.4, .3, 3.4, { h: 2.4 });
  br.forEach(([t, id], i) => { const q = 1.2 + i * .8; z.b.card(sign(t, { w: 96, h: 24, bg: '#d0c8ac' }), .25, 1.72, q, .6, .16, HP); z.b.box('metalD', .26, 1.1, q, .06, .5, .24);
    z.dyn({ x: .32, y: 1.35, z: q }, b => { b.box('metalR', .08, -.03, 0, .2, .06, .07); }, (o, F, dt) => { const on = (F.brk || '').includes(id) || F.power; o.userData.a = (o.userData.a ?? .7) + ((on ? -.7 : .7) * -1 - (o.userData.a ?? .7)) * Math.min(1, dt * 12); o.rotation.z = o.userData.a; });
    z.dyn({ x: .27, y: 1.98, z: q }, b => b.box('glow', 0, 0, 0, .05, .07, .07, { tint: [.3, 1, .4], lit: 1.5, noao: true }), (m, F) => { m.visible = !!((F.brk || '').includes(id) || F.power) && !F.marshOut || !!F.linexOff; });
    z.use({ id: 'brk-' + id, x: .35, y: 1.35, z: q, label: L('Throw switch: ' + N[id][0], 'Zapnout: ' + N[id][1]), when: F => !F.power && F.fusesIn && !(F.brk || '').includes(id), act: g => {
      const cur = (g.f.brk || '').split(',').filter(Boolean); if (order[cur.length] !== id) { g.set('brk', ''); g.sfx('trip', 0, 2); g.noise('trafo', 0, 2, 9); return g.toast('The main breaker trips.', 'Vypadl hlavní jistič.'); }
      cur.push(id); g.set('brk', cur.join(',')); g.sfx('breaker', 0, 2); if (cur.length === 4) { g.set('power'); g.sfx('powerup', 2, 2); g.chapter(2); g.say('power'); g.save(); } } }); });
  z.b.card(sign('POJISTKY', { w: 96, h: 24 }), 5.03, 1.95, 5.4, .5, .13, HP); z.b.box('metalD', 5.1, 1.2, 5.4, .14, .7, .8);
  z.use({ id: 'fusebox', x: 5.15, y: 1.5, z: 5.4, hold: 1.5, label: L('Fit the fuses', 'Osadit pojistky'), when: F => !F.fusesIn, lockIf: F => (F.fuses || 0) < 3 && L(`Three empty sockets. You have ${F.fuses || 0} of 3 fuses.`, `Tři prázdné patice. Máš ${F.fuses || 0} ze 3 pojistek.`), act: g => { g.set('fusesIn'); g.sfx('breaker', 5, 5); } });
  z.dyn({ x: 5.2, y: 1.35, z: 5.4 }, b => { for (let i = 0; i < 3; i++) b.cyl('white', 0, 0, -.25 + i * .25, .05, .05, .14, 7); }, (m, F) => { m.visible = !!F.fusesIn; });
  z.doc('procedure', 3.6, 1.3, .03, { wall: true, w: .5, h: .7 }); prop.poster(z, 1.6, .0, 0, 'POZOR!\nVYSOKÉ NAPĚTÍ', { w: 1, h: .6, bg: '#c9b23a', y0: 2 });
  // the meter that never stops
  z.b.box('metalD', 7.88, 1.1, 4.6, .2, .8, .6); z.b.card(sign('LINEX\nkWh', { w: 64, h: 48 }), 7.77, 1.62, 4.6, .4, .24, -HP); z.dyn({ x: 7.77, y: 1.32, z: 4.6 }, b => { b.cyl('metal', 0, 0, 0, .13, .13, .02, 9, { bot: true }); b.box('metalR', .1, 0, 0, .05, .03, .03); }, (o, F, dt) => { if (!F.linexOff) o.rotation.y += dt * 5; });
  z.look('meter', 7.7, 1.4, 4.6, 'The LINEX meter. The disc turns steadily. With no fuses and no mains it turns steadily.', 'Elektroměr LINEX. Kotouč se pravidelně točí. Bez pojistek a bez proudu se pravidelně točí.', { when: F => !F.marshOut });
  z.use({ id: 'linex', x: 7.6, y: 1.2, z: 3.6, hold: 5, label: L('Pull the LINEX feeder (hold)', 'Vytrhnout přívod LINEX (držet)'), when: F => F.marshOut && !F.linexOff, act: g => { g.set('linexOff'); g.sfx('powerup', 7, 4); g.sfx('scream', 7, 4); g.say('linexOff'); g.save(); } });
  z.b.box('metalR', 7.85, .9, 3.6, .25, .5, .3); z.fuse('trafo', 7.5, .82, 5.5); prop.crate(z, 7.5, 5.5, 0, { s: .9 }); prop.bulb(z, 2.6, 3, 3.6); prop.bulb(z, 6.5, 4.5, 3.6, { i: .9 }); z.lamp(2.5, 2.5, 5, [.32, .42, .62], .6, 5, false); z.pick('bl0', 'blade', 4.6, .77, 5.5); prop.table(z, 4.4, 5.55, 0, { w: .9, d: .5 });
  return z.finish();
}

export function pub() {
  const z = new Zone('pub', { amb: [.07, .065, .07], fog: ['#0a0807', 3, 28], power: PW, surface: 'wood' });
  const H = 'HHHHHHHHHHHHHH';
  z.plan([...Array(5).fill(H + 'KKKKKKKK'), ...Array(2).fill(H + 'CCCCCCCC'), ...Array(3).fill(H + 'OOOOWWWW'), ...Array(2).fill('EEEEEEEEEEEEEEOOOOWWWW')],
    { H: { floor: 'planks', wall: 'wpBrown', vs: 2, h: 3.2, ceil: 'ceilD' }, K: { floor: 'tilesF', wall: 'tiles', h: 3 }, C: { floor: 'lino', wall: 'dadoY', dado: 1 }, O: { floor: 'planksD', wall: 'wpGreen' }, W: { floor: 'tilesF', wall: 'tilesG' }, E: { floor: 'lino', wall: 'dadoY', dado: 1 } },
    [{ x: 6, z: 12, dir: 'n' }, { id: 'hall', x: 6, z: 10, dir: 'n', w: 2, label: L('VÝČEP: taproom', 'Výčep') }, { x: 14, z: 5, dir: 'w' }, { id: 'kit', x: 17, z: 5, dir: 'n', label: L('KUCHYNĚ: kitchen', 'Kuchyně') }, { id: 'cloak', x: 15, z: 7, dir: 'n', label: L('ŠATNA: cloakroom', 'Šatna') }, { id: 'wc', x: 19, z: 7, dir: 'n', tex: 'doorW', label: L('WC', 'WC') }, { id: 'cl2', x: 14, z: 10, dir: 'w', label: L('ŠATNA: cloakroom', 'Šatna') }]);
  z.b.card('doorR', 6.5, 0, 11.98, 1, 2.1, PI); z.solid(6.5, 12.1, 1.2, .2, { h: 3 }); z.spawn('in', 6.5, 11, 0); z.exit('out', 6.5, 11.9, L('Go outside', 'Ven na náves'), { zone: 'village', spawn: 'pub' });
  z.trigger('t-in', 6.5, 9, 3, 3, g => { g.set('pubIn'); g.say('pubEmpty'); g.save(); });
  // forty-one places
  let n = 0; const turned = F => !!F['i:kMnv'];
  for (const [x, y] of [[2.6, 2.2], [7, 2.2], [2.6, 5.2], [7, 5.2], [2.6, 8.2], [10.6, 8.2]]) {
    prop.table(z, x, y, 0, { w: 2.4, d: .9, cloth: 'clothW' }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const px = x - .8 + i * .8, q = y + s * .72; n++; z.b.cyl('white', px, .775, y + s * .25, .1, .12, .015, 8); z.b.cyl('win', px + .15, .775, y + s * .12, .03, .035, .13, 6, { lit: .1 }); if (z.R() < .4) z.b.box('metalY', px - .1, .78, y + s * .3, .02, .01, .16);
      z.dyn({ x: px, y: 0, z: q, ry: s < 0 ? 0 : PI }, b => prop.chair({ b, solid() { } }, 0, 0, 0, { solid: false }), (o, F) => { const base = s < 0 ? 0 : PI; o.rotation.y = turned(F) ? Math.atan2(14 - px, 5.5 - q) : base; }); } z.solid(x, y, 2.4, 1.7, { h: .8 }); z.b.cyl('win', x, .775, y, .06, .05, .3, 6); z.b.cyl('white', x + .5, .775, y, .04, .04, .1, 6); z.b.box('glow', x + .5, .875, y, .02, .04, .02, { tint: [1, .6, .2], lit: 1.6 }); z.lamp(x + .5, 1.1, y, [1, .55, .22], .5, 3, false); }
  // the forty-second, a small one, by the stove
  prop.table(z, 12.9, 6.6, 0, { w: .7, d: .6, cloth: 'check' }); z.b.cyl('white', 12.9, .775, 6.6, .08, .1, .015, 8); prop.chair(z, 12.9, 7.2, PI, { solid: false }); z.look('small', 12.9, .9, 6.7, 'A forty-second place. A child\'s plate with a painted crow. The name card is blank. The soup in it is still warm.', 'Dvaačtyřicáté místo. Dětský talíř s namalovanou vránou. Jmenovka je prázdná. Polévka je ještě teplá.');
  z.stove('pub', 13.5, 8.9, -HP, { h: 3.2 }); z.clock(12.4, 9.97, PI);
  prop.counter(z, 10.6, 1.5, 0, { w: 4, d: .7 }); z.b.box('metal', 10.6, 1.1, 1.5, .1, .42, .1); z.b.box('metalY', 10.6, 1.5, 1.5, .5, .06, .06); prop.shelf(z, 10.6, .22, 0, { w: 4, h: 2.1, d: .4, t: 'planksD' }); for (const h of [.9, 1.35, 1.8]) z.shelfItems(10.6, .46, h, 0, 14); z.b.box('white', 9.1, 1.1, 1.5, .3, .2, .3); prop.radio(z, 12.2, 1.4, 1.1, 0); z.sounds.push({ n: 'radio', x: 12.2, z: 1.4, when: F => PW(F) });
  prop.tv(z, 4.8, .3, 1.7, 0); z.b.box('woodD', 4.8, 1.62, .25, .9, .08, .5); z.b.card('tv', 4.72, 1.77, .55, .46, .34, 0, { lit: -1.1 }); z.lamp(4.8, 1.9, 1, [.5, .7, 1], .8, 4.5, true);
  prop.portrait(z, 0, 3.7, HP); prop.portrait(z, 0, 6.8, HP); prop.poster(z, 13.97, 3, -HP, 'DLUH SE NEDĚLÁ,\nDLUH SE PLATÍ', { w: 1.2, h: .6 }); prop.poster(z, 9.2, 9.97, PI, 'SILVESTR 1978', { w: 2.2, h: .6, bg: '#8a2a20', fg: '#efdcae', y0: 2.2 });
  for (let i = 0; i < 12; i++) z.b.limb(i % 2 ? 'metalR' : 'metalY', [i * 1.15, 2.95 - (i % 2) * .2, 4.8], [(i + 1) * 1.15, 2.95 - ((i + 1) % 2) * .2, 4.8], .025, .025, 4);
  for (const [x, y] of [[3, 2.5], [8, 4.5], [3, 7.5], [10.5, 7.5]]) prop.bulb(z, x, y, 3.2, { r: 6 }); for (const y of [2, 5.5, 8.4]) prop.window(z, 0, y, HP, { curtain: 'check' }); prop.bulb(z, 7, 11, 2.8, { i: .8 });
  z.doc('guests', 8.8, 1.12, 1.45); z.doc('barnote', 11.4, 1.12, 1.45); z.leaflet(4, 2.2, .8, 8.3); z.pick('co1', 'coal', 13.4, .02, 9.55, 1);
  // kitchen
  prop.kitchen(z, 16.2, .35, 0, { w: 3 }); prop.table(z, 18, 2.6, 0, { w: 2, d: 1, t: 'metal' }); z.b.cyl('metal', 17.6, .77, 2.5, .25, .25, .3, 9); z.b.box('linen', 18.5, .77, 2.7, .4, .1, .3); prop.shelf(z, 21.7, 2, -HP, { w: 2.4, t: 'planks' }); prop.sacks(z, 21.2, 4.4, 0); prop.bulb(z, 18, 2.5, 3); z.pick('tea2', 'tea', 18.8, .77, 2.4); z.pick('bl1', 'blade', 17.2, .77, 2.8); prop.wardrobe(z, 15.2, 4.6, PI);
  z.look('pot', 17.6, 1, 2.5, 'Goulash for forty-one, untouched, with a skin of ice on it.', 'Guláš pro čtyřicet jedna lidí, netknutý, se škraloupem ledu.');
  // corridor to the cellar
  prop.tube(z, 18, 6, 0); prop.phone(z, 16.8, 6.68, .8, PI); prop.table(z, 16.8, 6.72, 0, { w: .6, d: .4, h: .79 }); z.sounds.push({ n: 'ring', x: 16.8, z: 6.6, when: F => F['i:kMnv'] && !F.phone1 });
  z.use({ id: 'phone', x: 16.8, y: .95, z: 6.6, label: L('Answer the telephone', 'Zvednout telefon'), when: F => F['i:kMnv'] && !F.phone1, act: g => { g.set('phone1'); g.say('phone1'); g.chapter(3); g.save(); } });
  z.b.card('door', 21.97, 0, 5.8, 1, 2.1, -HP); z.b.card(sign('SKLEP', { w: 64, h: 24 }), 21.95, 2.2, 5.8, .5, .18, -HP); z.exit('cellar', 21.8, 5.8, L('SKLEP: cellar', 'Sklep'), { zone: 'cellar', spawn: 'in' }, { need: 'kCellar', lockMsg: L('Locked. SKLEP.', 'Zamčeno. SKLEP.') }); z.spawn('cellar', 20.8, 5.9, HP);
  // cloakroom
  z.b.box('wood', 16, 1.7, 11.9, 3.6, .12, .06); for (let i = 0; i < 8; i++) z.b.box(['clothK', 'clothB', 'clothG', 'cloth', 'linen'][i % 5], 14.6 + i * .42, .75, 11.78, .34, 1, .16); z.b.box('wood', 17.94, 1.7, 9.6, .06, .12, 3); for (let i = 0; i < 6; i++) z.b.box(['clothG', 'clothK', 'clothW', 'clothB'][i % 4], 17.82, .75, 8.4 + i * .45, .16, 1, .34);
  z.b.box('clothK', 14.12, .6, 8.4, .18, 1.2, .42); z.b.box('clothK', 14.2, 1.7, 8.4, .3, .14, .3); z.item('kCellar', 14.24, 1.02, 8.4, { label: L('Search the chairman\'s coat', 'Prohledat kabát předsedy') }); prop.bulb(z, 16, 9.5, 2.8, { i: .8 }); prop.wardrobe(z, 17.65, 7.7, -HP); z.pick('fl2', 'flare', 16.8, .02, 11.4);
  z.look('coats', 16.5, 1.3, 11.6, 'Forty coats. Outside it is minus twenty-one, and forty coats are still here.', 'Čtyřicet kabátů. Venku je minus jednadvacet a čtyřicet kabátů visí tady.');
  prop.toilet(z, 20.4, 11.4, PI); prop.toilet(z, 21.5, 11.4, PI); prop.sink(z, 18.4, 9.4, HP); z.b.card('win', 18.04, 1.2, 9.4, .5, .7, HP, { lit: .2 }); prop.tube(z, 20, 9.5, HP, 2.8, { i: .7 }); z.pick('tea3', 'tea', 21.6, .02, 7.6);
  z.kiki = { when: F => F.phone1 && !F.marshOut, spin: [45, 80], lvl: 0 }; z.nests = [{ x: 19.4, z: 4 }, { x: 20.5, z: 10 }]; z.steps([[5, 9.2], [12, 3], [5, 3.7], [18, 6], [16, 9], [3, 11]]);
  return z.finish();
}

export function cellar() {
  const z = new Zone('cellar', { amb: [.05, .055, .068], fog: ['#050607', 2, 18], power: F => (PW(F) && !F['i:kMnv']) ? 1 : 0, surface: 'stone', reverb: .6, wheel: false });
  z.plan([...Array(6).fill('AAAAAAAABBBBBBBBBB'), ...Array(2).fill('CCCCCCCCCCCCCCCCCC'), ...Array(5).fill('WWWWWWWWFFFFFFFFFF')], { A: { floor: 'dirt', wall: 'brick', ceil: 'brickD', h: 2.4 }, B: { floor: 'dirt', wall: 'brick', ceil: 'brickD', h: 2.4 }, C: { floor: 'concrete', wall: 'brick', ceil: 'brickD', h: 2.3 }, W: { floor: 'dirt', wall: 'brick', ceil: 'brickD', h: 2.4 }, F: { floor: 'dirt', wall: 'brick', ceil: 'brickD', h: 2.4 } },
    [{ x: 18, z: 6, dir: 'w' }, { x: 3, z: 6, dir: 'n', w: 2 }, { x: 10, z: 6, dir: 'n', w: 2 }, { x: 8, z: 2, dir: 'w' }, { x: 2, z: 8, dir: 'n' }, { x: 14, z: 8, dir: 'n', w: 2 }, { x: 8, z: 10, dir: 'w' }]);
  z.b.card('door', 17.97, 0, 6.5, 1, 2.1, -HP); z.solid(18.1, 6.5, .2, 1.2, { h: 3 }); z.spawn('in', 17, 6.8, HP); z.exit('out', 17.9, 6.5, L('Up to the pub', 'Nahoru do hospody'), { zone: 'pub', spawn: 'cellar' });
  for (let i = 0; i < 4; i++) { z.b.at(1.2 + i * 1.6, 0, .9, 0, b => { b.cyl('planksD', 0, .75, -.6, .6, .6, 1.2, 9, { rx: HP, bot: true }); b.box('woodD', 0, 0, 0, 1, .2, .9); }); } z.solid(3.6, .9, 6.6, 1.3, { h: 1.3 }); prop.barrel(z, 7.3, 4.9, { t: 'metal' }); prop.barrel(z, 6.6, 5.3, { t: 'metal' });
  for (const y of [8.35, 12.6]) prop.shelf(z, 5.4, y, y < 10 ? 0 : PI, { w: 3, h: 1.7, t: 'planksD' }); z.shelfItems(5.4, 8.6, 1.72, 0, 12); prop.crate(z, .7, 12.3); prop.crate(z, 1.5, 12.4); z.pick('fl3', 'flare', .7, .62, 12.3); prop.sacks(z, 9, 12.4, 0, { n: 6 }); prop.coal(z, 16.6, 11.6, 1.3); z.pick('co2', 'coal', 15.6, .3, 11.2, 2);
  prop.sacks(z, 9.2, 4.9, HP, { n: 4, t: 'flax' }); prop.sacks(z, 17.1, 3.2, HP, { n: 6, t: 'flax' }); for (let i = 0; i < 5; i++) prop.webs(z, 9.6 + i * 1.7, .12 + (i % 2) * .1, 0, { w: 1.7, h: 2.3 }); prop.webs(z, 8.06, 4.2, HP, { w: 2.6, h: 2.3 });
  // the chairman holds the key
  z.dyn({ x: 13.4, y: 0, z: 1.1 }, b => figure(b, .1), () => { }); z.solid(13.4, 1.1, .6, .6, { h: 1.7 }); z.item('kMnv', 13.7, 1.02, 1.5, { label: L('Unwind the key from its fingers', 'Vymotat klíč z prstů'), act: (g) => { g.sfx('powerdown', 13, 3); g.fx('scare', { k: 'dark' }); g.set('cellarDark'); } }); z.doc('witness', 13.4, 1.3, 1.5, { bare: true, label: L('Examine the figure', 'Prohlédnout postavu') });
  z.witnesses.push({ x: 10.2, z: 1.2, ry: 0, leash: 40, when: F => F.pubIn && !F.phone1, wake: F => F['i:kMnv'] }, { x: 16.4, z: 1, ry: 0, leash: 40, when: F => F.pubIn && !F.phone1, wake: F => F['i:kMnv'] }, { x: 10.2, z: 12, ry: PI, leash: 40, when: F => F.pubIn && !F.phone1, wake: F => F['i:kMnv'] });
  for (const [x, y] of [[4, 3], [13, 3.4], [5, 7], [13, 7], [4, 10.6], [13, 10.6]]) prop.bulb(z, x, y, 2.4, { drop: .3, i: .85, r: 5.5 }); z.leaflet(5, 11.4, .12, 12.55); z.pick('tea4', 'tea', 6.2, 1.72, 8.45); z.pick('bl2', 'blade', 7.2, .03, 12.2);
  return z.finish();
}
const CREWS = F => F['doc:crew75'] && F['doc:crew76'] && F['doc:crew77'] && F['doc:locker41'];
export function mnv() {
  const z = new Zone('mnv', { amb: [.068, .073, .085], fog: FOG, power: PW, surface: 'lino' });
  z.plan([...Array(6).fill('SSSSSSSJJJJJJJAAAAAARRRRRR'), ...Array(2).fill('C'.repeat(26)), ...Array(6).fill('MMMMMMMMMMMMLLLLLLUUUUUUUU')], { S: { floor: 'parquet', wall: 'dado', dado: 1 }, J: { floor: 'parquet', wall: 'wpGreen', h: 3 }, A: { floor: 'planksG', wall: 'plaster' }, R: { floor: 'linoR', wall: 'dadoB', dado: 1 }, C: { floor: 'lino', wall: 'dado', dado: 1 }, M: { floor: 'parquet', wall: 'dadoR', dado: 1, h: 3.2 }, L: { floor: 'lino', wall: 'dado', dado: 1 }, U: { floor: 'tilesF', wall: 'dadoY', dado: 1 } },
    [{ x: 14, z: 14, dir: 'n', w: 2 }, { x: 14, z: 8, dir: 'n', w: 2 }, { id: 'sec', x: 3, z: 6, dir: 'n', label: L('TAJEMNICE: secretary', 'Tajemnice') }, { id: 'chair', x: 10, z: 6, dir: 'n', label: L('PŘEDSEDA: chairman', 'Předseda') }, { id: 'arch', x: 16, z: 6, dir: 'n', tex: 'metaldoor', need: 'kArchive', lockMsg: L('ARCHIV. Locked.', 'ARCHIV. Zamčeno.'), label: L('ARCHIV: archive', 'Archiv') }, { id: 'radio', x: 22, z: 6, dir: 'n', tex: 'metaldoorR', need: 'kRadio', lockMsg: L('ROZHLAS: broadcasting room. A steel door, locked. Behind it something hums a tune.', 'ROZHLAS. Ocelové dveře, zamčeno. Něco za nimi si brouká.'), label: L('ROZHLAS: broadcasting room', 'Rozhlasová ústředna') }, { id: 'meet', x: 9, z: 8, dir: 'n', label: L('ZASEDACÍ SÍŇ: meeting hall', 'Zasedací síň') }, { id: 'meet2', x: 12, z: 11, dir: 'w', label: L('ZASEDACÍ SÍŇ: meeting hall', 'Zasedací síň') }, { id: 'kitch', x: 21, z: 8, dir: 'n', label: L('KUCHYŇKA: staff kitchen', 'Kuchyňka') }, { x: 7, z: 3, dir: 'w' }, { x: 14, z: 2, dir: 'w' }]);
  z.b.leaves('doorG', 15, 0, 13.97, 2, 2.1, PI); z.solid(15, 14.1, 2.2, .2, { h: 3 }); z.spawn('in', 15, 12.8, 0);
  const sewn = F => F.safe && !F.mnvOut;
  z.exit('out', 15, 13.8, L('Go outside', 'Ven na náves'), { zone: 'village', spawn: 'mnv' }, { when: F => !sewn(F) }); z.use({ id: 'sewn', x: 15, y: 1.2, z: 13.8, hold: 3, need: 'scissors', lockMsg: L('Sewn shut. The thread does not give. You need a blade.', 'Zašité. Nit nepovolí. Chce to nůžky.'), label: L('Cut the threads', 'Přestřihat nitě'), when: sewn, act: g => { g.set('mnvOut'); g.sfx('snip', 15, 13); g.noise('mnv', 15, 13, 14); g.chapter(4); g.save(); } });
  z.dyn({ x: 15, y: 0, z: 13.85, ry: PI }, b => { b.card(yarn(2.1, 2.3, 'sewn', { thick: 2.4 }), 0, 0, 0, 2.1, 2.3, 0); b.card(yarn(2.1, 2.3, 'sewnR', { thick: 1, red: .75 }), 0, 0, .04, 2.1, 2.3, .03); }, (m, F) => { m.visible = !!sewn(F); });
  z.trigger('t-in', 15, 12, 6, 4, g => { g.set('mnvIn'); g.save(); });
  // lobby + corridor
  prop.portrait(z, 13, 8, 0); z.b.card(sign('★ PLNÍME ZÁVĚRY XV. SJEZDU', { w: 256, h: 32, bg: '#9c2a22', fg: '#efe5c8', border: null }), 17.96, 1.7, 11, 3, .4, -HP); prop.bench(z, 17.6, 11, HP); prop.tube(z, 15, 11, 0); for (const x of [3, 10, 17, 23]) prop.tube(z, x, 7, 0, 2.8, { i: .85 }); z.b.box('metalG', 12.4, 0, 9.4, .4, .1, .4); z.b.cyl('spruce', 12.4, .1, 9.4, .1, .3, .9, 6);
  prop.poster(z, 6.2, 7.97, PI, 'KDO MLČÍ,\nSOUHLASÍ', { w: 1.2, h: .7, bg: '#a9a287' }); prop.poster(z, 19.4, 6.02, 0, 'ÚŘEDNÍ HODINY\nPO–ST 8–15', { w: .9, h: .5 }); prop.wardrobe(z, .4, 7, HP); prop.cabinet(z, 25.6, 7, -HP); prop.sdesk;
  // secretary
  prop.desk(z, 3.4, 2.2, 0); prop.chair(z, 3.4, 1.4, 0); z.b.box('metalD', 3.4, .79, 2.2, .4, .14, .34); prop.phone(z, 4, 2.2, .79); prop.shelf(z, 1.2, .2, 0, { t: 'files', w: 2 }); prop.cabinet(z, 6.4, .9, -HP); prop.window(z, 0, 2.6, HP, { curtain: 'clothW' }); prop.tube(z, 3.5, 3, 0); z.doc('memo', 2.8, .8, 2.2); z.item('kArchive', 3.9, .8, 2.45); z.doc('rule', 5.6, 1.36, .8, {}); z.pick('tea5', 'tea', 6.4, 1.36, .5); prop.wardrobe(z, .4, 5, HP);
  z.b.box('woodL', 5.2, 0, 4.6, 1.1, .75, .55); z.b.box('metalD', 5.2, .75, 4.6, .45, .3, .2); z.solid(5.2, 4.6, 1.1, .55, { h: .8 }); z.item('scissors', 5.55, .77, 4.45); z.look('sewing', 5, 1, 4.6, 'A sewing machine. On an official\'s desk, a half-finished child\'s mitten, red, one of a pair. She must have started it again every year.', 'Šicí stroj. Na úředním stole rozdělaná dětská palčáková rukavice, červená, jedna z páru. Musela ji začínat každý rok znovu.');
  // chairman
  prop.desk(z, 10.5, 1.8, 0, { w: 2 }); prop.chair(z, 10.5, 1, 0); prop.portrait(z, 10.5, 0, 0); prop.phone(z, 11.2, 1.8, .79); z.b.card('carpet', 10.5, .012, 5.2, 1.8, 2.6, 0, { rx: -HP }); prop.shelf(z, 8.1, .25, 0, { w: 1.4 }); prop.tube(z, 10.5, 3, 0, 3); z.b.box('metalR', 7.25, 0, 5.4, .04, .02, .02);
  z.b.box({ side: 'metalD', front: paint('safef', 64, 64, (x, w, h, R) => { x.fillStyle = '#2c3231'; x.fillRect(0, 0, w, h); x.strokeStyle = '#59625e'; x.lineWidth = 3; x.strokeRect(5, 5, 54, 54); x.fillStyle = '#a59a72'; x.beginPath(); x.arc(32, 30, 9, 0, 7); x.fill(); x.fillStyle = '#1b1f1e'; x.beginPath(); x.arc(32, 30, 5, 0, 7); x.fill(); x.fillStyle = '#a59a72'; x.fillRect(46, 26, 4, 14); }) }, 13.4, 0, 4.6, .8, 1.1, .7, { ry: -HP }); z.solid(13.55, 4.6, .8, .9, { h: 1.1 });
  z.use({ id: 'safe', x: 13, y: .8, z: 4.6, label: L('Safe: turn the dial', 'Trezor: nastavit číslice'), when: F => !F.safe, puzzle: { kind: 'digits', n: 4, title: L('SAFE. Day and month, four digits.', 'TREZOR. Den a měsíc, čtyři číslice.') }, act: (g, w, a) => { if (a !== '0201') { g.sfx('locked', 13, 4.6); return g.tip(w, 'It does not open.', 'Neotevřel se.'); } g.set('safe'); g.item('kSchool'); g.doc('statement', w); g.sfx('safe', 13, 4.6); g.say('safe'); g.save(); } });
  z.doc('statement', 13.4, 1.12, 4.6, { when: F => F.safe }); z.pick('fl4', 'flare', 9.8, .8, 1.8);
  // archive
  for (const x of [15.2, 17, 18.8]) prop.shelf(z, x, 3.2, HP, { w: 2.6, t: 'files', h: 2.1, d: .5 }); z.b.card('files', 15.46, 0, 3.2, 2.6, 2.1, HP); z.b.card('files', 17.26, 0, 3.2, 2.6, 2.1, HP); z.doc('register', 17, .8, .55); prop.table(z, 17, .5, 0, { w: 1.4, d: .6 }); prop.bulb(z, 17.9, 2.6, 2.8, { i: .7 }); for (const [x, w] of [[14.95, 1.8], [18.5, 2.8]]) prop.webs(z, x, 5.9, PI, { w, h: 2.6 }); z.leaflet(6, 19.6, .03, .7); z.pick('bl3', 'blade', 16.6, .78, .5);
  // meeting hall
  for (let r = 0; r < 3; r++) for (const x of [2.6, 6.8]) prop.bench(z, x, 10.4 + r * 1.15, 0, { w: 3 }); prop.table(z, 4.8, 8.75, 0, { w: 3.4, d: .8, cloth: 'cloth' }); prop.portrait(z, 4, 8, 0); prop.portrait(z, 5.6, 8, 0); z.b.card(sign('JEDNOMYSLNĚ', { w: 256, h: 40, bg: '#9c2a22', fg: '#efe5c8', border: null }), 4.8, 2.4, 8.05, 4, .6, 0); z.doc('minutes', 4.6, .79, 8.8); prop.tube(z, 4, 11, 0, 3.2); prop.tube(z, 9, 11, 0, 3.2); for (const x of [2, 6]) prop.window(z, x, 13.97, PI, { curtain: 'cloth' }); prop.wardrobe(z, 11.6, 13.2, -HP);
  z.look('hands', 5.6, 1, 8.7, 'A wooden box for ballots. It is full. Every paper is folded, and every paper is blank.', 'Dřevěná volební schránka. Plná. Každý lístek je přeložený a každý je prázdný.'); z.b.box('wood', 5.6, .77, 8.7, .3, .3, .25);
  // staff kitchen: the warm room
  z.stove('mnv', 25.4, 10.4, -HP); z.clock(23, 8, 0); prop.kitchen(z, 21, 13.65, PI, { w: 1.8 }); prop.table(z, 23, 11.6, 0, { cloth: 'check', w: 1.2 }); prop.chair(z, 23, 12.3, PI); prop.tube(z, 22, 11, 0); z.pick('co3', 'coal', 25.3, .02, 11.4, 1); z.pick('tea6', 'tea', 22.8, .79, 11.6); prop.window(z, 26, 12.4, -HP, { curtain: 'check' }); prop.crate(z, 18.6, 13.4);
  // broadcasting room, the end of everything
  z.b.box('metalG', 24, 0, .45, 2.8, 1.9, .6); z.solid(24, .45, 2.8, .7, { h: 1.9 }); for (let i = 0; i < 4; i++) z.b.card(paint('dial', 32, 32, x => { x.fillStyle = '#1d211d'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#d9cfa8'; x.beginPath(); x.arc(16, 20, 12, 3.14, 6.28); x.fill(); x.strokeStyle = '#8a1f1a'; x.beginPath(); x.moveTo(16, 20); x.lineTo(9, 11); x.stroke(); }), 23 + i * .6, 1.35, .765, .36, .36, 0, { lit: -.8 });
  for (let i = 0; i < 6; i++) z.dyn({ x: 23 + i * .4, y: 1.9, z: .5 }, b => { b.cyl('win', 0, 0, 0, .06, .05, .2, 7); b.box('glow', 0, .04, 0, .03, .1, .03, { tint: [1, .5, .15], lit: 2, noao: true }); }, (m, F) => { m.visible = !!F.ampWarm || !!F.ampOn; });
  prop.desk(z, 22.6, 3.3, 0, { w: 2 }); prop.chair(z, 22.6, 2.5, 0); z.b.limb('metal', [22.6, .79, 3.4], [22.6, 1.15, 3.35], .015, .015, 5); z.b.cyl('metalD', 22.6, 1.13, 3.35, .045, .045, .12, 7); prop.phone(z, 21.9, 3.3, .79); prop.tube(z, 23, 3.4, 0); prop.window(z, 26, 3.6, -HP); prop.portrait(z, 21.2, 0, 0);
  z.use({ id: 'amp', x: 24, y: 1.2, z: .9, hold: 1.2, label: L('Start the amplifier', 'Zapnout zesilovač'), when: F => F.linexOff && !F.ampWarm, act: g => { g.set('ampWarm'); g.say('amp'); g.sfx('powerup', 24, 1); g.fx('timer', { s: 40, t: L('AMPLIFIER WARMING UP', 'ZESILOVAČ SE NAHŘÍVÁ') }); } });
  z.timer = { from: 'ampWarm', to: 'ampOn', s: 40, act: g => { g.say('major'); g.sfx('ring', 22, 3); if (CREWS(g.f)) { g.set('crewsKnown'); g.say('crews'); } } };
  z.use({ id: 'mic', x: 22.6, y: 1.15, z: 3.4, label: L('Speak into the microphone', 'Mluvit do mikrofonu'), when: F => F.ampOn && !F.ending, puzzle: { kind: 'name' }, act: (g, w, a) => { if (a !== 'Anežka Vránová|3. 3. 1959|17') { g.sfx('scream', 22, 3); g.say('wrong'); g.fx('scare', { k: 'wrong' }); return; } g.set('ending', 'name'); g.fx('ending', { k: 'name' }); } });
  // the third answer: only for those who read what became of the crews before them, and what lies in locker 41
  z.dyn({ x: 22.2, y: .79, z: 3.55 }, b => { b.box('metalD', 0, 0, 0, .09, .2, .05); b.cyl('metal', .03, .2, 0, .006, .006, .22, 5); b.box('glow', -.02, .16, .026, .015, .015, .006, { tint: [1, .15, .1], lit: 2, noao: true }); }, (m, F) => { m.visible = !!F.ampOn && !!CREWS(F); });
  z.use({ id: 'radioMic', x: 22.2, y: .92, z: 3.55, hold: 3, label: L('Put the radio to the microphone (hold)', 'Přiložit vysílačku k mikrofonu (držet)'), when: F => F.ampOn && CREWS(F) && !F.ending, act: g => { g.set('ending', 'voice'); g.fx('ending', { k: 'voice' }); } });
  z.doc('offer', 23.2, .8, 3.3, { when: F => F.ampOn }); z.use({ id: 'sign', x: 23.45, y: .85, z: 3.4, hold: 4, label: L('Sign the form (hold)', 'Podepsat formulář (držet)'), when: F => F.ampOn && F['doc:offer'] && !F.ending, act: g => { g.set('ending', 'sign'); g.fx('ending', { k: 'sign' }); } });
  for (const [x, y] of [[15, 12.6], [13, 9], [17, 9], [9, 7], [5, 7], [20, 7], [11, 7]]) z.witnesses.push({ x, z: y, ry: 0, leash: 60, when: F => F.linexOff && !F.ending, wake: F => F.linexOff });
  z.kiki = { when: F => F.safe && !F.seal && !F.marshOut, spin: [22, 38], lvl: 0, first: 14 }; z.nests = [{ x: 14.7, z: 5 }, { x: 1.4, z: 9.2 }]; z.steps([[2, 7], [9, 7], [16, 7], [24, 7], [15, 11], [9, 12.9], [10.5, 4], [4, 4]]);
  return z.finish();
}
