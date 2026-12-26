import './style.css';
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { Crt } from './core/crt.js';
import { initGfx, setRes, makeSnow, U, three, dynMat } from './core/gfx.js';
import { Audio } from './core/audio.js';
import { Mic } from './core/mic.js';
import { Voice, VOICE, RANGE } from './net/voice.js';
import { actionOf, keyName } from './game/keys.js';
import { UI, PLACES, T, tr, opt, saveOpt, QUALITY } from './game/ui.js';
import { drawTitle } from './game/title.js';
import { finish, closing, recordsMenu } from './game/record.js';
import { Session, getInviteUrl, getInitialRoomCode, PROTO } from './net/session.js';
import { Game, KS } from './game/game.js';
import { KikiModel, WitnessModel, Avatar, Rig, SAFE } from './game/monsters.js';
import { Passage } from './game/passage.js';
import { Finale } from './game/finale.js';
import { NIGHT } from './world/kit.js';
import { road, village, marsh } from './world/outdoor.js';
import { fire, trafo, pub, cellar, mnv } from './world/indoor1.js';
import { school, house, mill, offices, dryers } from './world/indoor2.js';
import { TALK, ITEMS, LEAFLETS as LEAF, SPEECH } from './story/text.js';
import { clamp, lerp, damp, angDiff, dist2 } from './core/util.js';

const Q = new URLSearchParams(location.search), DEV = Q.has('dev'), $ = s => document.querySelector(s);
const audio = new Audio(), mic = new Mic(), net = new Session(), voice = new Voice(mic, audio); let tv, ui, G, zones = {}, scene, camera, renderer;
const me = { id: 1, x: 0, z: 0, yaw: 0, pitch: 0, zone: null, torch: 1, charge: 100, crouch: 0, hidden: 0, down: 0, crank: 0, mv: 0, warm: 100, stam: 1, loading: 0, name: '' };
const S = { state: 'load', modal: false, paused: false, t: 0, shake: 0, hold: 0, holdKey: null, busy: 0, bob: 0, eye: 1.62, vx: 0, vz: 0, step: 0, threat: 0, timer: null, box: 0, ice: 0, frozenT: 0, grab: 0, glimpse: null, flares: [], doorT: 0, flick: 1, heart: 0, lampT: 0, idle: 0, talk: [], talkT: 0, crankT: 0 };
const keys = new Set(); let lock = false, pad = null, padPrev = [], usingPad = false;
const DOORLESS = new THREE.Vector3();

// ============================================================ boot
async function boot() {
  ui = new UI($('#ui'), { modal: onModal, click: () => audio.play('torch', { vol: .25 }), opt: applyOpt, micTest });
  const lc = ui.load.querySelector('canvas'); lc.width = 960; lc.height = 300; drawTitle(lc);
  ui.loading(tr('Laying the power line', 'Natahuji vedení'), .05); await tick();
  try { await initGfx($('#game'), { webgl: Q.has('webgl') || opt.api === 'webgl' }); } catch (e) { console.error(e); ui.loading(tr('This browser offers neither WebGPU nor WebGL2, so the game cannot start.', 'Prohlížeč neumí WebGPU ani WebGL2, hru nejde spustit.'), 0); window.manaGameReady && window.manaGameReady(); return; }
  ({ scene, camera, renderer } = three); ui.apiAt = opt.api; setRes(opt.res); applyOpt(); renderer.onDeviceLost = () => { ui.loading(tr('The graphics card stopped responding. Reload the page: your last punch-in is saved.', 'Grafická karta přestala odpovídat. Obnov stránku, poslední píchnutí je uložené.'), 0); ui.load.classList.remove('off'); };
  const mk = { road, fire, village, trafo, pub, cellar, mnv, school, house, mill, offices, dryers, marsh }; let i = 0; const n = Object.keys(mk).length;
  for (const [k, f] of Object.entries(mk)) { ui.loading(tr('Building Hluchov', 'Stavím Hluchov'), .1 + .4 * i++ / n); await tick(); zones[k] = f(); scene.add(zones[k].group); }
  for (const Z of Object.values(zones)) for (const D of Z.doors) { D.solid.locked = false; }
  ui.loading(tr('Threading the wheel', 'Navlékám kolovrat'), .55); await tick(); buildView(); applyGfx();
  await audio.init(p => ui.loading(tr('Threading the wheel', 'Navlékám kolovrat'), .55 + .42 * p));
  ui.where = Object.fromEntries(Object.entries(zones).flatMap(([k, Z]) => Z.uses.filter(q => q.id.startsWith('doc-')).map(q => [q.id.slice(4), PLACE[k] || PLACES[k][2]]))); for (const [k, z] of [['seal', 'house'], ['locker41', 'dryers']]) ui.where[k] ||= PLACES[z][2];
  G = new Game(net, zones, view); wireNet(); addEventListener('resize', () => setRes(opt.res));
  ui.loading(tr('Lighting the stove', 'Zatápím'), .98); showBackdrop(); for (let k = 0; k < 3; k++) { frame(.016); await tick(); } await warmCast();
  ui.loaded(); renderer.setAnimationLoop(loop); setInterval(bgTick, 100); setInterval(() => net.host && S.state === 'play' && G.keep(), 20000); addEventListener('pagehide', () => net.host && S.state === 'play' && G.keep()); window.manaGameReady && window.manaGameReady(); mainMenu(); const code = getInitialRoomCode(); if (code) crewAsk(() => joinMenu(code, true));
  if (DEV) Object.assign(window, { G, me, tube: tv, S, zones, audio, U, three, net, ui, mic, voice, opt, ESC, keys, Game, KS, V, frame, aim: findTarget, dev: devTools() });
}
// draw everybody once under the ground of the loading screen, so the first time she steps out of the fog the picture does not stop
async function warmCast() {
  const av = new Avatar(1); scene.add(av.root); const all = [V.kiki, wits[0], wits[1], wits[2], wits[3], V.crew[0], V.boxm, V.nook.wardrobe, V.nook.locker, ...V.pass.rigs, av], next = () => Promise.race([new Promise(requestAnimationFrame), new Promise(r => setTimeout(r, 100))]), cull = []; await next(); frame(0);
  for (const m of all) { m.root.visible = true; m.root.position.set(camera.position.x, -8, camera.position.z); m.root.traverse(o => { if (o.isMesh) { cull.push([o, o.frustumCulled]); o.frustumCulled = false; } }); }
  await next(); three.pipeline.render(); await next(); for (const [o, c] of cull) o.frustumCulled = c; for (const m of all) m.root.visible = false; for (const q of V.pass.rigs) q.root.position.set(0, 60, 0); scene.remove(av.root);
}
const PLACE = { road: ['ROAD', 'SILNICE'], village: ['SQUARE', 'NÁVES'], marsh: ['POND', 'RYBNÍK'], dryers: ['UNDER LINEX', 'POD LINEXEM'] }; // where a paper was found
const tick = () => new Promise(r => setTimeout(r, 0));
function applyOpt(k) { audio.vol.master = .9 * opt.master; mic.sens = opt.micSens; audio.vol.music = opt.music; audio.vol.sfx = opt.sfx; audio.vol.voice = opt.vvol; audio.vol.talk = opt.vcv; voice.vol = opt.vcv; voice.open = opt.vc === 1; audio.dub(opt.voice === 'auto' ? opt.lang : opt.voice === 'off' ? '' : opt.voice); audio.setVol(); U.bright.value = opt.bright; U.snapOn.value = opt.snap; U.grain.value = opt.grain ? .06 : 0; U.dither.value = opt.grain; if (three.renderer) { if (!tv) { tv = new Crt(three.renderer.domElement); tv.changed = () => document.body.classList.remove('crt', 'mono'); } document.body.classList.toggle('mono', tv.set(opt.crt) && opt.crt === 2); document.body.classList.toggle('crt', tv.on); ui.crt.className = opt.crt ? 'on' : ''; three.renderer.domElement.classList.toggle('soft', opt.screen > 0); setRes(opt.res); applyGfx(); } if (!opt.fps) ui.fps.textContent = ''; if (k === 'lang' && G) { ui._g = null; } document.documentElement.lang = opt.lang; }

// what costs frames, in one place. Lights that are switched off here are not compiled into the shaders at all
function applyGfx() {
  if (!V.torch) return; const L = V.torch, on = opt.shadow > 0; if (on && L.shadow.mapSize.x !== opt.shadow) { L.shadow.mapSize.set(opt.shadow, opt.shadow); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } } if (L.castShadow !== on) L.castShadow = on;
  V.pt[1].visible = !!opt.glow; V.mate.visible = net.role !== 'solo'; perf.skip = 3;
}
// frame rate: display, and the automatic quality that steps down when a machine keeps missing 40 frames a second
const perf = { n: 0, t: 0, skip: 4, slow: 0, zone: null };
function watch(ms) {
  if (document.hidden || ms > 400) { perf.n = perf.t = 0; perf.skip = Math.max(perf.skip, 1.5); return; } if (me.zone !== perf.zone || me.loading) { perf.zone = me.zone; perf.skip = Math.max(perf.skip, 2); }
  perf.n++; perf.t += ms; if (perf.t < 1000) return; const avg = perf.t / perf.n, warm = perf.skip <= 0; perf.skip -= perf.t / 1000; perf.n = perf.t = 0; if (opt.fps) ui.text(ui.fps, Math.round(1000 / avg) + ' fps');
  if (opt.q !== 'auto' || !warm || S.state !== 'play') { perf.slow = 0; return; } perf.slow = avg > (opt.cap === 30 ? 40 : 25) ? perf.slow + 1 : 0;
  if (perf.slow >= 4 && opt.auto > 0) { perf.slow = 0; opt.auto--; Object.assign(opt, QUALITY[opt.auto][1]); saveOpt(); applyOpt('auto'); }
}

// ============================================================ things that live in every scene
const V = {}; const avatars = new Map(), wits = [];
function buildView() {
  V.torch = new THREE.SpotLight(0xffe2b0, 0, 32, .5, .55, 1.25); V.torch.castShadow = true; V.torch.shadow.mapSize.set(512, 512); V.torch.shadow.camera.near = .2; V.torch.shadow.camera.far = 24; V.torch.shadow.bias = -.004; V.torch.shadow.normalBias = .03; scene.add(V.torch, V.torch.target);
  V.mate = new THREE.SpotLight(0xffdca6, 0, 22, .46, .6, 1.35); scene.add(V.mate, V.mate.target);
  V.pt = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff8030, 0, 9, 1.6); scene.add(l); return l; });
  V.snow = makeSnow(2600); scene.add(V.snow);
  V.kiki = new KikiModel(); V.kiki.root.visible = false; scene.add(V.kiki.root); V.kikiPos = { x: 0, z: 0, yaw: 0, zone: null };
  for (let i = 0; i < 26; i++) { const w = new WitnessModel(false, i); w.root.visible = false; scene.add(w.root); w.pos = null; wits.push(w); } V.crew = []; for (let i = 0; i < 6; i++) { const w = new WitnessModel(true); w.root.visible = false; scene.add(w.root); V.crew.push(w); }
  // hands
  V.hand = new Rig({ all: { at: [.27, -.27, -.5], fn: b => { b.limb('metalD', [0, 0, .12], [0, .0, -.15], .032, .036, 8); b.limb('metal', [0, 0, -.15], [0, 0, -.21], .036, .056, 8, { open: true }); b.at(0, 0, -.19, Math.PI, q => q.box('glow', 0, -.03, 0, .06, .06, .01)); const gl = { tint: [1.5, 1.35, 1.2] }; b.limb('clothK', [.035, -.05, .075], [.03, -.035, -.045], .046, .04, 7, gl); for (let i = 0; i < 4; i++) { const zz = -.045 + i * .031; b.limb('clothK', [.046, -.012, zz], [.012, .044, zz], .019, .018, 6, gl); b.limb('clothK', [.012, .044, zz], [-.036, .022, zz], .018, .015, 6, gl); } b.limb('clothK', [-.03, -.045, .05], [-.042, .012, -.03], .02, .016, 6, gl); b.limb('clothG', [.045, -.06, .07], [.07, -.075, .11], .058, .06, 8, { tint: [.6, .6, .6] }); b.limb('clothG', [0, -.03, .07], [.07, -.2, .36], .05, .075, 7); } }, crank: { in: 'all', at: [-.034, .004, -.105], fn: b => { b.limb('metalD', [.006, 0, 0], [-.012, 0, 0], .015, .013, 9); b.limb('metal', [-.012, 0, 0], [-.02, 0, 0], .008, .008, 7); b.box('metal', -.019, -.006, 0, .005, .06, .011, { tint: [.8, .8, .8] }); b.limb('woodD', [-.02, .047, 0], [-.05, .047, 0], .0085, .0105, 8, { tint: [1.3, 1.1, 1] }); b.limb('metal', [-.05, .047, 0], [-.053, .047, 0], .005, .004, 6); } } });
  V.hand.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } }); camera.add(V.hand.root);
  V.boxm = new Rig({ all: { fn: b => { b.box('woodL', 0, 0, 0, .2, .1, .15); b.box('metalY', .11, .04, 0, .04, .02, .02); b.box('metalY', .13, .04, 0, .015, .07, .015); } } }); V.boxm.root.visible = false; scene.add(V.boxm.root); V.pass = new Passage(scene);
  V.nook = { wardrobe: nook(.5, 2, .27, 'wood', 'woodD', [-1, 1]), locker: nook(.2, 1.83, .22, 'metalB', 'metalB', [0]) }; for (const n of Object.values(V.nook)) { n.root.visible = false; scene.add(n.root); }
}
// the inside of a wardrobe or a locker, built around whoever hides there: boards, coats on the rail, and a louvred door to look out through
function nook(W, H, D, t, f, doors) {
  const dk = [.5, .47, .44], sl = [.8, .76, .7];
  return new Rig({ all: { fn: b => {
    const o = { tint: dk }; b.quad(t, [-W, 0, -D], [W, 0, -D], [W, H, -D], [-W, H, -D], [0, 0, W, H / 2], o); b.quad(t, [-W, 0, D], [-W, 0, -D], [-W, H, -D], [-W, H, D], [0, 0, D, H / 2], o); b.quad(t, [W, 0, -D], [W, 0, D], [W, H, D], [W, H, -D], [0, 0, D, H / 2], o); b.quad(t, [-W, .04, D], [W, .04, D], [W, .04, -D], [-W, .04, -D], [0, 0, W, D], o); b.quad(t, [-W, H, -D], [W, H, -D], [W, H, D], [-W, H, D], [0, 0, W, D], o);
    const n = doors.length, w = 2 * W / n, y0 = 1.16, y1 = Math.min(1.78, H - .1); for (const s of doors) { const x = s * w / 2, i = w - .1; b.box(f, x, 0, D - .02, w, y0, .02, { tint: dk }); b.box(f, x, y1, D - .02, w, H - y1, .02, { tint: dk }); for (const k of [-1, 1]) b.box(f, x + k * (w / 2 - .025), y0, D - .02, .05, y1 - y0, .02, { tint: dk }); for (let y = y0 + .012; y < y1 - .02; y += .062) b.box(f, x, y, D - .02, i, .008, .04, { tint: sl, rx: .62 }); }
    if (n > 1) { b.limb('metal', [-W, 1.88, -.1], [W, 1.88, -.1], .012, .012, 6); for (const [x, c, z] of [[-.42, 'clothG', -.13], [-.33, 'clothK', -.12], [.43, 'clothK', -.13]]) { b.loft(c, [[.75, .045, .15, x, z], [1.2, .04, .14, x, z], [1.6, .04, .15, x, z], [1.76, .03, .08, x, z], [1.8, .01, .02, x, z]], 8, { tint: [.6, .6, .6], uv: [0, 0, 2, 2] }); b.limb('metal', [x, 1.79, z], [x, 1.89, -.1], .005, .005, 4); } } else b.box(f, 0, 1.62, -D + .06, 2 * W, .02, .12, { tint: dk });
  } } });
}
const lit = [0, 0, 0];
// a room with a time clock and a burning stove: here one saves, and here the old quiet music plays
function saveRoom() { const Z = zones[me.zone]; if (!Z || !Z.clocks || Z.outdoor) return false; const at = (x, z) => Z.at(Math.floor(x), Math.floor(z)), r = at(me.x, me.z); return !!r && Z.clocks.some(c => at(...c) === r) && Z.stoves.some(s => s.lit(G.f) && at(s.lx, s.lz) === r); }

