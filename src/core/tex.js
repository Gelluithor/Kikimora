// Every texture in the game is painted here at boot, 64-256 px, nearest filtered.
import * as THREE from 'three/webgpu';
import { rng, clamp } from './util.js';

const cache = new Map();
export const texInfo = new Map(); // name -> { alpha }

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
export function toTex(c, alpha = false, smooth = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = alpha ? THREE.NearestFilter : (smooth ? THREE.LinearMipmapLinearFilter : THREE.NearestMipmapLinearFilter);
  t.generateMipmaps = !alpha;
  t.userData = { alpha };
  return t;
}
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const css = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

// per-pixel grain + blotches: the thing that makes flat colours read as a surface
function dirty(x, w, h, R, grain = 14, blot = 5, dark = 0.18) {
  for (let i = 0; i < blot; i++) {
    const bx = R() * w, by = R() * h, r = (0.12 + R() * 0.35) * w;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const g = x.createRadialGradient(bx + ox, by + oy, 0, bx + ox, by + oy, r);
      g.addColorStop(0, `rgba(12,10,8,${dark * R()})`); g.addColorStop(1, 'rgba(12,10,8,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    }
  }
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const n = (R() - 0.5) * grain; p[i] += n; p[i + 1] += n; p[i + 2] += n * 0.9; }
  x.putImageData(d, 0, 0);
}
function cracks(x, w, h, R, n, col = 'rgba(20,16,12,.55)') {
  x.strokeStyle = col; x.lineWidth = 1;
  for (let i = 0; i < n; i++) { let px = R() * w, py = R() * h, a = R() * 6.3; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 9; k++) { a += (R() - 0.5) * 1.4; px += Math.cos(a) * 5; py += Math.sin(a) * 5; x.lineTo(px, py); } x.stroke(); }
}

