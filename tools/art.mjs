// Store pictures from the running game, arranged but not painted over. Output: store/*.png. node tools/art.mjs
// at = camera x, z, yaw, pitch; k = her x, z, state, [yaw]; m = the partner x, z, yaw; w = villagers; b = brightness as in the settings; hand 0 = no torch in the picture (its light stays)
import { launch, open } from './lib.mjs'; import fs from 'node:fs'; const b = await launch(), p = await open(b, 'dev', { width: 1920, height: 1080 });
await p.evaluate(() => { dev.start({ power: 1 }); G.dir.tick = () => { }; const s = document.createElement('style'); s.textContent = '#ui{visibility:hidden!important}'; document.head.append(s); });
const L = [
  { n: 'shot-1', z: 'school', f: { power: 0 }, at: [3.4, 8.9, -1.6, .02], m: [6.3, 7.95, -1.62], k: [10.1, 8.85, 3], b: 1.35 },
  { n: 'shot-2', z: 'house', f: { seal: 1, wheelDone: 1 }, at: [4.5, 9, 1.2, -.1], k: [1.77, 7.88, 0, -1.2516], b: 1.1 },
  { n: 'shot-3', z: 'village', at: [55.4, 67.5, .02, .03], w: [[50.4, 58, .2], [52.6, 57, .1], [57.6, 57.5, -.1], [59.4, 60.5, -.3], [48.6, 61.5, .4], [62, 58.5, -.3], [60.8, 62.5, -.4]], m: [53.6, 64.2, -.15], b: 1.35 },
  { n: 'shot-4', z: 'pub', f: { power: 0 }, at: [5.6, 9.6, -.2, -.02], k: [6.4, 6.7, 3], b: 1.25 },
  { n: 'shot-5', z: 'road', at: [25.7, 125.2, .36, .02], m: [25.5, 120.4, 1.2], b: 1.2 },
  { n: 'shot-6', z: 'marsh', at: [30, 40, 0, .03], k: [32, 33.2, 1], m: [28.3, 36.2, -.3], b: 1.3 },
  { n: 'shot-7', z: 'mill', at: [20, 14, 1.2, 0], k: [13.6, 10.9, 1], b: 1.35 },
  { n: 'shot-8', z: 'school', f: { slides: 1, power: 0 }, at: [13.9, 3.9, .1, -.02], m: [12.3, 1.9, -.5], b: 1.3 , t: 0 },
  { n: 'base', z: 'school', f: { power: 0 }, at: [9, 8.5, -1.62, .05], k: [11.15, 8.5, 3], hand: 0, b: 1.15 }];
const only = process.argv.slice(2); // names of single pictures; the covers are made from 'base'
for (const o of L) { if (only.length && !only.includes(o.n)) continue;
  await p.evaluate(async o => { G.dir.k = null; G.dir.w = {}; G.player(2).zone = null; Object.assign(G.f, { power: 1, slides: 0, wheelDone: 0, hushed: 0 }, o.f || {}); dev.tp(o.z, ...o.at); V.hand.p.all.scale.setScalar(o.hand === 0 ? .0001 : 1); await new Promise(r => setTimeout(r, 500));
    if (o.k) { const [x, z, st, yaw] = o.k; G.dir.k = { zone: o.z, x, z, yaw: yaw ?? Math.atan2(o.at[0] - x, o.at[1] - z), st, sp: 0, see: new Map(), nest: { x, z } }; }
    if (o.m) { const [x, z, yaw] = o.m; Object.assign(G.player(2), { zone: o.z, x, z, yaw, pitch: 0, torch: 1, charge: 100, mv: 0, loading: 0, name: '' }); }
    if (o.w) G.dir.w = { [o.z]: o.w.map(([x, z, yaw], i) => ({ x, z, yaw, k: (i * 7 % 26) / 6, on: 1, seen: 1 })) }; me.torch = o.t ?? 1; me.warm = 100; U.bright.value = o.b || 1; U.grain.value = .035; }, o);
  await p.waitForTimeout(1400); await p.evaluate(() => { me.charge = 100; S.talk = []; }); if (o.k && o.k[2] === 3) await p.evaluate(async () => { // running, she swings her arms: wait until no hand is in front of her face and the head is not in one of its jerks
    const y = m => m.getWorldPosition(m.position.clone()).y, q = V.kiki.p, end = performance.now() + 8000; while (performance.now() < end) { await new Promise(requestAnimationFrame); if (Math.max(y(q.handL), y(q.handR)) < y(q.head) - .55 && Math.abs(q.head.rotation.z) < .12 && Math.abs(q.head.rotation.y) < .2) return; } console.error('no good pose of her in 8 s'); });
  await p.screenshot({ path: `store/${o.n}.png` }); }
if (only.length && !only.includes('base')) { console.log(p.errs.join('\n')); await b.close(); process.exit(0); }
const bg = 'data:image/png;base64,' + fs.readFileSync('store/base.png').toString('base64');
for (const [n, w, h, size, tx, ty, pos] of [['cover', 1920, 1080, 1, .5, .72, 'center'], ['thumbnail', 1280, 720, 1, .5, .72, 'center'], ['square-cover', 1200, 1200, 1, .5, .74, '50%'], ['logo', 1600, 500, 1, .5, .5, null]]) {
  const d = await p.evaluate(async ([w, h, ty, bg, pos]) => { const { drawTitle } = await import('/src/game/title.js'); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (pos) { const i = new Image(); i.src = bg; await i.decode(); const s = Math.max(w / i.width, h / i.height); x.imageSmoothingEnabled = false; x.drawImage(i, (w - i.width * s) / 2 - (w === h ? -w * .055 : 0), (h - i.height * s) / 2, i.width * s, i.height * s); const g = x.createLinearGradient(0, h * .45, 0, h); g.addColorStop(0, '#0000'); g.addColorStop(.7, '#0002'); g.addColorStop(1, '#000a'); x.fillStyle = g; x.fillRect(0, 0, w, h); } if (pos) return c.toDataURL('image/png'); const t = document.createElement('canvas'); t.width = 960; t.height = 300; drawTitle(t); const q = t.getContext('2d').getImageData(0, 0, 960, 300).data; let x0 = 960, x1 = 0, y0 = 300, y1 = 0; for (let j = 0; j < 300; j++) for (let i = 0; i < 960; i++) if (q[(j * 960 + i) * 4 + 3] > 20) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } const tw = x1 - x0 + 1, th = y1 - y0 + 1, k = Math.min(w * .82 / tw, h * (pos ? .3 : .9) / th); x.imageSmoothingEnabled = true; x.drawImage(t, x0, y0, tw, th, (w - tw * k) / 2, h * ty - th * k / 2 + (pos ? h * .06 : 0), tw * k, th * k); return c.toDataURL('image/png'); }, [w, h, ty, bg, pos]); fs.writeFileSync(`store/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); }
fs.unlinkSync('store/base.png'); console.log(p.errs.join('\n')); await b.close();