// ============================================================ view events from the host
const view = {
  flags(k) { if (!G) return; ui.setGoal(G.running ? G.goal() : null, G.f); },
  gone(id) { const a = avatars.get(id); if (a) { if (a.gh) scene.remove(a.gh); scene.remove(a.root); avatars.delete(id); } },
  event(m) {
    switch (m.t) {
      case 'f': G.f[m.k] = m.v; view.flags(m.k); break;
      case 'full': G.f = m.f; G.diff = m.diff; G.running = m.run; for (const p of m.ps) { const q = G.player(p.id); q.name = p.name; q.down = p.down; } if (m.run && S.state !== 'play') startPlay(); me.down = 0; ui.card.className = ''; view.flags(); break;
      case 'goto': goTo(m); break;
      case 'sfx': if (!m.zone || m.zone === me.zone) audio.play(m.n, m.x === undefined ? { vol: .9 } : { x: m.x, z: m.z, vol: m.vol ?? 1, ref: m.n === 'scream' ? 5 : 2.4 }); break;
      case 'item': ui.toastMsg([`Taken: ${T2(m.id, 0)}`, `Získáno: ${T2(m.id, 1)}`]); if (G.players.size > 1 && !S.toldShare) { S.toldShare = 1; ui.tipMsg(['The satchel is shared: all of you have it now.', 'Brašna je společná: teď to máte všichni.']); } break;
      case 'doc': release(); audio.play('paper'); ui.doc(m.id); break;
      case 'note': ui.toastMsg([`Your partner found a paper (${keyName('journal')})`, `Parťák našel dokument (${keyName('journal')})`]); break;
      case 'leaf': ui.toastMsg([`Leaflet ${G.f.leaflets}/12 (${keyName('journal')})`, `Leták ${G.f.leaflets}/12 (${keyName('journal')})`]); ui.toastMsg(LEAF[m.n]); break;
      case 'say': S.talk.push(...TALK[m.id].map(l => [...l])); break;
      case 'toast': ui.toastMsg(m.m); break; case 'tip': ui.tipMsg(m.m); break;
      case 'chapter': setTimeout(() => { ui.chapter(m.n); audio.play('stingLow', { vol: .55 }); }, 900); break;
      case 'saved': if (m.manual) ui.toastMsg(['Shift recorded', 'Směna zapsána']); break;
      case 'down': { const p = m.id === me.id ? me : G.player(m.id); p.down = m.s; if (p === me) { getOut(); S.hold = 0; audio.play('whimper', { vol: .5 }); } else ui.toastMsg([`${p.name} has been taken. Cut them free!`, `${p.name} je v nitích. Vyprosti ho!`]); break; }
      case 'up': { const p = m.id === me.id ? me : G.player(m.id); p.down = 0; if (p === me) { me.warm = Math.max(me.warm, 45); S.shake = .4; } break; }
      case 'over': S.dead = 4.6; audio.play('sting', { vol: .9 }); ui.card.innerHTML = `<small>${tr('Nobody saw you go.', 'Nikdo vás neviděl odejít.')}</small><h2>${tr('END OF SHIFT', 'KONEC SMĚNY')}</h2>`; ui.card.className = 'over on'; break;
      case 'fx': fx(m.n, m.a); break;
      case 'names': for (const p of m.ps) G.player(p.id).name = p.name; if (S.lobby) S.lobby(); break;
    }
  },
};

const T2 = (id, i) => ITEMS[id][0][i];
function fx(n, a) {
  const mine = a.id === me.id;
  if (n === 'grab') { if (mine) { S.grab = a.by === 'k' ? 1.5 : .5; S.shake = 1.2; U.flash.value = .5; audio.play('sting', { vol: .9 }); ui.close(); S.hold = 0; getOut(); } }
  if (n === 'cutfree') { if (mine) { S.shake = 1; me.warm = Math.max(12, me.warm - 18); audio.play('cut', { vol: 1, delay: .5 }); ui.toastMsg(['You cut yourself free, but the blade is gone. She is stunned: run!', 'Prořízl ses ven, ale páráček je pryč. Je omráčená, utíkej!']); } }
  if (n === 'flare') { if (a.zone === me.zone) S.flares.push({ x: a.x - Math.sin(a.yaw) * .5, y: 1.4, z: a.z - Math.cos(a.yaw) * .5, vx: -Math.sin(a.yaw) * 15, vz: -Math.cos(a.yaw) * 15, vy: 1.4 + Math.sin(a.pitch) * 9, t: 4 }); if (mine) S.shake = .3; }
  if (n === 'hit') ui.toastMsg(['She recoils from the light.', 'Uhnula před světlem.']);
  if (n === 'tea') { me.warm = Math.min(100, me.warm + 45); audio.play('stove', { vol: .15 }); ui.toastMsg(['The tea is still hot. Better.', 'Čaj je ještě horký. Lepší.']); }
  if (n === 'lure') { S.lure = { ...a }; S.box = 60; }
  if (n === 'ping') { if (a.zone === me.zone) { S.ping = { ...a, t: 5 }; audio.play('ping', { vol: .5 }); } }
  if (n === 'glimpse') { if (a.zone === me.zone) { S.glimpse = { ...a, t: a.t }; audio.play('stingLow', { vol: .6 }); } }
  if (n === 'scare') { S.shake = .6; audio.play(a.k === 'dark' ? 'stingLow' : 'sting', { vol: .7 }); S.flick = 0; }
  if (n === 'timer') S.timer = { t: a.s, m: a.t };
  if (n === 'ending') ending(a.k, a.st || (net.host ? G.st : null));
}
function goTo(m) {
  const no = S.goNo = (S.goNo || 0) + 1, mine = () => S.goNo === no;   const go = () => { const Z = zones[m.zone], s = m.spawn ? Z.spawns[m.spawn] : m; const off = m.spawn ? (me.id - 1) * .55 : 0; if (me.zone) zones[me.zone].leave(); S.fresh = null; me.zone = m.zone; me.x = s.x + Math.cos(s.yaw || 0) * off; me.z = s.z - Math.sin(s.yaw || 0) * off; const p = { x: me.x, z: me.z }; Z.collide(p, .3, G.f); me.x = p.x; me.z = p.z; me.yaw = s.yaw || 0; me.pitch = 0; me.hidden = 0; me.loading = 0; Z.group.visible = true; S.vx = S.vz = 0; S.doorT = 0; if (S.lure && S.lure.zone !== me.zone) S.lure = null; S.flares = []; S.glimpse = null; S.safeIn = .8; ui.showGoal(9); for (const id of [...audio.loops.keys()]) if (id.startsWith('z:')) audio.loop(id, '', null); syncSelf(); updateDyn(1); };
  const a = me.zone, b = m.zone, kind = !m.spawn ? null : a === 'mill' && b === 'offices' ? 'up' : (a === 'offices' && b === 'mill') || (a === 'pub' && b === 'cellar') ? 'down' : a === 'cellar' && b === 'pub' ? 'up' : a === 'mill' && b === 'dryers' ? 'lift-' : a === 'dryers' && b === 'mill' ? 'lift+' : a === 'dryers' && b === 'marsh' ? 'crawl' : a === 'marsh' && b === 'village' ? 'climb' : (a === 'road' && b === 'village') || (a === 'village' && b === 'road') ? 'walk' : null; if (V.pass.on) endPass();
  if (kind) { me.loading = 1; me.crouch = 0; S.vx = S.vz = 0; S.threat = 0; if (kind === 'up' || kind === 'down') audio.play('stone', { vol: .5 }); for (const id of [...audio.loops.keys()]) if (id.startsWith('z:') || ['wind', 'room', 'dread', 'whisp'].includes(id)) audio.loop(id, '', null); audio.hold(.12); V.pass.begin(kind, () => { endPass(); go(); U.fade.value = 1; }); U.fade.value = Math.max(U.fade.value, .99); return; }
  if (m.quick) { me.warm = 100; me.charge = 100; go(); U.fade.value = 1; return; }
  if (m.spawn) { me.loading = 1; S.doorT = 1.05; audio.play(m.snd === 'snow' ? 'snow0' : m.snd === 'metal' ? 'bigdoor' : 'door', { vol: .8 }); const at = m.zone === 'village' ? me.zone : m.zone; ui.doorAnim(m.snd, LEAVES[at], DOUBLE.includes(at)); setTimeout(() => mine() && go(), 1150); setTimeout(() => mine() && audio.play('doorshut', { vol: .5 }), 1600); }
  else { me.warm = Math.max(me.warm, 80); me.charge = 100; me.down = 0; S.dead = 0; ui.card.className = ''; go(); U.fade.value = 1; }
}
// which door stands in front of you while the next place is put together
const LEAVES = { fire: 'metaldoorR', trafo: 'metaldoor', pub: 'doorR', cellar: 'door', mnv: 'doorG', school: 'doorG', house: 'door', mill: 'metaldoorR' }, DOUBLE = ['mnv', 'mill'];
function endPass() { V.pass.stop(); audio.loop('pass', '', null); audio.hold(1); document.body.classList.remove('stage'); }
// stairs and the lift: the world is put away, one thing stands in the black and the camera moves by itself
function passView(dt, rdt) {
  const Z = zones[me.zone], c = camera; document.body.classList.add('stage'); /* only a key let go and then held on purpose cuts it short, a second tap does not */ if (V.pass.t < .3) S.passK = keys.has('use') ? -1 : 0; if (!keys.has('use')) S.passK = 0; else if (S.passK >= 0 && (S.passK += rdt) > .8) V.pass.skip = true;
  const e = V.pass.tick(dt, (n, vol, rate, verb = .5) => audio.play(n, { vol, rate, verb, vary: .04 }), o => audio.loop('pass', 'hum', o)); if (!V.pass.on) return;
  Z.group.visible = false; S.fresh = null; three.sky.visible = V.snow.visible = V.hand.root.visible = V.boxm.root.visible = V.kiki.root.visible = false; for (const n of Object.values(V.nook)) n.root.visible = false; for (const m of [...wits, ...V.crew, ...avatars.values()]) { m.root.visible = false; if (m.gh) m.gh.visible = false; } for (const l of V.pt) l.intensity = 0; V.mate.intensity = 0;
  scene.background.set('#000'); U.fogC.value.set('#000'); U.fogN.value = 2.4; U.fogF.value = 9.5; U.mist.value = 0; U.beam.value.z = 0; U.threat.value = 0; U.cold.value = 0; U.flash.value = 0; U.snow.value = 0;
  c.position.set(e.x, e.y, e.z); c.rotation.set(e.pitch, e.yaw, e.roll); c.fov = e.fov; c.far = 20; c.updateProjectionMatrix(); const s = e.yaw ? -1 : 1; V.torch.position.set(e.x + .5 * s, e.y + .55, e.z + .35 * s); V.torch.target.position.set(e.x - .1 * s, e.y - 1.1 + e.pitch * 2, e.z - 4 * s); V.torch.intensity = 34 * e.lamp; U.fade.value = damp(U.fade.value, e.fade, e.fade ? 14 : 6, rdt);
  if (audio.ready && audio.ctx.state === 'running') audio.listen(me.x, S.eye, me.z, me.yaw); talk(rdt);
}
const syncSelf = () => { const p = G.players.get(me.id); if (p && p !== me) Object.assign(p, me); };