const P = {
  plaster(x, w, h, R, c = '#8b8672') { x.fillStyle = c; x.fillRect(0, 0, w, h); cracks(x, w, h, R, 1, 'rgba(20,16,12,.32)'); dirty(x, w, h, R, 16, 7, .3); },
  // the two-tone oil-paint dado of every Czechoslovak institution
  dado(x, w, h, R, c = '#8f8c78', d = '#4d5c4c') {
    x.fillStyle = c; x.fillRect(0, 0, w, h);
    x.fillStyle = d; x.fillRect(0, h * .5, w, h * .5);
    x.fillStyle = '#26261f'; x.fillRect(0, h * .5 - 1, w, 2);
    for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(150,142,120,${.35 * R()})`; x.fillRect(R() * w, h * (.55 + R() * .42), 2 + R() * 6, 1 + R() * 4); }
    if (R() < .6) cracks(x, w, h, R, 1, 'rgba(20,16,12,.3)'); dirty(x, w, h, R, 13, 8, .34);
    const g = x.createLinearGradient(0, h * .8, 0, h); g.addColorStop(0, 'rgba(10,8,6,0)'); g.addColorStop(1, 'rgba(10,8,6,.6)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  },
  wallpaper(x, w, h, R, c = '#6f5a3e', d = '#94794c', e = '#3f3325') {
    x.fillStyle = c; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 16) { x.fillStyle = e; x.fillRect(i, 0, 1, h); }
    for (let j = 0; j < h; j += 16) for (let i = 8; i < w; i += 16) {
      const y = j + ((i >> 4) % 2 ? 8 : 0);
      x.fillStyle = d; x.fillRect(i - 1, y - 4, 2, 8); x.fillRect(i - 4, y - 1, 8, 2); x.fillStyle = e; x.fillRect(i - 1, y - 1, 2, 2);
    }
    x.fillStyle = 'rgba(25,18,10,.5)'; x.fillRect(0, h - 5, w, 5);
    dirty(x, w, h, R, 14, 8, .4);
  },
  planks(x, w, h, R, c = '#5a4128', n = 5) {
    const [r, g, b] = hex(c), pw = w / n;
    for (let i = 0; i < n; i++) {
      const k = .75 + R() * .45; x.fillStyle = css(r * k, g * k, b * k); x.fillRect(i * pw, 0, pw, h);
      for (let j = 0; j < 5; j++) { x.fillStyle = `rgba(15,8,4,${.12 + R() * .2})`; x.fillRect(i * pw + R() * pw, 0, 1, h); }
      x.fillStyle = 'rgba(8,5,3,.85)'; x.fillRect(i * pw, 0, 1, h); const s = R() * h; x.fillRect(i * pw, s, pw, 1);
      x.fillStyle = 'rgba(8,6,4,.9)'; x.fillRect(i * pw + 3, s + 2, 1, 1); x.fillRect(i * pw + pw - 3, s + 2, 1, 1);
    }
    dirty(x, w, h, R, 13, 5, .3);
  },
  wood(x, w, h, R, c = '#4a321d') { const [r, g, b] = hex(c); x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const k = .6 + R() * .7; x.fillStyle = css(r * k, g * k, b * k, .5); x.fillRect(0, R() * h, w, 1 + R() * 2); } dirty(x, w, h, R, 9, 3, .3); },
  parquet(x, w, h, R) { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = .6 + R() * .5, o = (i + j) % 2; x.fillStyle = css(98 * k, 66 * k, 38 * k); x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); x.fillStyle = 'rgba(12,7,3,.6)'; if (o) { x.fillRect(i * w / 8, j * h / 8 + h / 16, w / 8, 1); x.fillRect(i * w / 8, j * h / 8, w / 8, 1); } else { x.fillRect(i * w / 8 + w / 16, j * h / 8, 1, h / 8); x.fillRect(i * w / 8, j * h / 8, 1, h / 8); } } dirty(x, w, h, R, 12, 5, .35); },
  lino(x, w, h, R, a = '#5c5a48', b = '#494a3e') { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) { x.fillRect(i * w / 4, 0, 1, h); x.fillRect(0, i * h / 4, w, 1); } dirty(x, w, h, R, 13, 8, .4); },
  tiles(x, w, h, R, c = '#8e948a', n = 4) { const [r, g, b] = hex(c); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = .84 + R() * .2 - (R() < .07 ? .35 : 0); x.fillStyle = css(r * k, g * k, b * k); x.fillRect(i * w / n, j * h / n, w / n, h / n); } x.fillStyle = '#2f302b'; for (let i = 0; i < n; i++) { x.fillRect(i * w / n, 0, 1, h); x.fillRect(0, i * h / n, w, 1); } dirty(x, w, h, R, 9, 7, .42); },
  brick(x, w, h, R, c = '#5d3428') { x.fillStyle = '#2f2823'; x.fillRect(0, 0, w, h); const [r, g, b] = hex(c), rh = h / 8; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const k = .65 + R() * .55; x.fillStyle = css(r * k, g * k, b * k); x.fillRect(i * w / 4 + (j % 2 ? w / 8 : 0) + 1, j * rh + 1, w / 4 - 1, rh - 1); } dirty(x, w, h, R, 16, 6, .4); },
  concrete(x, w, h, R, c = '#5b5a55') { x.fillStyle = c; x.fillRect(0, 0, w, h); cracks(x, w, h, R, 4); dirty(x, w, h, R, 20, 9, .35); for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(20,18,14,${.25 * R()})`; x.fillRect(R() * w, 0, 1 + R() * 3, h); } },
  metal(x, w, h, R, c = '#4b524e') { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(96,48,20,${.5 * R()})`; x.fillRect(R() * w, R() * h, 1 + R() * 7, 1 + R() * 9); } x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 0, w, 1); x.fillRect(0, 0, 1, h); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, h - 1, w, 1); x.fillRect(w - 1, 0, 1, h); dirty(x, w, h, R, 12, 5, .3); },
  machine(x, w, h, R) { P.metal(x, w, h, R, '#3f5148'); x.fillStyle = '#1a1f1c'; for (let i = 0; i < 4; i++) x.fillRect(6 + i * 15, 22, 9, 26); x.fillStyle = '#8a7a2a'; x.fillRect(4, 6, 22, 7); x.fillStyle = '#7b1f18'; x.fillRect(50, 7, 5, 5); dirty(x, w, h, R, 8, 3, .3); },
  snow(x, w, h, R) { x.fillStyle = '#9aa5b4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = R() < .5 ? 'rgba(200,212,226,.35)' : 'rgba(90,102,126,.25)'; x.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 2); } dirty(x, w, h, R, 14, 6, .08); },
  road(x, w, h, R) { P.snow(x, w, h, R); for (const tx of [.2, .72]) { x.fillStyle = 'rgba(52,54,60,.55)'; x.fillRect(tx * w, 0, w * .11, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(30,30,34,${R() * .5})`; x.fillRect(tx * w + R() * w * .1, R() * h, 2, 2); } } x.save(); x.beginPath(); x.rect(w * .16, 0, w * .7, h); x.clip(); dirty(x, w, h, R, 9, 5, .13); x.restore(); },
  path(x, w, h, R) { P.snow(x, w, h, R); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(56,58,66,${.2 + R() * .35})`; x.fillRect(R() * w, R() * h, 3 + R() * 5, 2 + R() * 3); } dirty(x, w, h, R, 14, 6, .22); },
  ice(x, w, h, R) { x.fillStyle = '#4b6070'; x.fillRect(0, 0, w, h); cracks(x, w, h, R, 9, 'rgba(180,205,220,.5)'); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(160,180,196,.25)'; x.fillRect(R() * w, R() * h, 10 + R() * 20, 4 + R() * 6); } dirty(x, w, h, R, 12, 7, .4); },
  linen(x, w, h, R, c = '#9d917a') { const [r, g, b] = hex(c); x.fillStyle = css(r * .55, g * .55, b * .55); x.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const k = .6 + R() * .6; x.strokeStyle = css(r * k, g * k, b * k, .85); x.lineWidth = 1; x.beginPath(); const y = R() * h * 1.4 - h * .2; x.moveTo(-2, y); x.lineTo(w + 2, y + (R() - .5) * 26); x.stroke(); } dirty(x, w, h, R, 16, 5, .4); },
  flax(x, w, h, R) { x.fillStyle = '#54472f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 170; i++) { const k = .5 + R() * .7; x.strokeStyle = css(170 * k, 148 * k, 102 * k, .9); x.beginPath(); const px = R() * w; x.moveTo(px, 0); x.quadraticCurveTo(px + (R() - .5) * 20, h / 2, px + (R() - .5) * 14, h); x.stroke(); } dirty(x, w, h, R, 14, 4, .4); },
  cloth(x, w, h, R, c = '#4a2323', d) { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 2) { x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(i, 0, 1, h); x.fillRect(0, i, w, 1); } if (d) { x.fillStyle = d; for (let i = 0; i < w; i += 16) { x.fillRect(i, 0, 3, h); x.fillRect(0, i, w, 3); } } dirty(x, w, h, R, 12, 4, .35); },
  carpet(x, w, h, R) { P.cloth(x, w, h, R, '#542420'); x.strokeStyle = '#8f713a'; x.lineWidth = 2; x.strokeRect(5, 5, w - 10, h - 10); x.strokeStyle = '#26304a'; x.strokeRect(9, 9, w - 18, h - 18); for (let i = 0; i < 3; i++) { x.fillStyle = '#8f713a'; x.save(); x.translate(w / 2, h * (i + 1) / 4); x.rotate(.785); x.fillRect(-6, -6, 12, 12); x.fillStyle = '#26304a'; x.fillRect(-3, -3, 6, 6); x.restore(); } dirty(x, w, h, R, 14, 5, .3); },
  roof(x, w, h, R) { P.snow(x, w, h, R); },
  bark(x, w, h, R) { x.fillStyle = '#2b2520'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = R() < .5 ? 'rgba(80,70,58,.4)' : 'rgba(8,6,5,.6)'; x.fillRect(R() * w, R() * h, 1 + R() * 3, 6 + R() * 16); } dirty(x, w, h, R, 14, 3, .3); },
  spruce(x, w, h, R) { x.fillStyle = '#141b19'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const g = R(); x.fillStyle = g < .55 ? css(26 + R() * 14, 38 + R() * 16, 34 + R() * 10) : g < .8 ? 'rgba(6,9,9,.8)' : `rgba(150,164,180,${.3 + R() * .5})`; x.fillRect(R() * w, R() * h, 1 + R() * 2, 3 + R() * 6); } },
  coal(x, w, h, R) { x.fillStyle = '#0c0b0c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const k = R() * 46; x.fillStyle = css(k, k, k * 1.1); x.fillRect(R() * w, R() * h, 2 + R() * 7, 2 + R() * 5); } },
  dirt(x, w, h, R) { x.fillStyle = '#332b24'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const k = 25 + R() * 45; x.fillStyle = css(k * 1.15, k, k * .85, .6); x.fillRect(R() * w, R() * h, 1 + R() * 5, 1 + R() * 3); } dirty(x, w, h, R, 20, 7, .4); },
  black(x, w, h) { x.fillStyle = '#050506'; x.fillRect(0, 0, w, h); },
  white(x, w, h, R) { x.fillStyle = '#c9c4b4'; x.fillRect(0, 0, w, h); dirty(x, w, h, R, 10, 4, .15); },
  glow(x, w, h) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); },
  books(x, w, h, R) { x.fillStyle = '#120d09'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) { let i = 1; while (i < w - 3) { const bw = 2 + R() * 4 | 0, bh = 10 + R() * 4; const cs = ['#5a231d', '#2c3f34', '#43392a', '#6a5a37', '#27324a', '#6d6a5e']; x.fillStyle = cs[R() * 6 | 0]; x.fillRect(i, j * 16 + 15 - bh, bw, bh); x.fillStyle = 'rgba(210,190,130,.4)'; x.fillRect(i, j * 16 + 6, bw, 1); i += bw + (R() < .12 ? 4 : 0.6); } x.fillStyle = '#3b2917'; x.fillRect(0, j * 16 + 14, w, 2); } dirty(x, w, h, R, 9, 3, .3); },
  files(x, w, h, R) { x.fillStyle = '#15130f'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) { let i = 1; while (i < w - 6) { x.fillStyle = ['#6d6349', '#575242', '#7a6c4a', '#4e4a40'][R() * 4 | 0]; x.fillRect(i, j * 16 + 2, 6, 12); x.fillStyle = '#b8ae90'; x.fillRect(i + 1, j * 16 + 4, 4, 4); i += 7; } x.fillStyle = '#4b514d'; x.fillRect(0, j * 16 + 14, w, 2); } dirty(x, w, h, R, 9, 3, .3); },
  window(x, w, h, R, lit) {
    x.fillStyle = '#4c3b28'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const px = 4 + i * (w / 2 - 2), py = 4 + j * (h / 2 - 2); const g = x.createLinearGradient(0, py, 0, py + h / 2); if (lit) { g.addColorStop(0, '#c99a4c'); g.addColorStop(1, '#8a5a24'); } else { g.addColorStop(0, '#1a2230'); g.addColorStop(1, '#2c3a4c'); } x.fillStyle = g; x.fillRect(px, py, w / 2 - 6, h / 2 - 6); }
    x.fillStyle = lit ? 'rgba(90,50,24,.55)' : 'rgba(120,130,140,.18)'; x.fillRect(4, 4, 9, h - 8); x.fillRect(w - 13, 4, 9, h - 8);
    if (!lit) { x.fillStyle = 'rgba(190,206,224,.5)'; for (let i = 0; i < 50; i++) { const e = R() < .5; x.fillRect(4 + R() * (w - 8), e ? h - 6 - R() * R() * 26 : 4 + R() * R() * 14, 1, 1); } }
    dirty(x, w, h, R, 8, 2, .2);
  },
  door(x, w, h, R, c = '#4d3a26') { const [r, g, b] = hex(c); x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(0,0,0,${R() * .16})`; x.fillRect(R() * w, 0, 1, h); } const pn = (a, b2, c2, d) => { x.fillStyle = css(r * .55, g * .55, b * .55); x.fillRect(a, b2, c2, d); x.fillStyle = css(r * 1.12, g * 1.12, b * 1.12); x.fillRect(a + 2, b2 + 2, c2 - 3, d - 3); }; pn(7, 8, w - 14, h * .36); pn(7, h * .52, w - 14, h * .4); x.fillStyle = '#8d8262'; x.fillRect(w - 9, h * .47, 5, 3); x.fillRect(w - 8, h * .47, 3, 9); dirty(x, w, h, R, 11, 4, .35); },
  metaldoor(x, w, h, R, c = '#46534f') { P.metal(x, w, h, R, c); x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeRect(3.5, 3.5, w - 7, h - 7); x.fillStyle = '#1b1d1b'; x.fillRect(w - 13, h * .46, 8, 4); for (const y of [8, h - 9]) for (let i = 7; i < w; i += 9) { x.fillStyle = '#23292a'; x.fillRect(i, y, 2, 2); } },
  facade(x, w, h, R, c = '#6e6a5c') { P.plaster(x, w, h, R, c); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(74,42,30,.75)'; const a = R() * w, b = R() * h * .6 + h * .3; for (let k = 0; k < 4; k++) x.fillRect(a + (k % 2) * 6, b + k * 3, 9, 2); } const g = x.createLinearGradient(0, h * .8, 0, h); g.addColorStop(0, 'rgba(20,20,22,0)'); g.addColorStop(1, 'rgba(20,20,22,.7)'); x.fillStyle = g; x.fillRect(0, 0, w, h); },
  tv(x, w, h) { const cs = ['#777', '#707028', '#287070', '#287028', '#702870', '#702828', '#282870']; cs.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 7, 0, w / 7 + 1, h * .7); }); x.fillStyle = '#111'; x.fillRect(0, h * .7, w, h * .3); x.fillStyle = '#ccc'; x.font = 'bold 9px monospace'; x.fillText('ČST', 22, h - 7); },
  grate(x, w, h) { x.clearRect(0, 0, w, h); x.fillStyle = '#2a2c2b'; for (let i = 0; i < w; i += 8) { x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 1); } },
  fence(x, w, h, R) { x.clearRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const k = 40 + R() * 24; x.fillStyle = css(k, k * .9, k * .8); const t = R() * 8; x.fillRect(i * w / 6 + 1, 6 + t, w / 6 - 3, h); x.fillStyle = '#aab4c2'; x.fillRect(i * w / 6 + 1, 5 + t, w / 6 - 3, 3); } x.fillStyle = '#2c2621'; x.fillRect(0, h * .35, w, 4); x.fillRect(0, h * .75, w, 4); },
  threads(x, w, h, R, c = '#b9a988') { x.clearRect(0, 0, w, h); const [r, g, b] = hex(c); for (let i = 0; i < 26; i++) { const k = .5 + R() * .6; x.strokeStyle = css(r * k, g * k, b * k); x.lineWidth = R() < .2 ? 2 : 1; x.beginPath(); x.moveTo(0, R() * h); x.quadraticCurveTo(w / 2, R() * h, w, R() * h); x.stroke(); } x.strokeStyle = '#8a1f1c'; x.lineWidth = 1; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, R() * h); x.lineTo(w, R() * h); x.stroke(); } },
  hair(x, w, h, R) { x.clearRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const k = .35 + R() * .6; x.strokeStyle = css(166 * k, 150 * k, 118 * k); const a = R() * w; x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo(a + (R() - .5) * 10, h / 2, a + (R() - .5) * 14, h * (.55 + R() * .45)); x.stroke(); } },
  grass(x, w, h, R) { x.clearRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.strokeStyle = R() < .3 ? '#8b939c' : '#4d4736'; const a = 6 + R() * (w - 12); x.beginPath(); x.moveTo(a, h); x.lineTo(a + (R() - .5) * 20, h * R() * .7); x.stroke(); } },
};

const DEF = { // name: [painter, w, h, ...args]
  plaster: ['plaster', 64, 64], plasterW: ['plaster', 64, 64, '#a19d8d'], ceil: ['plaster', 64, 64, '#6f6d62'], ceilD: ['planks', 64, 64, '#3a2b1c', 4],
  dado: ['dado', 64, 128], dadoB: ['dado', 64, 128, '#8c8d86', '#3f5566'], dadoR: ['dado', 64, 128, '#93876f', '#6a3b2c'], dadoY: ['dado', 64, 128, '#97917b', '#7a6533'],
  wpBrown: ['wallpaper', 64, 128], wpGreen: ['wallpaper', 64, 128, '#4c5742', '#76804f', '#2c3227'], wpRose: ['wallpaper', 64, 128, '#6f5450', '#94736a', '#432f2e'],
  planks: ['planks', 64, 64], planksD: ['planks', 64, 64, '#3b2a1b', 5], planksG: ['planks', 64, 64, '#55524a', 6], wood: ['wood', 64, 64], woodL: ['wood', 64, 64, '#76573a'], woodD: ['wood', 64, 64, '#2c1d12'],
  parquet: ['parquet', 64, 64], lino: ['lino', 64, 64], linoR: ['lino', 64, 64, '#5f3d30', '#4a4536'], tiles: ['tiles', 64, 64], tilesG: ['tiles', 64, 64, '#5f7a6c'], tilesF: ['tiles', 64, 64, '#6a5548', 3],
  brick: ['brick', 64, 64], brickD: ['brick', 64, 64, '#46302a'], concrete: ['concrete', 64, 64], concreteD: ['concrete', 64, 64, '#3c3b38'],
  metal: ['metal', 64, 64], metalG: ['metal', 64, 64, '#5a6a52'], metalD: ['metal', 64, 64, '#2b2d2d'], metalR: ['metal', 64, 64, '#6b2a20'], metalY: ['metal', 64, 64, '#7d6a2a'], metalB: ['metal', 64, 64, '#364a5c'], machine: ['machine', 64, 64],
  snow: ['snow', 64, 64], road: ['road', 64, 64], path: ['path', 64, 64], ice: ['ice', 64, 64], roof: ['roof', 64, 64],
  linen: ['linen', 64, 64], linenW: ['linen', 64, 64, '#b9b2a2'], flax: ['flax', 64, 64], cloth: ['cloth', 32, 32], clothW: ['cloth', 32, 32, '#a5a08f'], clothB: ['cloth', 32, 32, '#2b3648'], clothG: ['cloth', 32, 32, '#36402f'], clothK: ['cloth', 32, 32, '#1b1a1a'], check: ['cloth', 32, 32, '#a39c88', '#7a2a24'], carpet: ['carpet', 64, 128],
  bark: ['bark', 32, 64], spruce: ['spruce', 64, 64], coal: ['coal', 64, 64], dirt: ['dirt', 64, 64], black: ['black', 4, 4], white: ['white', 32, 32], glow: ['glow', 4, 4], books: ['books', 64, 64], files: ['files', 64, 64],
  win: ['window', 64, 64, false], winLit: ['window', 64, 64, true], door: ['door', 64, 128], doorG: ['door', 64, 128, '#4c5a4a'], doorW: ['door', 64, 128, '#8a8573'], doorR: ['door', 64, 128, '#572b20'], metaldoor: ['metaldoor', 64, 128], metaldoorR: ['metaldoor', 64, 128, '#6a3024'],
  facA: ['facade', 128, 128, '#7a735c'], facB: ['facade', 128, 128, '#6b6f6a'], facC: ['facade', 128, 128, '#7c5f4b'], facD: ['facade', 128, 128, '#5f6a58'], tv: ['tv', 64, 48],
  grate: ['grate', 32, 32, , true], fence: ['fence', 64, 64, , true], threads: ['threads', 64, 64, , true], threadsR: ['threads', 64, 64, '#7a2420', true], hair: ['hair', 64, 64, , true], grass: ['grass', 32, 32, , true],
};
const ALPHA = new Set(['grate', 'fence', 'threads', 'threadsR', 'hair', 'grass']);