// endings that were reached once can be watched again from the menu
const ENDS = () => { try { return JSON.parse(localStorage.getItem('kikimora.ends')) || {}; } catch { return {}; } };
function endsMenu() {
  const E = ENDS(), L = [['name', 'The name', 'Jméno'], ['leaves', 'The name and twelve leaflets', 'Jméno a dvanáct letáků'], ['sign', 'The signature', 'Podpis'], ['voice', 'The voice', 'Hlas']];
  ui.menuShow(`<h2>${tr('Endings', 'Konce')}</h2>${L.map(([k, en, cs]) => E[k] ? `<button data-e="${k}">${tr(en, cs)}</button>` : '<button disabled>? ? ?</button>').join('')}<button data-e="b">${tr('Back', 'Zpět')}</button><p>${tr('Space skips a picture, Esc leads back here.', 'Mezerník přeskočí obraz, Esc vrátí do nabídky.')}</p>`, m => { m.onclick = e => { const k = e.target.dataset && e.target.dataset.e; if (!k) return; k === 'b' ? moreMenu() : replay(k); }; }, () => moreMenu());
}
function replay(k) { audio.resume(); ui.menuHide(); S.replay = 1; ui.abort = false; applyGfx(); G.f = { leaflets: k === 'leaves' ? 12 : 0, crewsKnown: 1, power: 1 }; me.zone = k === 'sign' ? null : 'village'; ending(k === 'leaves' ? 'name' : k); }
async function ending(k, st) {
  const run = S.replay || !st ? null : finish(st, G.f, G.diff, k);
  S.state = 'ending'; release(); ui.close(); ui.hud.style.display = 'none'; S.talk = []; S.timer = null; audio.song(null); G.running = net.host && !S.replay ? G.running : false; if (net.host && !S.replay) Game.wipe(); { const e = ENDS(); e[k] = 1; if (k === 'name' && G.f.leaflets >= 12) e.leaves = 1; try { localStorage.setItem('kikimora.ends', JSON.stringify(e)); } catch { } }
  const rest = ms => ui.abort ? 0 : new Promise(r => { const t = setTimeout(done, ms); function done() { clearTimeout(t); ui._skip = null; r(); } ui._skip = done; }), hold = S.replay ? rest : wait;
  if (S.replay && k === 'voice') film('speaker'); if (S.replay && k === 'name') { audio.play('bell', { vol: .8 }); audio.song('end', 1, 3); } else if (k === 'voice') { // the foreman says it himself
    const say = l => Math.max(audio.spoken(l[0], 'speaker'), T(l).length * .075 + 1); audio.play('knock1', { vol: .5 }); await hold(700); S.finale = -99; for (const [i, l] of SPEECH.entries()) { if (ui.abort) break; const s = say(l); if (i === SPEECH.length - 1) S.finale = 8.3 - s; ui.subtitle('KOLÁŘ', T(l), s + .3); await hold(s * 1000 + 550); } audio.play('knock', { vol: .7 }); await hold(2300); audio.play('bell', { vol: .8 }); await hold(1800); audio.song('end', 1, 3);
  } else if (k === 'name') { ui.subtitle(tr('LOUDSPEAKERS', 'AMPLIÓNY'), tr('Anežka Vránová. The third of March 1959. House number seventeen.', 'Anežka Vránová. Třetího března 1959. Číslo popisné sedmnáct.'), 8); if (!audio.spoken('NAME', 'speaker')) audio.broadcast('Anežka Vránová. Narozená třetího března. Číslo sedmnáct.'); S.finale = 0; await wait(8600); audio.play('bell', { vol: .8 }); audio.play('bell', { vol: .8, delay: 3 }); await wait(1800); audio.song('end', 1, 3); } else { audio.play('paper'); await wait(1800); audio.play('doorshut'); await wait(1200); audio.song('menu', .8, 3); }
  const read = s => audio.spoken(s[0], 'wire') * 1000, l = ui.endingText(k, G.f.leaflets || 0);
  // every line has its picture; the number is how long the picture stays at least, the last one how long it goes on without words
  const PLAY = { name: [['square', 8e3], ['speaker', 6e3], ['speaker', 8e3], ['turn', 11e3, 1500], ['wheel', 6e3, 5500], ['plough', 13e3, 1200], ['leaflets', 11e3, 1800], ['november', 12e3, 1500]], voice: [['speaker', 8e3], ['turn', 10e3, 1500], ['back', 9e3], ['window', 9e3], ['vans', 8e3], ['empty', 11e3]] }[k];
  if (PLAY) { for (const [i, s] of l.entries()) { const [shot, least, more] = PLAY[i]; if (!V.fin || !V.fin.on || V.fin.shot !== shot) film(shot); if (shot === 'wheel') await rest(1800); await ui.slides([s], least, read, 1); if (more) await rest(more); if (shot === 'leaflets') { film('prints_'); await rest(11500); } if (shot === 'november') { audio.play('knock', { vol: .9 }); await rest(3200); audio.play('door', { vol: .9 }); await rest(2600); } } if (k === 'voice') { audio.play('knock', { vol: .55, rate: .9 }); await rest(3000); } endFilm(); U.fade.value = 1; } else { U.fade.value = 1; await ui.slides(l, 7600, read); }
  if (k === 'sign') { audio.play('ring'); await rest(2500); if (!ui.abort) audio.play('wheel', { vol: .7 }); await rest(3500); }
  await ui.slides([{ html: ui.title(), ms: 7000 }, ['For everyone who was asked, and said no one was there.', 'Pro všechny, kterých se ptali a kteří řekli, že tam nikdo není.'], k === 'voice' ? ['It took him ten years and one minute.', 'Trvalo mu to deset let a jednu minutu.'] : [k === 'name' ? (G.f.leaflets >= 12 ? 'You found all twelve leaflets.' : `Leaflets found: ${G.f.leaflets || 0} of 12.`) : 'There is another way to answer.', k === 'name' ? (G.f.leaflets >= 12 ? 'Našli jste všech dvanáct letáků.' : `Nalezené letáky: ${G.f.leaflets || 0} z 12.`) : 'Dá se odpovědět i jinak.'], ...(k === 'name' && !G.f.crewsKnown ? [['Three crews came here before you. Nobody has told him what became of them.', 'Před vámi tu byly tři čety. Nikdo mu neřekl, co s nimi bylo.']] : []), ...(audio.pack ? [audio.dl === 'cs' ? ['The Czech voices belong to living people.', 'Česky mluví živí lidé.'] : ['Voices made by a computer: VoxCPM2', 'Hlasy vytvořil počítač: VoxCPM2']] : []), ...(run ? [{ html: closing(run), ms: 40000 }] : [])], 6000, read); toMenu();
}
const wait = ms => new Promise(r => setTimeout(r, ms));