export function tex(name) {
  if (cache.has(name)) return cache.get(name);
  const d = DEF[name]; if (!d) throw new Error('no texture ' + name);
  const [c, x] = canvas(d[1], d[2]);
  P[d[0]](x, d[1], d[2], rng(name), ...d.slice(3).filter(v => v !== undefined && v !== true));
  if (name === 'winLit') { x.clearRect(0, 0, 64, 64); P.window(x, 64, 64, rng(name), true); }
  const t = toTex(c, ALPHA.has(name)); cache.set(name, t); return t;
}
export function regTex(name, c, alpha = false) { if (!cache.has(name)) cache.set(name, toTex(c, alpha, true)); return name; }
export const hasTex = n => cache.has(n);

// ---- Czech signage. Lines auto-fit. Everything painted on set stays Czech whatever the UI language.
export function sign(text, o = {}) {
  const { w = 128, h = 64, bg = '#b5ad94', fg = '#1c1a17', border = fg, font = 'bold', face = 'Arial Narrow, Arial, sans-serif', pad = 6, seed = text, wear = .5, star = false } = o;
  const name = 'sign:' + text + w + h + bg + fg + star;
  if (cache.has(name)) return name;
  const [c, x] = canvas(w, h), R = rng(seed);
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (border) { x.strokeStyle = border; x.lineWidth = 2; x.strokeRect(3, 3, w - 6, h - 6); }
  const lines = text.split('\n'); let s = (h - pad * 2) / lines.length / 1.08;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg;
  x.font = `${font} ${s}px ${face}`; const mw = Math.max(...lines.map(l => x.measureText(l).width)); const avail = w - pad * 2 - (star ? h * .7 : 0);
  if (mw > avail) { s *= avail / mw; x.font = `${font} ${s}px ${face}`; }
  const ox = star ? h * .35 : 0;
  lines.forEach((l, i) => x.fillText(l, w / 2 + ox, h / 2 + (i - (lines.length - 1) / 2) * s * 1.12));
  if (star) { x.save(); x.translate(h * .42, h / 2); x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? h * .11 : h * .28; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore(); }
  dirty(x, w, h, R, 14, 6, wear);
  for (let i = 0; i < 12 * wear; i++) { x.fillStyle = `rgba(70,40,20,${R() * .5})`; x.fillRect(R() * w, R() < .5 ? R() * 5 : h - R() * 6, 2 + R() * 5, 2 + R() * 4); }
  return regTex(name, c);
}
export function paint(name, w, h, fn, alpha = false) { if (cache.has(name)) return name; const [c, x] = canvas(w, h); fn(x, w, h, rng(name)); return regTex(name, c, alpha); }
export { dirty, canvas, cracks, P as painters };