// ============================================================ net glue
function wireNet() {
  net.onmsg = (from, m) => {
    if (net.host) { if (m.t === 'hello') { if (m.v !== PROTO) return net.send({ t: 'bad' }, from); const p = G.player(from); p.name = 'Montér: ' + (clean(String(m.name || '').replace(/^\s*Mont[ée]r:?\s*/i, '')) || from); if (!m.again) G.join(from); net.send({ t: 'names', ps: names() }); view.event({ t: 'names', ps: names() }); if (S.state === 'play' && !m.again) ui.toastMsg([`${p.name} has joined the crew`, `${p.name} se přidal k četě`]); } else if (m.t === 'use') G.use(from, m.k, m.a); else if (m.t === 'act') G.action(from, m.m); }
    else if (m.t === 'bad') { net.close(); toMenu(tr('The host is running a different version of the game. Reload the page.', 'Hostitel má jinou verzi hry. Obnovte stránku.')); } else view.event(m);
  };
  net.onbin = (from, b) => { if (b[0] === VOICE) { if (net.host) { if (!G.players.has(from)) return; b[1] = from; for (const id of G.players.keys()) if (id !== from && id !== me.id && within(from, id)) net.binTo(b, id); } if (opt.vc && b[1] !== me.id) voice.hear(b); return; } if (net.host) { if (b[0] === 2 && G.players.has(from)) { const p = G.players.get(from), d = p.down; G.readP(new DataView(b.buffer, b.byteOffset, b.byteLength), 1, p); p.id = from; p.down = d; } } else if (b[0] === 1) G.readSnapshot(b, me.id); };
  net.onleave = id => { voice.drop(id); const p = G.players.get(id); G.players.delete(id); view.gone(id); if (p) ui.toastMsg([`${p.name} has gone`, `${p.name} je pryč`]); net.send({ t: 'names', ps: names() }); if (S.lobby) S.lobby(); if (G.running) G.checkOver(); };
  net.onclose = why => toMenu(why === 'host_left' || why === 'socket' ? tr('The line went dead: the host has left.', 'Spojení se přerušilo: hostitel odešel.') : tr('Connection lost.', 'Spojení ztraceno.') + ' ' + why);
}
// who can hear whom: in the lobby everybody, on the shift those in the same place and near
function within(a, b) { const p = G.players.get(a), q = G.players.get(b); return !!p && !!q && (S.state !== 'play' || (p.zone === q.zone && dist2(p.x, p.z, q.x, q.z) < RANGE + 2)); }
voice.send = b => { voice.id = b[1] = me.id; if (net.role === 'solo') return; if (net.host) { for (const id of G.players.keys()) if (id !== me.id && within(me.id, id)) net.binTo(b, id); } else if ([...G.players.keys()].some(id => id !== me.id && within(me.id, id))) net.bin(b); };
voice.where = id => { if (S.state !== 'play') return { near: 1 }; const p = G.players.get(id); if (!p || p.zone !== me.zone || !me.zone) return null; const a = avatars.get(id), x = a && a.pos ? a.pos.x : p.x, z = a && a.pos ? a.pos.z : p.z, d = dist2(x, z, me.x, me.z); if (d > RANGE) return null; return { x, y: 1.55, z, d, wall: d > 1.2 && !zones[me.zone].los(me.x, me.z, x, z, G.f, 1.5) }; };
function voiceTick() { const co = net.role !== 'solo' && !!net.room && opt.vc > 0 && !!opt.vcAsked && !!audio.ctx; voice.set(co); voice.held = keys.has('talk'); if (net.role !== 'solo') voice.tick(); else if (voice.peers.size) voice.clear(); if (S.lobby) { const l = document.querySelectorAll('#menu li'); [...G.players.keys()].forEach((id, i) => l[i] && l[i].classList.toggle('talk', id === me.id ? voice.talking : voice.speaks(id))); } }
const names = () => [...G.players.values()].map(p => ({ id: p.id, name: p.name }));
const act = m => net.host ? G.action(me.id, m) : net.send({ t: 'act', m });
const use = (k, a) => net.host ? G.use(me.id, k, a) : net.send({ t: 'use', k, a });
const clean = s => String(s || '').replace(/[<>&"\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16), rank = s => 'Montér: ' + (clean(String(s || '').replace(/^\s*Mont[ée]r:?\s*/i, '')) || me.id); const myName = () => rank(opt.name || me.id);
function enlist() { me.id = net.id; G.players.clear(); for (const id of [...avatars.keys()]) view.gone(id); if (net.host) { me.name = myName(); G.players.set(me.id, me); } else { me.name = myName(); G.players.set(me.id, me); } }

// ============================================================ menus
function showBackdrop() { const Z = zones.village; for (const z of Object.values(zones)) z.leave(); S.fresh = null; Z.group.visible = true; me.zone = null; S.state = 'menu'; S.cam = 0; }
function toMenu(msg) { if (net.host) G.keep(); endFilm(); S.replay = 0; ui.abort = false; audio.hush(); net.close(); G.running = false; G.f = {}; G.players.clear(); for (const id of [...avatars.keys()]) view.gone(id); for (const id of [...audio.loops.keys()]) audio.loop(id, '', null); me.down = 0; me.hidden = 0; mic.tried = 0; mic.stop(); me.torch = 1; S.timer = null; S.talk = []; S.dead = 0; S.lure = null; S.finale = undefined; U.red.value = 0; ui.close(); endPass(); ui.card.className = ''; ui.card.innerHTML = ''; ui.goal.className = ''; ui._g = ''; ui.log = []; ui.lost.innerHTML = ''; release(); S.lobby = null; S.paused = false; showBackdrop(); mainMenu(msg); }
// what is read and what is heard are two choices: Czech voices under English subtitles, or the other way round
const LANGS = { en: 'English', cs: 'Čeština' }, voiceNow = () => opt.voice === 'auto' ? opt.lang : opt.voice;
function setLang(what) { if (what === 'text') { opt.lang = opt.lang === 'cs' ? 'en' : 'cs'; ui.cb.opt('lang'); } else { opt.voice = { en: 'cs', cs: 'off', off: 'en' }[voiceNow()]; ui.cb.opt('voice'); } saveOpt(); langMenu(); ui.menu.querySelector(`[data-a="${what}"]`).focus(); }
const page = (title, rows, act, back) => ui.menuShow(`<h2>${title}</h2>${rows.map(([k, t]) => `<button data-a="${k}">${t}</button>`).join('')}<button data-a="b">${tr('Back', 'Zpět')}</button>`, m => { m.onclick = e => { const b = e.target.closest('[data-a]'), a = b && b.dataset.a; if (a) a === 'b' ? back() : act[a](); }; }, back);
function langMenu() { page('Jazyk / Language', [['text', `Texty / Text: <b>${LANGS[opt.lang]}</b>`], ['dub', `Dabing / Voices: <b>${LANGS[voiceNow()] || tr('Off', 'Vypnutý')}</b>`]], { text: () => setLang('text'), dub: () => setLang('dub') }, () => mainMenu()); }
function moreMenu() { page(tr('More', 'Další'), [['recs', tr('My times', 'Moje časy')], ...(Object.keys(ENDS()).length ? [['ends', tr('Endings', 'Konce')]] : []), ['ctl', tr('Controls', 'Ovládání')], ['who', tr('Credits', 'Poděkování')]], { recs: () => recordsMenu(ui, moreMenu), ends: () => endsMenu(), ctl: () => ui.controls(moreMenu), who: () => ui.credits(moreMenu) }, () => mainMenu()); }
function mainMenu(msg) {
  S.lobby = null; ui.hud.style.display = 'none'; const sv = Game.saved();
  ui.menuShow(ui.title() + (msg ? `<p class="err">${msg}</p>` : '') + `${sv ? `<button data-a="cont">${tr('Continue', 'Pokračovat')}</button>` : ''}<button data-a="new">${tr('New shift, alone', 'Nová směna, sám')}</button><button data-a="host">${tr('New shift, with others', 'Nová směna, v partě')}</button>${sv ? `<button data-a="hostc">${tr('Continue with others', 'Pokračovat v partě')}</button>` : ''}<button data-a="join">${tr('Join by code', 'Přidat se kódem')}</button><button data-a="opt">${tr('Settings', 'Nastavení')}</button><button data-a="lang">Jazyk / Language</button><button data-a="more">${tr('More', 'Další')}</button><p>${tr('Headphones. A dark room. Better in two.', 'Sluchátka. Tma. Lepší ve dvou.')}</p>`, m => { m.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; audio.resume(); const ask = f => () => micAsk(f); ({ cont: ask(() => solo(sv)), new: ask(() => diffMenu(d => solo(null, d))), host: () => crewAsk(() => diffMenu(d => hostMenu(null, d))), hostc: () => crewAsk(() => hostMenu(sv)), join: () => crewAsk(() => joinMenu('')), opt: () => ui.options(() => mainMenu()), lang: () => langMenu(), more: () => moreMenu() })[a](); }; });
}
function diffMenu(go) { ui.menuShow(`<h2>${tr('How cold is it?', 'Jak velká je zima?')}</h2><button data-d="0">${tr('Thaw: for the story', 'Obleva: kvůli příběhu')}</button><button data-d="1">${tr('Frost: as intended', 'Mráz: jak to má být')}</button><button data-d="2">${tr('Calamity: for the brave', 'Kalamita: pro odvážné')}</button><button data-d="b">${tr('Back', 'Zpět')}</button>`, m => { m.onclick = e => { const d = e.target.dataset && e.target.dataset.d; if (d === undefined) return; d === 'b' ? mainMenu() : go(+d); }; }, () => mainMenu()); }
// asked once, before the first shift, so that no browser window jumps out in the middle of hiding
async function micAsk(go) {
  if (!opt.mic || opt.micAsked || !mic.can || await mic.granted() !== 'prompt') return go();
  const done = on => { opt.micAsked = 1; opt.mic = on ? 1 : 0; saveOpt(); go(); };
  ui.menuShow(`<h2>${tr('She listens', 'Ona poslouchá')}</h2><p>${tr('While you hide, the game can listen to your microphone. If you make a sound, she hears it.', 'Když se schováváš, může hra poslouchat tvůj mikrofon. Když se ozveš, uslyší tě.')}</p><p>${tr('Nothing is recorded and nothing leaves this computer. You can turn it off in Settings, Sound.', 'Nic se nenahrává a nic neopustí tenhle počítač. Vypnout to jde v Nastavení, Zvuk.')}</p><button data-a="y">${tr('Use the microphone', 'Použít mikrofon')}</button><button data-a="n">${tr('Play without it', 'Hrát bez něj')}</button>`, m => { m.onclick = async e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'n') done(0); if (a === 'y') { audio.resume(); const ok = await mic.start(audio.ctx); mic.stop(); done(ok); } }; }, () => mainMenu());
}
// before a crew meets: here the voice does leave the computer, so it is asked for by itself
const ownAddress = () => location.origin + location.pathname + (getInitialRoomCode() ? '?room=' + getInitialRoomCode() : '');
function copyText(t) { const a = document.createElement('textarea'), was = document.activeElement; let ok = false; const put = e => { e.clipboardData.setData('text/plain', t); e.preventDefault(); e.stopImmediatePropagation(); ok = true; }; a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length); addEventListener('copy', put, true); try { ok = document.execCommand('copy') && ok; } catch { ok = false; } removeEventListener('copy', put, true); a.remove(); was && was.focus && was.focus({ preventScroll: true }); return ok; }
// the code and the link of the crew, each with a button. Both can also be selected by hand, and are selected when the browser refuses to copy
const inviteRow = () => { const u = getInviteUrl(net.code); return `<div class="inv"><button data-cp="code">${tr('Copy the code', 'Zkopírovat kód')}</button>${u ? `<button data-cp="url">${tr('Copy the invite link', 'Zkopírovat odkaz')}</button><p class="adr">${u.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` : ''}</div>`; };
async function inviteCopy(e) {
  const b = e.target, k = b.dataset && b.dataset.cp; if (!k) return; const t = k === 'url' ? getInviteUrl(net.code) : net.code; let ok = copyText(t); if (!ok) try { await navigator.clipboard.writeText(t); ok = true; } catch { }
  const old = b.dataset.old ||= b.textContent; b.textContent = ok ? tr('Copied. Send it to the others.', 'Zkopírováno. Pošli to ostatním.') : tr('Selected. Now press Ctrl+C.', 'Označeno. Teď stiskni Ctrl+C.').replace('Ctrl+C', /Mac/.test(navigator.platform) ? 'Cmd+C' : 'Ctrl+C'); clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = old; }, ok ? 2500 : 8000);
  const q = !ok && document.querySelector(k === 'url' ? '#menu .inv .adr' : '#menu .code'); if (q) getSelection().selectAllChildren(q);
}
// four letters, or a whole invite link pasted instead of them
const roomCode = v => { v = String(v).trim(); const m = /[?#&]room=([a-z]{4})(?![a-z])/i.exec(v); return (m ? m[1] : v.replace(/[^a-z]/gi, '')).toUpperCase(); };
const winWhy = () => tr('This page does not let games use the microphone. It works when the game has a window of its own: copy the address and open it in a new tab.', 'Tahle stránka hrám mikrofon nepovoluje. Funguje, když má hra vlastní okno: zkopíruj adresu a otevři ji v novém panelu.');
const winBox = () => `<p class="adr">${ownAddress()}</p><button data-a="adr">${tr('Copy the address', 'Zkopírovat adresu')}</button>`;
const winCopy = e => { if (e.target.dataset && e.target.dataset.a === 'adr') { e.stopPropagation(); e.target.textContent = copyText(ownAddress()) ? tr('Copied. Open it in a new tab.', 'Zkopírováno. Otevři ji v novém panelu.') : tr('Select the address above and copy it.', 'Označ adresu nahoře a zkopíruj ji.'); } };
async function crewAsk(go) {
  if (opt.vc && mic.blocked && !S.winTold) return ui.menuShow(`<h2>${tr('Talk to the crew', 'Mluvit s partou')}</h2><p>${winWhy()}</p><p>${tr('Everybody who wants to talk does the same, then you meet by the code. Saved games stay here, the new window starts without them.', 'Totéž udělá každý, kdo chce mluvit, a pak se sejdete přes kód. Uložená hra zůstává tady, nové okno začíná bez ní.')}</p>${winBox()}<button data-a="n">${tr('Play here without voice', 'Hrát tady bez hlasu')}</button>`, m => { m.onclick = e => { winCopy(e); if (e.target.dataset && e.target.dataset.a === 'n') { S.winTold = 1; go(); } }; }, () => mainMenu());
  if (!opt.vc || opt.vcAsked || !mic.can) return go(); const done = on => { opt.vcAsked = 1; opt.vc = on ? 1 : 0; if (!opt.micAsked) { opt.micAsked = 1; opt.mic = on ? 1 : 0; } saveOpt(); applyOpt('vc'); go(); };
  ui.menuShow(`<h2>${tr('Talk to the crew', 'Mluvit s partou')}</h2><p>${tr('The others hear you through your microphone: louder when you stand close, muffled through a wall, not at all from another building.', 'Ostatní tě uslyší přes mikrofon: nahlas, když stojíš blízko, tlumeně přes zeď a vůbec z jiné budovy.')}</p><p>${tr('While you hide, she hears you too.', 'Když se schováváš, slyší tě i ona.')}</p><p>${tr('Your voice goes only to the players in your crew and is not recorded. You can turn it off, or talk with a key, in Settings, Sound.', 'Hlas jde jen k hráčům v tvé partě a nenahrává se. V Nastavení, Zvuk ho můžeš vypnout nebo mluvit s klávesou.')}</p><button data-a="y">${tr('Use the microphone', 'Použít mikrofon')}</button><button data-a="n">${tr('Play without it', 'Hrát bez něj')}</button>`, m => { m.onclick = async e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'n') done(0); if (a === 'y') { audio.resume(); const ok = await mic.start(audio.ctx, 'ask'); mic.stop('ask'); done(ok); } }; }, () => mainMenu());
}
// the meter in the settings
function micTest(bar, note) {
  if (mic.blocked) { bar.closest('label').remove(); note.outerHTML = `<div class="micst"><p>${winWhy()}</p>${winBox()}</div>`; document.querySelector('.micst').onclick = winCopy; return; }
  const [u, s] = bar.children; mic.start(audio.ctx, 'test').then(() => { const go = () => { if (!bar.isConnected) { if (!document.querySelector('#menu .lvl')) mic.stop('test'); return; } if (mic.st === 'on') { mic.tick(.03); u.style.width = mic.v * 100 + '%'; s.style.left = mic.t * 100 + '%'; bar.classList.toggle('loud', mic.loud > 0); } note.textContent = mic.st === 'on' ? tr('Above the line she hears you. Headphones help.', 'Nad čárkou tě slyší. Se sluchátky to funguje líp.') : mic.st === 'denied' ? tr('The browser was not allowed to use the microphone.', 'Prohlížeč nemá mikrofon povolený.') : mic.st === 'none' ? tr('No microphone is available here.', 'Tady žádný mikrofon není.') : ''; setTimeout(go, 33); }; go(); });
}
// what the others call you. The word in front is not up for discussion
const nameRow = () => `<label class="nm"><span>Montér:</span><input type="text" maxlength="16" autocomplete="off" spellcheck="false" data-name placeholder="${me.id || 1}" value="${clean(S.nm ?? opt.name)}" aria-label="${tr('your name', 'tvoje jméno')}"></label>`;
function nameWire(m) { const i = m.querySelector('[data-name]'); if (!i) return; if (S.nm !== undefined) setTimeout(() => { if (i.isConnected) { i.focus(); i.setSelectionRange(99, 99); } }, 0); i.oninput = () => S.nm = i.value; i.onblur = () => { if (i.isConnected) S.nm = undefined; }; i.onchange = () => { opt.name = clean(i.value); saveOpt(); if (!net.room) return; me.name = myName(); if (net.host) { net.send({ t: 'names', ps: names() }); view.event({ t: 'names', ps: names() }); } else net.send({ t: 'hello', v: PROTO, name: myName(), again: 1 }); }; i.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); i.blur(); } }; }
function solo(save, d) { net.close(); enlist(); startPlay(); G.begin(save, d); }
async function hostMenu(save, d) {
  ui.menuShow(`<h2>${tr('Calling the exchange', 'Volám ústřednu')}</h2>`); try { await net.open('host'); } catch (e) { return mainMenu(tr('The room server did not answer. Try again, or play alone.', 'Server místností neodpověděl. Zkus to znovu, nebo hraj sám.')); } enlist();
  const draw = S.lobby = () => { ui.menuShow(`<h2>${tr('The crew', 'Četa')}</h2><p>${tr('Tell the others this code:', 'Ostatním řekni tenhle kód:')}</p><div class="code">${net.code}</div>${inviteRow()}${nameRow()}<ul></ul><button data-a="go">${save ? tr('Continue the shift', 'Pokračovat ve směně') : tr('Drive out', 'Vyjet')}</button><button data-a="b">${tr('Cancel', 'Zrušit')}</button><p>${tr('Up to four. They can also join later.', 'Až čtyři. Přidat se dá i později.')}</p>`, m => { m.querySelector('ul').append(...names().map(p => { const l = document.createElement('li'); l.textContent = p.name; return l; })); nameWire(m); m.onclick = async e => { const a = e.target.dataset && e.target.dataset.a; inviteCopy(e); if (a === 'b') toMenu(); if (a === 'go') { S.lobby = null; startPlay(); G.begin(save, d); net.send({ t: 'full', f: G.f, diff: G.diff, run: true, ps: names() }); } }; }); }; draw();
}
function joinMenu(code, auto) {
  ui.menuShow(`<h2>${tr('Join a crew', 'Přidat se k četě')}</h2><p>${tr('Four letters from your partner:', 'Čtyři písmena od parťáka:')}</p><input type="text" maxlength="200" autocomplete="off" spellcheck="false" aria-label="code">${nameRow()}<p></p><button data-a="go">${tr('Join', 'Přidat se')}</button><button data-a="b">${tr('Back', 'Zpět')}</button><p class="err"></p>`, m => {
    const i = m.querySelector('input'), err = m.querySelector('.err'); nameWire(m); i.value = code || ''; i.focus(); i.oninput = () => { const c = roomCode(i.value).slice(0, 4); if (c !== i.value) i.value = c; }; const go = async () => { const c = roomCode(i.value); if (c.length !== 4) { err.textContent = tr('The code has four letters.', 'Kód má čtyři písmena.'); return; } err.textContent = tr('Connecting. This can take ten seconds.', 'Spojuji. Může to trvat deset sekund.'); audio.resume(); try { net.close(); await net.open('guest', c); } catch (e) { err.textContent = ({ not_found: tr('No crew has that code.', 'Takový kód žádná četa nemá.'), full: tr('That crew is full.', 'Ta četa je plná.') })[e] || tr('Could not connect. Check the code and try again.', 'Nepodařilo se spojit. Zkontroluj kód a zkus to znovu.'); return; } enlist(); net.send({ t: 'hello', v: PROTO, name: myName() }); S.state = 'lobby'; if (!G.running) { S.lobby = () => ui.menuShow(`<h2>${tr('The crew', 'Četa')} ${net.code}</h2>${nameRow()}<ul></ul><p>${tr('Waiting for the host to drive out.', 'Čeká se, až hostitel vyjede.')}</p><button data-a="b">${tr('Leave', 'Odejít')}</button>`, q => { q.querySelector('ul').append(...[...G.players.values()].map(p => { const l = document.createElement('li'); l.textContent = p.name; return l; })); nameWire(q); q.onclick = e => { if (e.target.dataset && e.target.dataset.a === 'b') toMenu(); }; }); S.lobby(); } };
    i.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter') go(); }; m.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'go') go(); if (a === 'b') { net.close(); mainMenu(); } };
  }, () => { net.close(); mainMenu(); });
}
function startPlay() { S.state = 'play'; applyGfx(); S.lobby = null; S.paused = false; ui.menuHide(); ui.hud.style.display = 'block'; ui.card.className = ''; Object.assign(me, { warm: 100, charge: 100, torch: 1, down: 0, hidden: 0, stam: 1 }); S.talk = []; S.talkT = 0; S.finale = undefined; endPass(); for (const Z of Object.values(zones)) Z.leave(); S.fresh = null; if (me.zone) zones[me.zone].group.visible = true; grabPointer(); }
function pause() {
  if (S.state !== 'play' || S.paused) return; S.paused = true; S.lostLock = 0; release(); const again = () => { S.paused = false; S.lostLock = 0; ui.menuHide(); grabPointer(); }, menu = () => { ui.menuShow(`<h2>${tr('Pause', 'Pauza')}</h2>${net.role !== 'solo' ? `<p>${tr('The shift goes on for the others. Code:', 'Pro ostatní směna běží dál. Kód:')}</p><div class="code sm">${net.code}</div>` : ''}<button data-a="r">${tr('Back to work', 'Zpět do práce')}</button><button data-a="j">${tr('Order, papers, map', 'Úkol, papíry, mapa')}</button><button data-a="c">${tr('Controls', 'Ovládání')}</button><button data-a="o">${tr('Settings', 'Nastavení')}</button><button data-a="q">${tr('Leave for the menu', 'Odejít do menu')}</button>${net.role !== 'solo' ? inviteRow() : ''}`, m => m.onclick = e => { inviteCopy(e); const a = e.target.dataset && e.target.dataset.a; if (a) ({ r: again, j: () => { ui.menuHide(); ui.journal(G, me, 'goal', menu); }, c: () => ui.controls(menu), o: () => ui.options(menu), q: () => toMenu() })[a](); }); }; S.unpause = again; menu();
}

// ============================================================ input
// Esc belongs to the browser: while the key is held, or just after, it takes the mouse back again. So a game resumed with Esc waits for the key to come up,
// and a lock lost in the moment after that is the browser's doing, not a wish to pause
const ESC = { down: false, at: -1e9 };
function grabPointer() { if (ESC.down) return; const c = renderer.domElement; try { const p = c.requestPointerLock && c.requestPointerLock(); p && p.catch && p.catch(() => { }); } catch { } }
function getOut() { if (me.hidden && S.hid) { me.x = S.hid.ox; me.z = S.hid.oz; } me.hidden = 0; }
function release() { try { document.exitPointerLock && document.exitPointerLock(); } catch { } keys.clear(); }
function onModal(on) { S.modal = on; if (on) release(); else if (S.state === 'play' && !S.paused) grabPointer(); S.busy = .25; }
const playing = () => S.state === 'play' && !S.modal && !S.paused;
document.addEventListener('pointerlockchange', () => { const was = lock; lock = !!document.pointerLockElement; if (lock && !playing()) return release(); /* a window opened meanwhile: give the mouse back */ if (was && !lock && playing() && !S.grab && document.hasFocus() && !usingPad && performance.now() - ESC.at > 1500) S.lostLock = .25; });
addEventListener('mousedown', e => { audio.resume(); if (playing() && !lock) grabPointer(); });
addEventListener('mousemove', e => { if (!playing() || me.loading) return; usingPad = false; const k = .0022 * opt.sens; me.yaw -= clamp(e.movementX, -200, 200) * k; me.pitch = clamp(me.pitch - clamp(e.movementY, -200, 200) * k * (opt.invert ? -1 : 1), -1.45, 1.45); nookLook(); });
// inside a wardrobe the head turns only so far
function nookLook() { if (!me.hidden || !S.hid) return; const c = S.hid.ry + Math.PI, l = S.hid.kind === 'locker' ? .5 : .85; me.yaw = c + clamp(angDiff(c, me.yaw), -l, l); me.pitch = clamp(me.pitch, -.45, .35); }
addEventListener('keydown', e => {
  audio.resume(); if (ui.capture) { e.preventDefault(); if (!e.repeat && !/^F\d+$/.test(e.code) && e.code) ui.capture(e.code); return; }
  if (S.state === 'ending') { if (e.code === 'Escape' && S.replay) ui.abort = true; if ((e.code === 'Space' || ui.abort) && ui._skip) ui._skip(); return; }
  if (e.code === 'Escape') { e.preventDefault(); if (e.repeat) return; ESC.down = true; ESC.at = performance.now(); if (ui.over) ui.close(); else if (S.state === 'play' && !S.paused) pause(); else if (ui.back) ui.back(); else if (S.state === 'play') S.unpause(); return; } // always one step back
  if (e.target.tagName === 'INPUT') return; const a = e.ctrlKey && e.code !== 'ControlLeft' || e.metaKey ? null : actionOf(e.code); if (a === 'talk') keys.add(a);
  if ((a === 'journal' || a === 'map') && S.state === 'play') { const o = ui.over, tab = a === 'map' ? 'map' : 'goal'; if (S.paused && !o) return; e.preventDefault(); if (e.repeat) return; if (o) { if (o.journal && a === 'map' && o.journal !== 'map') ui.journal(G, me, 'map', o.onclose); else if (o.journal || o.any) ui.close(); } else if (!S.dead) ui.journal(G, me, tab); return; }
  if (ui.over && ui.over.step && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { e.preventDefault(); if (!e.repeat) ui.over.step(e.code === 'ArrowLeft' ? -1 : 1); return; }
  if (ui.over) { if (!e.repeat && ui.over.any && a === 'use' && S.busy <= 0) { e.preventDefault(); ui.close(); } return; }
  if (e.code === 'KeyP' && !a) { if (S.state === 'play') S.paused ? S.unpause() : pause(); return; }
  if (!playing()) return; if (a || e.code === 'Space') e.preventDefault(); if (!lock && !e.repeat) grabPointer(); usingPad = false; if (a && !e.repeat) { keys.add(a); press(a); }
});
addEventListener('keyup', e => { if (e.code === 'Escape' && ESC.down) { ESC.down = false; ESC.at = performance.now(); if (playing() && !lock) grabPointer(); } const a = actionOf(e.code); a && keys.delete(a); }); addEventListener('blur', () => { keys.clear(); ESC.down = false; });
const press = c => {
  if (me.down > 0 || me.loading || S.grab > 0) return; ui.idle = 0; if (c === 'use') S.tap = true; // a tap shorter than a frame still counts
  if (c === 'torch' && !me.hidden) { me.torch = me.torch ? 0 : 1; audio.play('torch', { vol: .5 }); } if (c === 'crouch' && !me.hidden) me.crouch = me.crouch ? 0 : 1;
  if (me.hidden) return; if (c === 'flare') { if (G.f['n:flare'] > 0) act({ a: 'flare', yaw: me.yaw, pitch: me.pitch }); else ui.tipMsg(['No flares.', 'Žádné světlice.']); } if (c === 'tea') { if (G.f['n:tea'] > 0) act({ a: 'tea' }); else ui.tipMsg(['The thermos is empty.', 'Termoska je prázdná.']); }
  if (c === 'box' && G.f['i:musicbox'] && !(S.box > 0)) act({ a: 'box' }); if (c === 'ping') { const d = 6; act({ a: 'ping', x: me.x - Math.sin(me.yaw) * d, y: 1.5 + Math.tan(me.pitch) * d, z: me.z - Math.cos(me.yaw) * d }); }
};
function readPad(dt) {
  pad = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(p => p && p.connected && p.mapping === 'standard'); if (!pad) return; const b = pad.buttons.map(x => x.pressed), hit = i => b[i] && !padPrev[i]; const dz = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84, ax = pad.axes.map(dz);
  if (b.some(Boolean) || ax.some(Boolean)) { usingPad = true; audio.resume(); }
  if (S.state === 'menu' || S.state === 'lobby' || S.paused || ui.over) { const scope = ui.over ? ui.overlay : ui.menu, l = [...scope.querySelectorAll('button')], i = l.indexOf(document.activeElement); if (hit(12) || hit(14)) l[(i - 1 + l.length) % l.length]?.focus(); if (hit(13) || hit(15)) l[(i + 1) % l.length]?.focus(); if (hit(0)) { S.busy = .3; (l[i] || l[0])?.click(); } if (hit(1)) ui.over ? ui.close() : ui.back ? ui.back() : S.paused && S.unpause(); }
  else if (S.state === 'play') { me.yaw -= ax[2] * Math.abs(ax[2]) * 2.9 * opt.sens * dt; me.pitch = clamp(me.pitch - ax[3] * Math.abs(ax[3]) * 2 * opt.sens * dt * (opt.invert ? -1 : 1), -1.45, 1.45); S.pad = { x: ax[0], y: ax[1], run: b[7] || b[10], use: b[0] && S.busy <= 0, crank: b[2] }; nookLook(); if (hit(1)) press('crouch'); if (hit(3)) press('torch'); if (hit(5)) press('flare'); if (hit(4)) press('tea'); if (hit(12)) press('box'); if (hit(11)) press('ping'); if (hit(8)) ui.journal(G, me); if (hit(9)) pause(); } padPrev = b;
}

// ============================================================ looking at things
const tmp = new THREE.Vector3(), fw = new THREE.Vector3(); let target = null;
function findTarget() {
  const Z = zones[me.zone], F = G.f; let best = null, bs = 1e9; camera.getWorldDirection(fw); const ey = S.eye; const test = (x, y, z, r, o, slack = 1, wide = 0) => { const dx = x - me.x, dy = y - ey, dz = z - me.z, d = Math.hypot(dx, dy, dz), h = Math.hypot(dx, dz); if (h > r) return; const c = (dx * fw.x + dy * fw.y + dz * fw.z) / (d || 1), lim = Math.atan2(.42 * slack, d) + .08; let a = Math.acos(clamp(c, -1, 1)); if (wide) { const side = Math.abs(angDiff(Math.atan2(fw.x, fw.z), Math.atan2(dx, dz))), up = Math.asin(clamp(fw.y, -1, 1)); a = Math.hypot(Math.max(0, side - Math.asin(Math.min(.9, wide / (h || .01)))), Math.max(0, up - Math.atan2(2.4 - ey, h), Math.atan2(.1 - ey, h) - up)); } if (a > lim && h > .55) return; const s = a / lim + d * .22 + (o.bias || 0); if (s >= bs) return; if (h > .7) { const t = 1 - .42 / h; if (!Z.los(me.x, me.z, me.x + dx * t, me.z + dz * t, F, 1.5)) return; } bs = s; best = o; };
  if (me.hidden) return { kind: 'unhide', label: tr('Step out', 'Vylézt') };
  for (const p of G.players.values()) if (p.id !== me.id && p.zone === me.zone && p.down > 0) test(p.x, .9, p.z, 2.6, { kind: 'revive', p, hold: 3, key: 'r' + p.id, label: tr('Cut them free: ', 'Vyprostit: ') + p.name, bias: -2 }, 2);
  for (const u of Z.uses) { const c = Game.check(u, F); if (c.no) continue; const big = u.to || u.door ? 1.7 : 1; let label = T(u.label); if (u.door && !u.act) label = F[u.door.flag] ? tr('Close', 'Zavřít') : label; test(u.x, u.y, u.z, u.r, { kind: 'use', u, c, key: Z.id + '/' + u.id, hold: c.tip ? 0 : u.hold, label, bias: u.door && F[u.door.flag] ? 1.2 : u.to ? .9 : u.door ? .3 : u.id[0] === 'l' && u.look ? .35 : 0 }, big, u.wide); }
  for (const h of Z.hides) { const who = inside(h); test(h.hx ?? h.x, 1.1, h.hz ?? h.z, 1.9, { kind: 'hide', h, who, key: 'h' + h.x + h.z, label: who ? tr('Occupied: ', 'Obsazeno: ') + who.name : h.kind === 'locker' ? tr('Hide in the locker', 'Schovat se do skříňky') : tr('Hide in the wardrobe', 'Schovat se do skříně'), bias: .4 }, 1.6, h.wide); }
  return best;
}
const inside = h => [...G.players.values()].find(p => p.id !== me.id && p.zone === me.zone && p.hidden && dist2(p.x, p.z, h.x, h.z) < .5);
function doUse(t) {
  if (t.kind === 'unhide') { me.hidden = 0; me.x = S.hid.ox; me.z = S.hid.oz; me.yaw = S.hid.ry + Math.PI; audio.play('doorshut', { vol: .3 }); act({ a: 'noise', r: 3 }); return; }
  if (t.kind === 'hide') { if (t.who) { audio.play('locked', { vol: .5 }); return ui.tipMsg([`${t.who.name} is already in there. Find another place.`, `Tady už je ${t.who.name}. Najdi si jiný úkryt.`]); } me.crouch = 0; S.vx = S.vz = 0; S.hidA = 0; S.hid = t.h; me.hidden = 1; me.x = t.h.x; me.z = t.h.z; me.yaw = t.h.ry + Math.PI; me.pitch = 0; me.torch = 0; audio.play('door', { vol: .35, rate: 1.3 }); return; }
  if (t.kind === 'revive') return act({ a: 'revive', id: t.p.id });
  const u = t.u; if (t.c.tip) { audio.play('locked', { vol: .7 }); return ui.tipMsg(t.c.tip); } if (u.look) { return ui.tipMsg(u.look); }
  if (u.puzzle) { ui.puzzle(u.puzzle, v => use(t.key, v)); return; } if (u.to) { if (me.loading) return; } use(t.key);
}

// ============================================================ the player
// the frost in steps: first a word, then stiff legs and fingers (S.numb), at last teeth she can hear. A lit stove takes the worst out of the whole building
function frostbite(dt) {
  const w = me.warm, n = w < 28 ? 2 : w < 55 ? 1 : 0; if (w > 70) S.chill = 0; if (!playing() || me.loading || me.down > 0) return;
  if (n > (S.chill || 0)) { S.chill = n; ui.tipMsg(n === 1 ? ['You are getting stiff with cold. You walk slower. Find a stove or drink some tea.', 'Tuhneš zimou a jdeš pomaleji. Najdi kamna, nebo si dej čaj.'] : ['You are freezing and your teeth chatter. She can hear it. Get warm, quickly!', 'Mrzneš a cvakají ti zuby. Ona to slyší. Rychle se zahřej!']); }
  if (n === 2) { S.shake = Math.max(S.shake, .22); if (!me.hidden && (S.teeth = (S.teeth || 0) - dt) <= 0) { S.teeth = 4.5; audio.play(audio.real ? 'pant' : 'breath', { vol: .28, rate: audio.real ? 1.15 : 1.5 }); act({ a: 'noise', r: 4 }); } }
}
function movePlayer(dt) {
  const Z = zones[me.zone], F = G.f; const P = usingPad && S.pad || {}, free = playing() && !me.loading && !(me.down > 0) && S.grab <= 0 && !S.dead; let ix = 0, iz = 0; if (free && !me.hidden) { ix = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) + (P.x || 0); iz = (keys.has('back') ? 1 : 0) - (keys.has('fwd') ? 1 : 0) + (P.y || 0); } const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  const wantRun = free && (keys.has('run') || P.run) && l > .2 && iz < .4, cold = S.numb = clamp((55 - me.warm) / 55, 0, 1); if (wantRun && S.stamLock <= 0) { if (me.crouch) me.crouch = 0; } const run = wantRun && me.stam > 0 && !(S.stamLock > 0); S.stamLock = Math.max(0, (S.stamLock || 0) - dt); me.stam = clamp(me.stam + (run ? -dt / (7.5 - cold * 3) : dt / (l > .1 ? 7 : 4)), 0, 1); if (run && me.stam <= 0) { S.stamLock = 2.2; audio.play(audio.real ? 'pant' : 'breath', { vol: .35, rate: audio.real ? 1 : 1.5 }); }
  me.crank = free && (keys.has('crank') || P.crank) && me.charge < 100 && !me.hidden ? 1 : 0; const sp = (run ? 4.85 : me.crouch ? 1.35 : 2.75) * (me.crank && !run ? .7 : 1) * (S.hold > 0 ? .3 : 1) * (1 - cold * .28), sy = Math.sin(me.yaw), cy = Math.cos(me.yaw), tx = (ix * cy + iz * sy) * sp, tz = (-ix * sy + iz * cy) * sp;
  S.vx = damp(S.vx, tx, 12, dt); S.vz = damp(S.vz, tz, 12, dt); if (!me.hidden && !me.loading) { const p = { x: me.x + S.vx * dt, z: me.z + S.vz * dt }; Z.collide(p, .3, F); for (const q of G.players.values()) if (q.id !== me.id && q.zone === me.zone && !(q.down > 0) && !q.hidden) { const d = dist2(p.x, p.z, q.x, q.z); if (d < .45 && d > .01) { p.x += (p.x - q.x) / d * dt; p.z += (p.z - q.z) / d * dt; } } for (const w of G.monsters().w[me.zone] || []) if (w.on) { const d = dist2(p.x, p.z, w.x, w.z); if (d < .56 && d > .01) { const o = { x: w.x + (p.x - w.x) / d * .56, z: w.z + (p.z - w.z) / d * .56 }; Z.collide(o, .3, F); p.x = o.x; p.z = o.z; } } /* the wound ones are solid */ p.x = clamp(p.x, .4, Z.size[0] - .4); p.z = clamp(p.z, .4, Z.size[1] - .4); me.x = p.x; me.z = p.z; }
  const v = Math.hypot(S.vx, S.vz); me.mv = v < .3 || me.hidden ? 0 : run ? 3 : me.crouch ? 1 : 2; S.bob += v * dt * (me.crouch ? 2.5 : run ? 1.95 : 2.35); if (v > .4) { S.step += v * dt; const L = run ? 1.75 : me.crouch ? 1.1 : 1.35; if (S.step > L) { S.step = 0; const s = surf(Z); audio.play(s, { vol: (me.crouch ? .1 : run ? .55 : .3) }); } }
  // torch: a dynamo. it dies in ninety seconds and it is loud to wake
  if (me.torch && !me.hidden) me.charge = Math.max(0, me.charge - dt * (G.diff === 0 ? .7 : 1.05)); if (me.crank) { me.charge = Math.min(100, me.charge + dt * 27 * (1 - S.numb * .45)); S.crankT -= dt; if (S.crankT <= 0) { S.crankT = .27; audio.play('crank', { vol: .5, vary: .15 }); } }
  // hidden: out of breath or freezing you are not silent, and neither are you at your desk
  if (me.hidden) { S.hidA = (S.hidA || 0) + dt; S.hidN = (S.hidN || 0) - dt; if (S.hidA > 1 && S.hidN <= 0 && playing()) { const puff = me.stam < .3, teeth = me.warm < 28; if (puff || teeth) { S.hidN = puff ? 1.1 : 2.6; audio.play(audio.real ? 'pant' : 'breath', { vol: .3, rate: audio.real ? (puff ? 1.05 : .9) : puff ? 1.5 : 1.15 }); act({ a: 'noise', r: puff ? 4 : 3 }); } } const w = [...G.players.values()].find(p => p.id < me.id && p.zone === me.zone && p.hidden && dist2(p.x, p.z, me.x, me.z) < .4); if (w) { doUse({ kind: 'unhide' }); ui.tipMsg([`${w.name} was here first.`, `${w.name} tu byl dřív.`]); } }
  if (me.hidden && opt.mic && !me.loading) { if (mic.st !== 'on' && !mic.tried) { mic.tried = 1; mic.start(audio.ctx); } const q = mic.tick(dt); S.micN = Math.max(S.micN || 0, q); S.micT = (S.micT || 0) - dt; if (S.micT <= 0) { S.micT = .25; if (S.micN > 0 && S.hidA > .8) act({ a: 'noise', r: 5 + S.micN * 11 }); S.micN = 0; } } else if (!me.hidden && (mic.who.has('hide') || mic.tried)) { mic.tried = 0; mic.stop(); }
  // cold
  const warmBy = Z.stoves.find(s => s.lit(F) && dist2(s.x, s.z, me.x, me.z) < 3.2 && !Z.blocked(s.lx, s.lz, me.x, me.z)), lan = Z.lanterns && Z.lanterns.some(q => dist2(q.x, q.z, me.x, me.z) < 3); S.safe = !!warmBy && dist2(warmBy.lx, warmBy.lz, me.x, me.z) < SAFE; if (!(me.down > 0) && !S.modalSolo) me.warm = clamp(me.warm + dt * (warmBy ? 9 : lan ? 1.5 : -(Z.cold || (Z.indoorCold || .15) * (Z.stoves.some(s => F[s.flag]) ? .4 : 1)) * (run ? .75 : 1) * [.5, .8, 1.15][G.diff]), 0, 100); if (me.warm <= 0 && !(me.down > 0) && !S.dead && playing()) { me.warm = 12; act({ a: 'froze' }); }
  frostbite(dt);
  // the pond
  if (Z.ice && Z.ice(me.x, me.z) && !me.loading) { let k = run ? .75 : -.35; for (const q of G.players.values()) if (q.id !== me.id && q.zone === me.zone && dist2(q.x, q.z, me.x, me.z) < 1.9) k = Math.max(k, .33); const o = S.ice; S.ice = clamp(S.ice + k * dt, 0, 1); if (Math.floor(S.ice * 4) > Math.floor(o * 4)) { audio.play('ice', { vol: .4 + S.ice * .5 }); S.shake = Math.max(S.shake, .15); if (o < .3) ui.tipMsg(['The ice is singing. Slow down, spread out.', 'Led zpívá. Zpomal, rozestup.']); } if (S.ice >= 1) { S.ice = 0; me.warm = Math.max(4, me.warm - 45); S.shake = 1; U.flash.value = .35; S.vx = S.vz = 0; S.stamLock = 4; audio.play('splash'); act({ a: 'noise', r: 16 }); ui.tipMsg(['You go through to the waist. The cold is like a hand.', 'Probořil ses po pás. Chlad je jako ruka.']); } } else S.ice = 0;
  // hands on things
  target = free ? findTarget() : null; const ek = keys.has('use') || P.use || S.tap; S.tap = false; if (!ek) S.eUp = true; if (target && ek && S.busy <= 0) { if (target.hold) { if (S.holdKey !== target.key) { S.hold = 0; S.holdKey = target.key; } S.hold += dt / target.hold; if (S.hold >= 1) { S.hold = 0; S.busy = .5; S.eUp = false; doUse(target); } } else if (S.eUp) { S.eUp = false; S.busy = .12; doUse(target); } } else { S.hold = Math.max(0, S.hold - dt * 3); if (!ek) S.holdKey = null; }
}
const surf = Z => { if (Z.outdoor) return Z.ice && Z.ice(me.x, me.z) ? 'stone' : 'snow'; const r = Z.at(Math.floor(me.x), Math.floor(me.z)), f = r && Z.rooms[r].floor; return f && /plank|parq|wood/.test(f) ? 'wood' : 'stone'; };

// ============================================================ frame
let last = 0, simAcc = 0, netAcc = 0, lastSim = 0; const frozen = () => net.role === 'solo' && (S.modal || S.paused);
function sim(dt) { if (net.host && G.running && S.state === 'play' && !(S.paused && net.role === 'solo')) G.st.t += Math.min(2, (performance.now() - lastSim) / 1000); /* by the clock: a slow machine does not play shorter */ simAcc += dt; let n = 0; while (simAcc >= .05 && n++ < 8) { simAcc -= .05; if (net.host && G.running && !frozen()) G.step(.05); } if (simAcc > .5) simAcc = 0; netAcc += dt; if (netAcc >= .066 && net.role !== 'solo' && G.running) { netAcc = 0; net.host ? net.bin(G.snapshot()) : G.sendMe(me); } lastSim = performance.now(); }
function bgTick() { if (G && net.role !== 'solo' && performance.now() - lastSim > 220) sim(Math.min(.4, (performance.now() - lastSim) / 1000)); if (G && ui) voiceTick(); } // a hidden host tab must not freeze its guests
function loop(t) { if (opt.cap && t - last < 1000 / opt.cap - 3) return; const ms = t - last, dt = Math.min(.1, ms / 1000 || .016); last = t; if (ms > 0) watch(ms); frame(dt); }
function frame(dt) {
  if (S.cur !== playing()) document.body.classList.toggle('play', S.cur = playing()); if (S.cur && !lock && !usingPad && document.hasFocus() && (!navigator.userActivation || navigator.userActivation.isActive) && performance.now() - ESC.at > 1500) { S.relock = (S.relock || 0) + dt; if (S.relock > .5 && (S.tries || 0) < 6) { S.relock = 0; S.tries = (S.tries || 0) + 1; grabPointer(); } } else S.tries = S.relock = 0;
  readPad(dt); voiceTick(); S.t += dt; S.busy -= dt; if (S.lostLock > 0) { S.lostLock -= dt; if (S.lostLock <= 0 && playing() && !document.pointerLockElement) pause(); }
  sim(dt); const F = G ? G.f : {}; if ((S.state === 'play' || S.state === 'ending') && me.zone) { const f2 = frozen(); if (S.state === 'play' && !f2) movePlayer(dt); V.pass.on ? passView(f2 ? 0 : dt, dt) : V.fin && V.fin.on ? filmView(dt) : playView(f2 ? 0 : dt, dt); } else menuView(dt); three.pipeline.render(); if (tv && tv.on) tv.draw(S.state === 'play' ? S.threat : 0);
}
// the ending, shot by shot, on the square
function film(shot) { if (!V.fin) V.fin = new Finale(scene, zones.village, V.kiki, opt.lang); if (!V.fin.on) for (const id of [...audio.loops.keys()]) audio.loop(id, '', null); U.fade.value = 1; V.fin.cut(shot); }
function endFilm() { if (!V.fin) return; V.fin.stop(); audio.loop('film', '', null); U.day.value.setRGB(1, 1, 1); V.snow.visible = false; V.torch.color.set(0xffe2b0); }
function filmView(dt) {
  const Z = zones.village, f = V.fin; if (f.fresh) { f.fresh = false; S.fresh = null; for (const q of Object.values(zones)) if (q !== Z) q.leave(); Z.group.visible = true; }
  for (const m of [...wits, ...V.crew, ...avatars.values()]) { m.root.visible = false; if (m.gh) m.gh.visible = false; } for (const n of Object.values(V.nook)) n.root.visible = false; V.hand.root.visible = V.boxm.root.visible = false; for (const l of V.pt) l.intensity = 0; V.mate.intensity = 0; S.threat = 0; S.flick = 1;
  const e = f.tick(dt, camera, (n, o) => audio.play(n, o), (id, k, o) => audio.loop(id, k, o)), F = { power: e.power, ampOn: 1, marshOut: 1, linexOff: 1, seal: 1 }; applyZone(Z, dt, F); for (const d of Z.dyns) if (d.update) d.update(d.obj, F, dt, S.t);
  const far = Math.min(e.f, S.far); U.fogC.value.set(e.fog); U.fogN.value = e.n; U.fogF.value = far; U.day.value.setRGB(...e.day.map(v => v / NIGHT.out)); /* the last scenes bring their own light, measured before the nights got darker */ U.power.value = e.power; U.snow.value = e.snow; V.snow.geometry.setDrawRange(0, 6 * Math.round(2600 * opt.snowq * e.snow)); U.beam.value.z = U.threat.value = U.cold.value = U.flash.value = U.red.value = 0; U.fade.value = e.cut ? 1 : damp(U.fade.value, 0, 5, dt);
  V.torch.intensity = e.key ? e.key[2] : 0; if (e.key) { V.torch.color.set(e.power ? 0xffd9a8 : 0xffe9da); V.torch.position.set(...e.key[0]); V.torch.target.position.set(...e.key[1]); } if (e.fire) for (const [i, x] of [[0, 54.5], [1, 55.6]]) { const l = V.pt[i]; l.position.set(x, 1, 59.7); l.color.set(0xff9a48); l.distance = 9; l.intensity = 4.6 + Math.sin(S.t * 9 + i) * .35 + Math.sin(S.t * 15.3 + i * 2) * .3; }
  if (audio.ready && audio.ctx.state === 'running') { camera.getWorldDirection(tmp); audio.listen(camera.position.x, camera.position.y, camera.position.z, Math.atan2(-tmp.x, -tmp.z)); audio.loop('wind', 'wind', { vol: .26 + .06 * Math.sin(S.t * .4), verb: 0 }); }
}
function applyZone(Z, dt, F) {
  // the fog closes in a little when she is near; the world ends where it ends
  const far = S.far = Z.fog[2] * (Z.outdoor ? opt.fogd * (1 - S.threat * .14) : 1); U.fogC.value.set(Z.fog[0]); U.fogN.value = Z.fog[1]; U.fogF.value = far; U.mist.value = Z.outdoor ? 1 : .35; camera.far = Z.outdoor ? far * 1.25 + 3 : far + 1; const eye = S.state === 'menu' || (V.fin && V.fin.on); Z.stream(eye ? camera.position.x : me.x, eye ? camera.position.z : me.z, far, S.lod = Z.fog[1] + (far - Z.fog[1]) * .56, S.fresh !== Z.id); if (S.fresh !== Z.id) { S.fresh = Z.id; S.warm = 3; Z.warm(true); } else if (S.warm > 0 && !--S.warm) Z.warm(false); three.sky.visible = !!Z.outdoor; /* rooms are closed */ if (!Z.outdoor) scene.background.set(Z.fog[0]);
  U.snow.value = Z.snow ?? 0; V.snow.visible = !!Z.snow; U.wind.value = 1 + Math.sin(S.t * .23) * .6; V.snow.geometry.setDrawRange(0, 6 * Math.round(2600 * opt.snowq * (Z.snow || 0))); { const d = U.drift.value; d.set((d.x + 1.9 * U.wind.value * dt) % 26, (d.y + .7 * U.wind.value * dt) % 26); } audio.reverb = Z.reverb;
  const k = S.threat; let p = Z.power(F); if (S.flick < 1) S.flick = Math.min(1, S.flick + dt * .7); if (p) { const n = Math.sin(S.t * 31) * Math.sin(S.t * 17.3) * Math.sin(S.t * 7.1); p *= .94 + .06 * n; if (k > .35 && Math.random() < k * .28) p *= .25 + Math.random() * .6; if (S.flick < 1) p *= Math.random() < S.flick ? 1 : .1; } U.power.value = damp(U.power.value, p, p < U.power.value ? 30 : 14, dt);
}
function updateDyn(dt) { const Z = zones[me.zone || 'village']; for (const d of Z.dyns) if (d.update) d.update(d.obj, G ? G.f : {}, dt, S.t); }
// the setting is the horizontal angle, what people mean by the number; the camera wants the vertical one
const vfov = h => Math.min(75, 2 * Math.atan(Math.tan(h * Math.PI / 360) / camera.aspect) * 180 / Math.PI);
function menuView(dt) {
  const Z = zones.village, F = { power: 1 }; S.cam += dt * .03; const a = S.cam + 2.5; camera.position.set(55 + Math.sin(a) * 9.5, 1.7 + Math.sin(S.cam * 3) * .15, 60 + Math.cos(a) * 9.5); camera.rotation.set(.1, a + .75, 0); camera.fov = vfov(80); camera.updateProjectionMatrix(); S.threat = 0; U.threat.value = .06; U.cold.value = 0; U.red.value = 0; U.flash.value = 0; U.fade.value = damp(U.fade.value, .0, 1, dt); applyZone(Z, dt, F); for (const d of Z.dyns) if (d.update) d.update(d.obj, F, dt, S.t); U.beam.value.z = 0; V.torch.intensity = V.mate.intensity = 0; V.pt.forEach(l => l.intensity = 0); V.hand.root.visible = false; V.boxm.root.visible = false; for (const w of [...wits, ...V.crew]) w.root.visible = false;
  // somebody is always standing just inside the lamplight
  const K = V.kiki, ka = a + Math.PI + .2; K.root.visible = Math.sin(S.cam * 7) > .55; K.root.position.set(55 + Math.sin(ka) * 8, 0, 60 + Math.cos(ka) * 8); K.root.rotation.y = Math.atan2(camera.position.x - K.root.position.x, camera.position.z - K.root.position.z); K.pose(1, dt, 0); Z.sample(K.root.position.x, K.root.position.z, 1, lit); K.light(lit);
  if (audio.ready && audio.ctx.state === 'running') { audio.song('menu', .9, 1); audio.loop('wind', 'wind', { vol: .3, verb: 0 }); }
}
function playView(dt, rdt) {
  const Z = zones[me.zone], F = G.f; applyZone(Z, rdt, F); updateDyn(rdt); const M = G.monsters();
  // camera
  S.eye = damp(S.eye, me.down > 0 ? .55 : me.hidden ? 1.45 : me.crouch ? .95 : 1.62, 9, rdt); S.shake = Math.max(0, S.shake - rdt * 1.4); S.grab = Math.max(0, S.grab - rdt); const v = Math.hypot(S.vx, S.vz), b = opt.bob ? clamp(v / 3, 0, 1.3) : 0, sh = S.shake * S.shake * .07; if (S.dead) S.dead = Math.max(.001, S.dead - rdt);
  camera.position.set(me.x + Math.cos(me.yaw) * Math.sin(S.bob * 1.0) * .028 * b + (Math.random() - .5) * sh, S.eye + Math.abs(Math.sin(S.bob)) * .045 * b + Math.sin(S.t * 1.5) * .006, me.z - Math.sin(me.yaw) * Math.sin(S.bob) * .028 * b + (Math.random() - .5) * sh); camera.rotation.set(me.pitch + (Math.random() - .5) * sh, me.yaw + (Math.random() - .5) * sh, Math.sin(S.bob) * .006 * b + (me.down > 0 ? .35 : 0)); camera.fov = damp(camera.fov, vfov(Math.min(90, opt.hfov + (me.mv === 3 ? 4 : 0)) - S.threat * 7), 5, rdt); camera.updateProjectionMatrix();
  for (const [q, n] of Object.entries(V.nook)) { n.root.visible = !!me.hidden && !!S.hid && (S.hid.kind === 'locker') === (q === 'locker'); if (!n.root.visible) continue; const h = S.hid, c = q === 'locker' ? .07 : .1; n.root.position.set(h.x, 0, h.z); n.root.rotation.y = h.ry; camera.position.x -= Math.sin(h.ry) * c; camera.position.z -= Math.cos(h.ry) * c; Z.sample(h.ox, h.oz, U.power.value, lit); n.light([lit[0] * .55 + .012, lit[1] * .55 + .012, lit[2] * .55 + .014]); }
  // her
  const K = V.kiki, k = M.k, kp = V.kikiPos; let kd = 99; K.root.visible = false;
  if (S.grab > 0 && k && S.grab > .1) { const d = .72 + Math.sin(S.t * 30) * .03; K.root.visible = true; K.root.position.set(me.x - Math.sin(me.yaw) * d, -.36 + (S.eye - 1.62), me.z - Math.cos(me.yaw) * d); K.root.rotation.y = me.yaw; K.pose(3, rdt * 2, 2); K.root.updateMatrixWorld(true); K.p.head.getWorldPosition(tmp); const gx = me.x - Math.sin(me.yaw) * d - tmp.x, gy = S.eye - .1 - tmp.y, gz = me.z - Math.cos(me.yaw) * d - tmp.z; K.root.position.x += gx; K.root.position.y += gy; K.root.position.z += gz; K.light([.5, .4, .34]); me.pitch = damp(me.pitch, .02, 10, rdt); kd = 0; }
  else if (k && k.zone === me.zone) { if (kp.zone !== me.zone || dist2(kp.x, kp.z, k.x, k.z) > 5) Object.assign(kp, { x: k.x, z: k.z, yaw: k.yaw, zone: me.zone }); const r = 1 - Math.exp(-(net.host ? 18 : 10) * rdt); kp.x += (k.x - kp.x) * r; kp.z += (k.z - kp.z) * r; if (k.st !== KS.SPIN) { const m = Z.room(kp.x, kp.z); Z.collide(kp, clamp(m - .05, .26, .4), F); } kp.yaw += angDiff(kp.yaw, k.yaw) * Math.min(1, r * .8); K.root.visible = true; K.root.position.set(kp.x, 0, kp.z); K.root.rotation.y = kp.yaw; K.pose(k.st, rdt, k.sp); Z.sample(kp.x, kp.z, U.power.value, lit); K.light(lit); kd = dist2(kp.x, kp.z, me.x, me.z); } else kp.zone = null;
  if (Z.rims && k && k.zone === me.zone && k.st === KS.SPIN) for (const r of Z.rims) if (r.d.obj && dist2(r.n.x, r.n.z, k.x, k.z) < .5) r.d.obj.rotateX(rdt * 5);
  if (S.glimpse && !K.root.visible) { const q = S.glimpse; q.t -= rdt; const d = dist2(q.x, q.z, me.x, me.z); K.root.visible = true; K.root.position.set(q.x, 0, q.z); K.root.rotation.y = Math.atan2(me.x - q.x, me.z - q.z); K.pose(1, rdt, 0); Z.sample(q.x, q.z, U.power.value, lit); K.light(lit); if (q.t <= 0 || d < 8) { S.glimpse = null; S.flick = .2; } }
  const los = kd < 25 && k && Z.los(me.x, me.z, k.x, k.z, F); const th = k && kd < 30 ? (k.st === KS.CHASE ? clamp(1.3 - kd / 18) : k.st === KS.SPIN ? clamp(.42 - kd / 28) : clamp(1.06 - kd / 14)) * (los ? 1 : .82) : 0; S.threat = damp(S.threat, th, th > S.threat ? 3 : .8, rdt); S.beat = Math.max(0, (S.beat || 0) - rdt * 2.6); U.threat.value = S.threat * (.86 + .3 * S.beat);
  // witnesses: what you look at does not move, whatever the network says
  const W = M.w[me.zone] || []; let wi = 0, ci = 0; const defs = Z.witnesses; for (let i = 0; i < W.length; i++) { const w = W[i]; const m = defs[i] && defs[i].crew ? V.crew[ci++] : wits[wi++]; if (!m) continue; m.root.visible = !!w.on; if (!w.on) { m.pos = null; continue; } if (!m.pos || m.zone !== me.zone) { m.pos = { x: w.x, z: w.z, yaw: w.yaw }; m.zone = me.zone; } const dx = m.pos.x - me.x, dz = m.pos.z - me.z, see = Math.abs(angDiff(me.yaw + Math.PI, Math.atan2(dx, dz))) < .8 && Z.los(me.x, me.z, m.pos.x, m.pos.z, F, 1.4); if (!see || dist2(m.pos.x, m.pos.z, w.x, w.z) > 1.6 || S.finale !== undefined) { m.pos.x = w.x; m.pos.z = w.z; m.pos.yaw = S.finale !== undefined ? Math.atan2(dx, dz) + Math.PI : w.yaw; m.set(w.k || 0); } m.root.position.set(m.pos.x, 0, m.pos.z); m.root.rotation.y = m.pos.yaw; Z.sample(m.pos.x, m.pos.z, U.power.value, lit); m.light(lit); } for (; wi < wits.length; wi++) { wits[wi].root.visible = false; wits[wi].pos = null; } for (; ci < V.crew.length; ci++) { V.crew[ci].root.visible = false; V.crew[ci].pos = null; }
  // partners
  let mate = null, md = 99; for (const p of G.players.values()) { if (p.id === me.id) continue; let a = avatars.get(p.id); if (!a) { a = new Avatar(p.id - 1); scene.add(a.root); avatars.set(p.id, a); a.pos = { x: p.x, z: p.z, yaw: p.yaw }; } const py = Z.ground(p.x, p.z), vis = p.zone === me.zone && !p.hidden && !p.loading; a.root.visible = vis; if (!vis) { a.zone = null; a.sp = a.stp = 0; continue; } if (a.zone !== me.zone || dist2(a.pos.x, a.pos.z, p.x, p.z) > 1.8) { a.zone = me.zone; a.pos.x = p.x; a.pos.z = p.z; a.pos.yaw = p.yaw; a.sp = a.stp = 0; } const ox = a.pos.x, oz = a.pos.z, r = 1 - Math.exp(-12 * rdt); a.pos.x += (p.x - a.pos.x) * r; a.pos.z += (p.z - a.pos.z) * r; a.pos.yaw += angDiff(a.pos.yaw, p.yaw) * r; const sp = dist2(ox, oz, a.pos.x, a.pos.z) / Math.max(rdt, .001); a.sp = p.mv || sp > .5 ? damp(a.sp || 0, Math.min(sp, 5.2), 8, rdt) : damp(a.sp || 0, 0, 14, rdt); a.root.position.set(a.pos.x, Z.ground(a.pos.x, a.pos.z), a.pos.z); a.root.rotation.y = a.pos.yaw + Math.PI; a.pose(p, rdt, a.sp); Z.sample(a.pos.x, a.pos.z, U.power.value, lit); a.light(lit); a.stp = (a.stp || 0) + a.sp * rdt; if (a.stp > 1.4) { a.stp = 0; audio.play(surf(Z), { x: a.pos.x, z: a.pos.z, vol: p.crouch ? .15 : .5 }); } if (p.crank && Math.random() < rdt * 3.6) audio.play('crank', { x: a.pos.x, z: a.pos.z, vol: .5 }); const d = dist2(p.x, p.z, me.x, me.z); if (p.torch && p.charge > 0 && !(p.down > 0) && d < md) { md = d; mate = [a, p]; } }
  for (const [id, a] of avatars) { const p = G.players.get(id), on = !!p && p.down > 0 && p.zone === me.zone && a.root.visible && !S.dead; if (on && !a.gh) a.ghost('cocoon'); if (a.gh) { a.gh.visible = on; if (on) { a.root.updateMatrixWorld(true); a.p.cocoon.matrixWorld.decompose(a.gh.position, a.gh.quaternion, a.gh.scale); if (a.gh.parent !== scene) scene.add(a.gh); } } }
  // light
  const ch = me.charge / 100, weak = ch < .2 ? (Math.sin(S.t * 23) * Math.sin(S.t * 9.7) > -.3 ? 1 : .35) : 1, on = me.torch && !me.hidden && me.charge > 0 && !(me.down > 0) ? 1 : 0, ti = on * (9 + 23 * Math.pow(ch, .6)) * weak * (S.grab > 0 ? .3 : S.threat > .5 && Math.random() < .08 ? .2 : 1); V.torch.intensity = damp(V.torch.intensity, ti, 25, rdt); S.ly = S.ly === undefined ? me.yaw : S.ly + angDiff(S.ly, me.yaw) * (1 - Math.exp(-13 * rdt)); S.lp = damp(S.lp || 0, me.pitch, 13, rdt); const cp = Math.cos(S.lp), lx = -Math.sin(S.ly) * cp, ly2 = Math.sin(S.lp), lz = -Math.cos(S.ly) * cp; V.torch.position.set(me.x + Math.cos(me.yaw) * .22, S.eye - .2, me.z - Math.sin(me.yaw) * .22); V.torch.target.position.set(me.x + lx * 8, S.eye - .1 + ly2 * 8, me.z + lz * 8);
  camera.updateMatrixWorld(); tmp.copy(V.torch.target.position).project(camera); U.beam.value.set(tmp.x * .5 + .5, .5 - tmp.y * .5, V.torch.intensity * (Z.outdoor ? .0036 : 0), camera.aspect);
  // people and things in the fog: nobody behind it, simple ones deep inside it
  for (const m of [...wits, ...V.crew, ...avatars.values()]) if (m.root.visible) { const d = dist2(m.root.position.x, m.root.position.z, me.x, me.z); if (d > S.far + .6) m.root.visible = false; else m.far(d > S.lod ? 1 : 0); } if (dist2(K.root.position.x, K.root.position.z, me.x, me.z) > S.far + 1) K.root.visible = false;
  if (mate) { const [a, p] = mate, c = Math.cos(p.pitch); V.mate.position.set(a.pos.x - Math.sin(a.pos.yaw) * .45, p.crouch ? .9 : 1.3, a.pos.z - Math.cos(a.pos.yaw) * .45); V.mate.target.position.set(a.pos.x - Math.sin(a.pos.yaw) * c * 8, 1.3 + Math.sin(p.pitch) * 8, a.pos.z - Math.cos(a.pos.yaw) * c * 8); V.mate.intensity = 6 + p.charge * .13; } else V.mate.intensity = 0;
  const st = Z.stoves.filter(s => s.lit(F)).sort((a, b) => dist2(a.x, a.z, me.x, me.z) - dist2(b.x, b.z, me.x, me.z)); for (let i = 0; i < 2; i++) { const l = V.pt[i], s = st[i]; if (s) { l.position.set(s.lx, .75, s.lz); l.color.set(0xff7a2a); l.intensity = 3.4 + Math.sin(S.t * 11) * .35 + Math.sin(S.t * 17.7) * .3; l.distance = 8; } else l.intensity = 0; }
  const fl = V.pt[2]; fl.intensity = 0; for (const f of S.flares) { f.t -= rdt; const nx = f.x + f.vx * rdt, nz = f.z + f.vz * rdt; if (f.y > .1 && Z.los(f.x, f.z, nx, nz, F, 1.2)) { f.x = nx; f.z = nz; } else { f.vx = f.vz = 0; } f.vy -= 6 * rdt; f.y = Math.max(.1, Math.min(2.6, f.y + f.vy * rdt)); fl.position.set(f.x, f.y + .15, f.z); fl.color.set(0xff3a24); fl.distance = 16; fl.intensity = 16 * Math.min(1, f.t) * (.75 + Math.random() * .4); } S.flares = S.flares.filter(f => f.t > 0);
  if (S.lure) { const q = S.lure; q.t -= rdt; V.boxm.root.visible = q.t > 0; V.boxm.root.position.set(q.x, 0, q.z); Z.sample(q.x, q.z, U.power.value, lit); V.boxm.light(lit); audio.loop('z:lure', 'lullaby', q.t > 0 ? { x: q.x, z: q.z, vol: .8 } : null); if (q.t <= 0) S.lure = null; } else V.boxm.root.visible = false; S.box = Math.max(0, S.box - rdt);
  // hands
  const h = V.hand; h.root.visible = !!me.torch && !me.hidden && !(me.down > 0) && S.grab <= 0; Z.sample(me.x, me.z, U.power.value, lit); h.light([lit[0] + .05 * on, lit[1] + .045 * on, lit[2] + .04 * on]); const hs = Math.tan(camera.fov * Math.PI / 360) / .7265 * 1.18; h.p.all.position.set(.27 * hs + Math.sin(S.bob) * .012 * b, -.27 * hs + Math.abs(Math.cos(S.bob)) * .012 * b - (me.crank ? .01 * Math.sin(S.t * 40) : 0), -.59); h.p.all.rotation.set(.04 + angDiff(S.lp, me.pitch) * .3, angDiff(me.yaw, S.ly) * .5 + .05, 0); if (me.crank) h.p.crank.rotation.x -= rdt * 15;
  // screen
  U.cold.value = damp(U.cold.value, clamp((60 - me.warm) / 60), 2, rdt); U.flash.value = damp(U.flash.value, 0, 6, rdt); U.red.value = damp(U.red.value, S.dead ? 1 : me.down > 0 ? .4 : 0, 2, rdt); if (S.state !== 'ending') U.fade.value = damp(U.fade.value, ...(me.loading ? [1, 12] : [0, 3.2]), rdt);
  if (S.finale !== undefined) { S.finale += rdt; U.flash.value = Math.max(0, (S.finale - 6.5) * .3); }
  sound(rdt, Z, F, k, kd); hud(rdt, F); if (S.state === 'play') talk(rdt); if (me.down > 0 && net.role !== 'solo' && !S.dead) me.downT = (me.downT || me.down) - rdt; else me.downT = 0;
}
function sound(dt, Z, F, k, kd) {
  if (!audio.ready || audio.ctx.state !== 'running') return; audio.listen(me.x, S.eye, me.z, me.yaw); const inside = !Z.outdoor;
  audio.loop('wind', 'wind', { vol: inside ? .09 : .42 + .1 * Math.sin(S.t * .4), verb: 0 }); audio.loop('room', 'room', inside ? { vol: .5, verb: 0 } : null); audio.loop('z:hum', 'hum', Z.power(F) && inside ? { vol: .035, verb: 0 } : null);
  Z.sounds.forEach((s, i) => { const d = dist2(s.x, s.z, me.x, me.z), on = s.when(F) && d < 60; audio.loop('z:s' + i, s.n, on ? { x: s.x, z: s.z, y: s.n === 'pa' ? 4 : 1, vol: (s.vol ?? { pa: .5, radio: .3, ring: .8, knocks: .9, wheel: .7, loom: .7 }[s.n] ?? .6), ref: s.ref || (s.n === 'pa' ? 7 : 2.2), cut: s.n === 'mill' ? 500 : undefined } : null); });
  const st = Z.stoves.find(s => s.lit(F) && dist2(s.x, s.z, me.x, me.z) < 9); audio.loop('z:fire', 'fire', st ? { x: st.x, z: st.z, vol: .8 } : null);
  // the rule of the whole game: the wheel turns, she sits. it stops, she does not.
  const spin = k && k.zone === me.zone && k.st === KS.SPIN && !(Z.kiki && Z.kiki.silent); audio.loop('z:wheel', 'wheel', spin ? { x: k.x, z: k.z, vol: 1, ref: 5, roll: .8, cut: Z.blocked(k.x, k.z, me.x, me.z) ? 1300 : 5000 } : null); if (S.wasSpin && !spin && k && k.zone === me.zone) { audio.play('snap', { x: k.x, z: k.z, vol: 1, ref: 7 }); if (!F.taught && !S.taught) { S.taught = 1; ui.tipMsg(['The wheel has stopped.', 'Kolovrat zmlkl.']); } } S.wasSpin = spin;
  if (k && k.zone === me.zone && k.st !== KS.SPIN && k.st !== KS.CHASE) { S.br = (S.br || 0) - dt; if (S.br <= 0) { S.br = 2.8 + Math.random() * 2; audio.play(Math.random() < .55 ? 'breath' : 'clicks', { x: k.x, z: k.z, vol: .75, ref: 2.6 }); } } if (k && k.zone === me.zone && k.sp > .2) { S.ks = (S.ks || 0) + k.sp * dt; if (S.ks > 1.15) { S.ks = 0; audio.play(audio.real ? 'tread' : 'stone', { x: k.x, z: k.z, vol: k.st === KS.CHASE ? 1 : .6, rate: audio.real ? 1 : .7, ref: 3 }); } }
  S.heart -= dt; if (S.threat > .1 && S.heart <= 0) { S.heart = 1.2 - S.threat * .78; S.beat = 1; audio.play('heart', { vol: .15 + S.threat * .85, verb: 0 }); }
  audio.loop('dread', 'dread', S.threat > .04 && S.state === 'play' ? { vol: Math.min(1, S.threat * 1.1), verb: 0 } : null); audio.loop('whisp', 'whispers', S.threat > .45 && S.state === 'play' ? { vol: (S.threat - .45) * .9, verb: .2 } : null);
  if (S.state === 'ending') return; const chase = k && k.zone === me.zone && k.st === KS.CHASE && kd < 26; S.chT = chase ? 3.5 : Math.max(0, (S.chT || 0) - dt); const near = k && k.zone === me.zone && k.st !== KS.SPIN && k.st !== KS.BACK && kd < 15, rest = saveRoom() && (S.safe || !near); audio.song(S.chT > 0 ? 'chase' : rest ? 'save' : S.safe ? 'safe' : near ? 'hunt' : ['house', 'school', 'offices'].includes(me.zone) ? 'manor' : ['village', 'road', 'pub', 'mnv'].includes(me.zone) ? 'amb1' : 'amb2', S.chT > 0 ? 1 : (rest ? .55 : S.safe ? .6 : ['house', 'school', 'offices'].includes(me.zone) && !near ? .32 : .7) * (1 - .55 * S.threat), S.chT > 0 ? .35 : rest || S.safe ? 1.2 : 2.6);
}
const voiceOf = ([w, , cs]) => w === 'KOLÁŘ' ? 'radio' : w === 'TELEFON' && !cs.startsWith('(') ? 'phone' : null;
function talk(dt) { S.talkT -= dt; if (S.talk.length) { const k = voiceOf(S.talk[0]), rec = audio.pack && audio.pack.list[S.talk[0][1]]; if (k && audio.ready && !rec && (audio.waiting() || !audio.prep(S.talk[0][2], k)) && (S.talkW = (S.talkW || 0) + dt) < 4) return; } if (S.talkT <= 0 && S.talk.length && (!me.loading || V.pass.on) && !S.paused) { S.talkW = 0; const [w, en, cs] = S.talk.shift(), t = tr(en, cs), v = w === 'KOLÁŘ' || (w === 'TELEFON' && !cs.startsWith('(')) ? audio.spoken(en, w === 'KOLÁŘ' ? 'radio' : 'phone') || audio.say(cs, w === 'KOLÁŘ' ? 'radio' : 'phone') : (cs.startsWith('(tři') && audio.play('knock', { vol: .8 }), 2.4), s = Math.max(v + .5, 1.6 + t.length * .052); ui.subtitle(w, t, s); S.talkT = s + .15; } }
// a hint, not a guide: outside an arrow and the name of the building, inside only which way out of this place
const INN = { cellar: ['Upstairs, to the pub', 'Nahoru do hospody'], dryers: ['Out through the culvert, room KANÁL', 'Ven kanálem, dveře KANÁL'], offices: ['Down the stairs, to the hall', 'Dolů po schodech do haly'] };
function wayTo(g) {
  if (!g || !me.zone) return null; const Z = zones[me.zone], to = g.z, arrow = (x, z, t) => { const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); return d < 5 ? null : { a: -angDiff(me.yaw, Math.atan2(-dx, -dz)), t: T(t), d: Math.round(d / 5) * 5 }; };
  if (Z.id === 'village') { const q = PLACES[g.f === 'seal' ? 'house' : to]; return q ? arrow(q[0], q[1], q[2]) : to === 'road' ? arrow(55, 107, ['VAN', 'DODÁVKA']) : null; }
  if (Z.id === to || (to === 'village' && Z.id === 'house')) { const u = g.at && Z.outdoor && Z.uses.find(q => q.id === g.at); return u ? arrow(u.x, u.z, u.label) : null; }
  if (Z.id === 'road') return arrow(...(u => [u.x, u.z, u.label])(Z.uses.find(q => q.id === 'toVillage'))); if (Z.id === 'marsh') return arrow(25, 5, ['Dam', 'Hráz']);
  if (Z.id === 'pub' && to === 'cellar') return { t: tr('Down to the cellar, door SKLEP', 'Dolů do sklepa, dveře SKLEP') }; if (Z.id === 'mill' && to === 'offices') return { t: tr('Up the stairs, door SCHODIŠTĚ', 'Nahoru po schodech, dveře SCHODIŠTĚ') }; if (Z.id === 'mill' && to === 'dryers') return { t: tr('Down by the freight lift', 'Dolů nákladním výtahem') };
  if (Z.id === 'offices' && to === 'mill' || INN[Z.id]) return { t: T(INN[Z.id]) }; return { t: tr('Outside, back to the village', 'Ven, zpátky na náves') };
}
function hud(dt, F) {
  const t = target, a = usingPad; let mates = ''; for (const p of G.players.values()) if (p.id === me.id) { if (voice.talking) mates += `<div class="talk">${tr('you', 'ty')}</div>`; } else mates += `<div class="${p.down > 0 ? 'dn' : ''}${voice.speaks(p.id) && voice.where(p.id) ? ' talk' : ''}">${String(p.name).replace(/[<>&]/g, '')}${p.down > 0 ? ' ' + tr('IS IN THE THREADS', 'JE V NITÍCH') : p.zone !== me.zone ? ' ·' : ''}</div>`;
  let tm = ''; if (S.timer) { S.timer.t -= dt; if (S.timer.t <= 0 || (F.steam && S.timer.m[0][0] === 'P') || F.ending) S.timer = null; else tm = `${T(S.timer.m)} ${Math.ceil(S.timer.t)}`; } if (me.down > 0 && !S.dead) tm = tr('Hold on. Somebody has to cut you out.', 'Vydrž. Někdo tě musí vystříhat.') + (me.downT > 0 ? ' ' + Math.ceil(me.downT) : '');
  ui.frame({ prompt: t && !me.loading ? t.label : '', key: a ? 'A' : keyName('use'), crew: G.players.size > 1, mic: me.hidden && opt.mic && mic.st === 'on' ? { v: mic.v, t: mic.t } : null, hold: S.hold, warm: me.warm, charge: me.charge, f: F, pad: a, box: S.box, mates, timer: tm, hidden: me.hidden, down: me.down > 0 });
  // which way the next job is, and where somebody hangs in the threads
  S.wayT = (S.wayT || 0) - dt; if (S.wayT <= 0) { S.wayT = .1; ui.way(me.loading ? null : wayTo(G.goal())); }
  { const l = [...G.players.values()].filter(p => p.id !== me.id && p.down > 0 && p.zone === me.zone && !me.loading && !S.dead); while (ui.lost.children.length > l.length) ui.lost.lastChild.remove(); while (ui.lost.children.length < l.length) ui.lost.append(document.createElement('div')); l.forEach((p, i) => { const e = ui.lost.children[i]; tmp.set(p.x, 1.95, p.z).applyMatrix4(camera.matrixWorldInverse); const behind = tmp.z > 0; tmp.applyMatrix4(camera.projectionMatrix); let x = tmp.x, y = tmp.y; if (behind) { x = x > 0 ? -1 : 1; y = -.2; } x = clamp(x, -.88, .88); y = clamp(y, -.6, .8); [x, y] = tv.place(x * .5 + .5, -y * .5 + .5); e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%'; ui.text(e, `${clean(p.name)}<br>${Math.round(dist2(p.x, p.z, me.x, me.z))} m`); }); }
  if (S.ping) { S.ping.t -= dt; tmp.set(S.ping.x, clamp(S.ping.y, .2, 3), S.ping.z).project(camera); const on = S.ping.t > 0 && tmp.z < 1; ui.ping.style.display = on ? 'block' : 'none'; if (on) { const [x, y] = tv.place(tmp.x * .5 + .5, -tmp.y * .5 + .5); ui.ping.style.left = x * innerWidth + 'px'; ui.ping.style.top = y * innerHeight + 'px'; ui.text(ui.ping, tr('here', 'tady')); } if (S.ping.t <= 0) S.ping = null; }
  if (me.charge < 18 && me.torch && !S.toldCrank) { S.toldCrank = 1; ui.tipMsg([`The torch is dying. Hold ${keyName('crank')} to crank it. She can hear that.`, `Baterka dochází. Drž ${keyName('crank')} a natoč ji. Ona to slyší.`]); }
}

// ============================================================ developer hooks (?dev)
function devTools() { return { V, tp(z, x, zz, yaw = 0, pitch = 0) { goTo({ zone: z, x, z: zz, yaw }); me.pitch = pitch; }, film, start(f = {}) { solo(null, 1); Object.assign(G.f, f); view.flags(); }, release }; }
boot();
