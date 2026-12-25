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
let clean = false; // the walls and floors of the world are painted without marks; those are laid over them by place, so none comes back (see worldMat)
function dirty(x, w, h, R, grain = 14, blot = 5, dark = 0.18) {
  if (clean) blot = 0;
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
  if (clean) return;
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
    if (!clean) for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(150,142,120,${.35 * R()})`; x.fillRect(R() * w, h * (.55 + R() * .42), 2 + R() * 6, 1 + R() * 4); }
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
      x.fillStyle = 'rgba(8,5,3,.85)'; x.fillRect(i * pw, 0, 1, h); const s = clean ? 0 : R() * h; x.fillRect(i * pw, s, pw, 1);
      x.fillStyle = 'rgba(8,6,4,.9)'; x.fillRect(i * pw + 3, s + 2, 1, 1); x.fillRect(i * pw + pw - 3, s + 2, 1, 1);
    }
    dirty(x, w, h, R, 13, 5, .3);
  },
  wood(x, w, h, R, c = '#4a321d') { const [r, g, b] = hex(c); x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const k = .6 + R() * .7; x.fillStyle = css(r * k, g * k, b * k, .5); x.fillRect(0, R() * h, w, 1 + R() * 2); } dirty(x, w, h, R, 9, 3, .3); },
  parquet(x, w, h, R) { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = .6 + R() * .5, o = (i + j) % 2; x.fillStyle = css(98 * k, 66 * k, 38 * k); x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); x.fillStyle = 'rgba(12,7,3,.6)'; if (o) { x.fillRect(i * w / 8, j * h / 8 + h / 16, w / 8, 1); x.fillRect(i * w / 8, j * h / 8, w / 8, 1); } else { x.fillRect(i * w / 8 + w / 16, j * h / 8, 1, h / 8); x.fillRect(i * w / 8, j * h / 8, 1, h / 8); } } dirty(x, w, h, R, 12, 5, .35); },
  lino(x, w, h, R, a = '#5c5a48', b = '#494a3e') { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) { x.fillRect(i * w / 4, 0, 1, h); x.fillRect(0, i * h / 4, w, 1); } dirty(x, w, h, R, 13, 8, .4); },
  tiles(x, w, h, R, c = '#8e948a', n = 4) { const [r, g, b] = hex(c); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = .84 + R() * .2 - (R() < .07 ? .35 : 0); x.fillStyle = css(r * k, g * k, b * k); x.fillRect(i * w / n, j * h / n, w / n, h / n); } x.fillStyle = '#2f302b'; for (let i = 0; i < n; i++) { x.fillRect(i * w / n, 0, 1, h); x.fillRect(0, i * h / n, w, 1); } dirty(x, w, h, R, 9, 7, .42); },
  brick(x, w, h, R, c = '#5d3428') { x.fillStyle = '#2f2823'; x.fillRect(0, 0, w, h); const [r, g, b] = hex(c), rh = h / 8; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const k = .65 + R() * .55; x.fillStyle = css(r * k, g * k, b * k); x.fillRect(i * w / 4 + (j % 2 ? w / 8 : 0) + 1, j * rh + 1, w / 4 - 1, rh - 1); } dirty(x, w, h, R, 16, 6, .4); },
  concrete(x, w, h, R, c = '#5b5a55') { x.fillStyle = c; x.fillRect(0, 0, w, h); cracks(x, w, h, R, 4); dirty(x, w, h, R, 20, 9, .35); if (!clean) for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(20,18,14,${.25 * R()})`; x.fillRect(R() * w, 0, 1 + R() * 3, h); } },
  metal(x, w, h, R, c = '#4b524e') { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(96,48,20,${.5 * R()})`; x.fillRect(R() * w, R() * h, 1 + R() * 7, 1 + R() * 9); } x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 0, w, 1); x.fillRect(0, 0, 1, h); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, h - 1, w, 1); x.fillRect(w - 1, 0, 1, h); dirty(x, w, h, R, 12, 5, .3); },
  machine(x, w, h, R) { P.metal(x, w, h, R, '#3f5148'); x.fillStyle = '#1a1f1c'; for (let i = 0; i < 4; i++) x.fillRect(6 + i * 15, 22, 9, 26); x.fillStyle = '#8a7a2a'; x.fillRect(4, 6, 22, 7); x.fillStyle = '#7b1f18'; x.fillRect(50, 7, 5, 5); dirty(x, w, h, R, 8, 3, .3); },
  snow(x, w, h, R) { x.fillStyle = '#9aa5b4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = R() < .5 ? 'rgba(200,212,226,.35)' : 'rgba(90,102,126,.25)'; x.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 2); } dirty(x, w, h, R, 14, 6, .08); },
  road(x, w, h, R) { P.snow(x, w, h, R); for (const tx of [.2, .72]) { x.fillStyle = 'rgba(52,54,60,.55)'; x.fillRect(tx * w, 0, w * .11, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(30,30,34,${R() * .5})`; x.fillRect(tx * w + R() * w * .1, R() * h, 2, 2); } } x.save(); x.beginPath(); x.rect(w * .16, 0, w * .7, h); x.clip(); dirty(x, w, h, R, 9, 5, .13); x.restore(); },
  path(x, w, h, R) { P.snow(x, w, h, R); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(56,58,66,${.2 + R() * .35})`; x.fillRect(R() * w, R() * h, 3 + R() * 5, 2 + R() * 3); } dirty(x, w, h, R, 14, 6, .22); },
  ice(x, w, h, R) { x.fillStyle = '#4b6070'; x.fillRect(0, 0, w, h); cracks(x, w, h, R, 9, 'rgba(180,205,220,.5)'); if (!clean) for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(160,180,196,.25)'; x.fillRect(R() * w, R() * h, 10 + R() * 20, 4 + R() * 6); } dirty(x, w, h, R, 12, 7, .4); },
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
  // stiles and rails with their own grain, four sunk panels with a lit and a shaded edge, paint rubbed off round the handle and kicked off below
  door(x, w, h, R, c = '#4d3a26') {
    const [r, g, b] = hex(c), u = w / 64, T = (k, a = 1) => css(r * k, g * k, b * k, a), grain = (px, py, pw, ph, up) => { x.fillStyle = T(.94 + R() * .14); x.fillRect(px, py, pw, ph); for (let i = 0; i < (up ? pw : ph) * .9; i++) { x.fillStyle = R() < .6 ? `rgba(0,0,0,${R() * .2})` : `rgba(255,235,200,${R() * .07})`; up ? x.fillRect(px + R() * pw, py, 1, ph) : x.fillRect(px, py + R() * ph, pw, 1); } };
    const S = 9 * u, M = 6 * u, rails = [0, h * .055, h * .36, h * .44, h * .56, h * .9]; grain(0, 0, w, h, true); for (const [a, k] of [[0, rails[1]], [rails[2], h * .08], [h * .53, h * .05], [rails[5], h * .1]]) grain(S, a, w - 2 * S, k, false);
    const pn = (px, py, pw, ph) => { x.fillStyle = T(.3); x.fillRect(px, py, pw, ph); grain(px + u, py + u, pw - 2 * u, ph - 2 * u, true); x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(px + u, py + u, pw - 2 * u, 2 * u); x.fillRect(px + u, py + u, 2 * u, ph - 2 * u); x.fillStyle = 'rgba(255,240,210,.2)'; x.fillRect(px + 2 * u, py + ph - 2.5 * u, pw - 3 * u, 1.5 * u); x.fillRect(px + pw - 2.5 * u, py + 2 * u, 1.5 * u, ph - 3 * u); const i = 5 * u; x.fillStyle = T(1.16, .8); x.fillRect(px + i, py + i, pw - 2 * i, u); x.fillRect(px + i, py + i, u, ph - 2 * i); x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(px + i, py + ph - i - u, pw - 2 * i, u); x.fillRect(px + pw - i - u, py + i, u, ph - 2 * i); };
    const pw = (w - 2 * S - M) / 2; for (const px of [S, S + pw + M]) { pn(px, rails[1], pw, rails[2] - rails[1]); pn(px, h * .58, pw, h * .32); }
    x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(S - 1, h * .44, 1, h * .09); x.fillRect(w - S, h * .44, 1, h * .09); x.fillStyle = T(.72); x.fillRect(S, h * .5, w - 2 * S, 1);
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(178,150,108,${.12 + R() * .3})`; x.fillRect(w - (3 + R() * 9) * u, h * (.42 + R() * .2), (1 + R() * 2) * u, (1 + R() * 3) * u); } for (let i = 0; i < 40; i++) { x.fillStyle = R() < .5 ? `rgba(168,142,104,${R() * .4})` : `rgba(12,9,6,${R() * .55})`; x.fillRect(R() * w, h * (.95 + R() * .05), (1 + R() * 5) * u, (1 + R() * 2) * u); }
    { const k = x.createLinearGradient(0, h * .86, 0, h); k.addColorStop(0, 'rgba(10,7,5,0)'); k.addColorStop(1, 'rgba(10,7,5,.55)'); x.fillStyle = k; x.fillRect(0, h * .86, w, h * .14); } for (const y of [.1, .86]) { x.fillStyle = '#3a3934'; x.fillRect(0, h * y, 3 * u, 9 * u); x.fillStyle = '#6b675c'; x.fillRect(0, h * y, u, 9 * u); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(w - 8.4 * u, h * .445, 5.4 * u, 17 * u); x.fillStyle = '#7d7148'; x.fillRect(w - 9 * u, h * .44, 5 * u, 17 * u); x.fillStyle = '#b3a269'; x.fillRect(w - 9 * u, h * .44, 5 * u, u); x.fillRect(w - 9 * u, h * .44, u, 17 * u); x.fillStyle = '#0b0a08'; x.fillRect(w - 7 * u, h * .44 + 11 * u, u, 3 * u); dirty(x, w, h, R, 9, 4, .3); },
  // sheet steel on a frame of angle iron: rivets, a diagonal brace, rust running down from every joint
  metaldoor(x, w, h, R, c = '#46534f', wheel = 0) { // `wheel`: no handle and no keyhole, in the middle a flange with a square hole for a handwheel
    const u = w / 64, [r, g, b] = hex(c), T = k => css(r * k, g * k, b * k); P.metal(x, w, h, R, c); for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(0,0,0,${R() * .1})`; x.fillRect(R() * w, 0, 1, h); }
    const bar = (px, py, pw, ph) => { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(px + u, py + u, pw + u, ph + u); x.fillStyle = T(1.12); x.fillRect(px, py, pw, ph); x.fillStyle = T(1.5); x.fillRect(px, py, pw, u); x.fillRect(px, py, u, ph); x.fillStyle = T(.6); x.fillRect(px, py + ph - u, pw, u); x.fillRect(px + pw - u, py, u, ph); };
    x.save(); x.beginPath(); x.rect(6 * u, h * .53, w - 12 * u, h * .4); x.clip(); x.lineWidth = 7 * u; x.strokeStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.moveTo(0, h * .95); x.lineTo(w, h * .54); x.stroke(); x.lineWidth = 5 * u; x.strokeStyle = T(1.18); x.beginPath(); x.moveTo(0, h * .94); x.lineTo(w, h * .53); x.stroke(); x.restore();
    bar(0, 0, w - u, 7 * u); bar(0, h - 9 * u, w - u, 8 * u); bar(0, 0, 7 * u, h); bar(w - 8 * u, 0, 7 * u, h); bar(6 * u, h * .47, w - 13 * u, 7 * u);
    const rv = (px, py) => { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(px, py, 2.4 * u, 2.4 * u); x.fillStyle = T(1.75); x.fillRect(px, py, 1.4 * u, 1.4 * u); if (R() < .55) { const l = (6 + R() * 22) * u, k = x.createLinearGradient(0, py, 0, py + l); k.addColorStop(0, 'rgba(120,58,24,.6)'); k.addColorStop(1, 'rgba(120,58,24,0)'); x.fillStyle = k; x.fillRect(px, py + 2 * u, (1 + R() * 2) * u, l); } };
    for (let i = 0; i < 6; i++) for (const y of [2.4 * u, h * .47 + 2.4 * u, h - 6 * u]) rv((3 + i * 10.6) * u, y); for (let j = 1; j < 11; j++) for (const px of [2.4 * u, w - 5.6 * u]) rv(px, j * h / 11);
    if (wheel) { const cx = w / 2, cy = h * .5, disc = (r, f, a = 0, q = 0) => { x.fillStyle = f; x.beginPath(); x.arc(cx + a, cy + q, r, 0, 7); x.fill(); };
      for (let i = 0; i < 90; i++) { const a = R() * 6.3, r = (23 + R() * 5) * u; x.fillStyle = `rgba(${R() < .6 ? '190,180,165' : '20,14,10'},${.12 + R() * .22})`; x.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, (1 + R() * 2) * u, u); } // the ring where the wheel and the hands on it wore the paint
      disc(14.5 * u, 'rgba(0,0,0,.55)', u, u); disc(14 * u, T(.62)); disc(13 * u, '#6e716a'); disc(12.4 * u, '#565a55'); for (let i = 0; i < 6; i++) { const a = i * 1.0472, px = cx + Math.cos(a) * 10 * u, py = cy + Math.sin(a) * 10 * u; x.fillStyle = '#1a1b19'; x.fillRect(px - 1.2 * u, py - 1.2 * u, 3 * u, 3 * u); x.fillStyle = '#a5a698'; x.fillRect(px - 1.2 * u, py - 1.2 * u, 2 * u, 2 * u); }
      disc(7 * u, '#8f9188'); disc(6 * u, '#3a3c39'); x.fillStyle = '#030303'; x.fillRect(cx - 3.6 * u, cy - 3.6 * u, 7.2 * u, 7.2 * u); }
    else { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(w - 10 * u, h * .435, 7 * u, 19 * u); x.fillStyle = '#6e716a'; x.fillRect(w - 11 * u, h * .43, 7 * u, 19 * u); x.fillStyle = '#9b9d93'; x.fillRect(w - 11 * u, h * .43, 7 * u, u); x.fillStyle = '#070707'; x.fillRect(w - 8.5 * u, h * .43 + 13 * u, 2 * u, 4 * u); }
    { const k = x.createLinearGradient(0, h * .84, 0, h); k.addColorStop(0, 'rgba(60,28,12,0)'); k.addColorStop(1, 'rgba(48,22,10,.6)'); x.fillStyle = k; x.fillRect(0, h * .84, w, h * .16); } dirty(x, w, h, R, 9, 5, .3); },
  // one stair, seen from above: poured stone, hollowed in the middle by boots, an iron nosing at the front edge (bottom of the picture)
  tread(x, w, h, R) { P.concrete(x, w, h, R, '#6d6a60'); const n = h * .2; for (let i = 0; i < 260; i++) { const k = 50 + R() * 110; x.fillStyle = css(k, k * .97, k * .88, .3); x.fillRect(R() * w, R() * (h - n), 1 + R() * 2, 1 + R()); } const k = x.createLinearGradient(0, 0, w, 0); k.addColorStop(0, 'rgba(10,9,7,.5)'); k.addColorStop(.28, 'rgba(190,182,160,.12)'); k.addColorStop(.5, 'rgba(205,196,172,.24)'); k.addColorStop(.72, 'rgba(190,182,160,.12)'); k.addColorStop(1, 'rgba(10,9,7,.5)'); x.fillStyle = k; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(8,7,6,.5)'; x.fillRect(0, 0, w, h * .1); x.fillStyle = '#3d3f3c'; x.fillRect(0, h - n, w, n); x.fillStyle = '#8b8c82'; x.fillRect(0, h - n, w, 1); for (let i = 1; i < w; i += 4) { x.fillStyle = '#5f625c'; x.fillRect(i, h - n + 2, 2, n - 3); } x.fillStyle = '#a5a698'; x.fillRect(w * .25, h - 1, w * .5, 1); dirty(x, w, h, R, 12, 4, .3); },
  riser(x, w, h, R) { P.concrete(x, w, h, R, '#57544c'); x.fillStyle = '#8b8c82'; x.fillRect(0, 0, w, 2); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 2, w, 3); for (let i = 0; i < 26; i++) { x.fillStyle = R() < .6 ? `rgba(10,9,8,${R() * .5})` : `rgba(150,144,126,${R() * .3})`; x.fillRect(w * (.15 + R() * .7), h * (.25 + R() * .6), 2 + R() * 9, 1 + R() * 2); } const k = x.createLinearGradient(0, h * .6, 0, h); k.addColorStop(0, 'rgba(8,7,6,0)'); k.addColorStop(1, 'rgba(8,7,6,.7)'); x.fillStyle = k; x.fillRect(0, h * .6, w, h * .4); dirty(x, w, h, R, 10, 3, .3); },
  // freight lift: two sliding halves, ribs, a strip of wired glass, no handle
  liftdoor(x, w, h, R, c = '#46534f') { P.metal(x, w, h, R, c); for (let j = 10; j < h - 8; j += 9) { x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(4, j, w - 8, 2); x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(4, j + 2, w - 8, 1); } for (const a of [w * .25 - 6, w * .75 - 6]) { x.fillStyle = '#161a1b'; x.fillRect(a, h * .2, 12, 26); x.fillStyle = '#59645f'; for (let k = 0; k < 26; k += 5) x.fillRect(a, h * .2 + k, 12, 1); x.fillRect(a + 4, h * .2, 1, 26); x.fillRect(a + 8, h * .2, 1, 26); } x.fillStyle = '#0b0c0c'; x.fillRect(w / 2 - 1, 0, 2, h); for (let i = 0; i < w; i += 8) { x.fillStyle = i % 16 ? '#1a1812' : '#8a7426'; x.fillRect(i, h - 7, 8, 5); } dirty(x, w, h, R, 9, 3, .3); },
  facade(x, w, h, R, c = '#6e6a5c') { P.plaster(x, w, h, R, c); if (!clean) for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(74,42,30,.75)'; const a = R() * w, b = R() * h * .6 + h * .3; for (let k = 0; k < 4; k++) x.fillRect(a + (k % 2) * 6, b + k * 3, 9, 2); } const g = x.createLinearGradient(0, h * .8, 0, h); g.addColorStop(0, 'rgba(20,20,22,0)'); g.addColorStop(1, 'rgba(20,20,22,.7)'); x.fillStyle = g; x.fillRect(0, 0, w, h); },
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
  win: ['window', 64, 64, false], winLit: ['window', 64, 64, true], door: ['door', 128, 256], doorG: ['door', 128, 256, '#4c5a4a'], doorW: ['door', 128, 256, '#8a8573'], doorR: ['door', 128, 256, '#572b20'], metaldoor: ['metaldoor', 128, 256], metaldoorR: ['metaldoor', 128, 256, '#6a3024'], metaldoorW: ['metaldoor', 128, 256, '#6a3024', 1], tread: ['tread', 128, 32], riser: ['riser', 128, 32], liftdoor: ['liftdoor', 128, 128],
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
// ---- what makes one place differ from the next. grid: elements that may trade places (bricks, boards, tiles); marks: which rows of the sheet below may land here, and how often
const LAY = {
  plaster: { shift: [1, 1], marks: [0, 0, 2, 2, 3], often: .42 }, concrete: { shift: [1, 1], marks: [0, 0, 2], often: .6 }, white: { shift: [1, 1] }, dado: { shift: [1, 0], marks: [0, 0, 0, 1, 2, 3, 4, 4], often: .5 }, facade: { shift: [1, 0], marks: [0, 0, 1, 2, 3, 3], often: .55 },
  wallpaper: { marks: [2, 3, 4], often: .32 }, planks: { boards: 1, marks: [2, 4], often: .25, flat: 1 }, parquet: { grid: [8, 8], even: 1, marks: [2, 4], often: .22, flat: 1 }, lino: { grid: [4, 4], even: 1, marks: [2, 4], often: .3, flat: 1 }, tiles: { grid: [4, 4], marks: [0, 3], often: .16 },
  brick: { grid: [4, 8], bond: 1, marks: [2, 3], often: .28 }, snow: { shift: [1, 1] }, roof: { shift: [1, 1] }, path: { shift: [1, 1] }, dirt: { shift: [1, 1] }, coal: { shift: [1, 1] }, road: { shift: [0, 1] }, ice: { shift: [1, 1], marks: [5], often: .95, twice: 1 },
  wood: { shift: [0, 1] }, metal: { marks: [3], often: .3 }, machine: {}, linen: {}, flax: {}, bark: {},
};
export function layOf(name) { const d = DEF[name], l = d && LAY[d[0]]; if (!l) return null; const n = d[0] === 'planks' ? d[4] || 5 : d[0] === 'tiles' ? d[4] || 4 : 0; return { ...l, size: [d[1], d[2]], grid: l.boards ? [n, 1] : n ? [n, n] : l.grid }; }
export function cleanTex(name) { const k = 'clean:' + name; if (cache.has(k)) return cache.get(k); const d = DEF[name], [c, x] = canvas(d[1], d[2]); clean = true; try { P[d[0]](x, d[1], d[2], rng(name), ...d.slice(3).filter(v => v !== undefined && v !== true)); } finally { clean = false; } const t = toTex(c); cache.set(k, t); return t; }
// the sheet of marks: 6 rows of 8, none touches its edge. 0 cracks, 1 fallen plaster with brick, 2 damp, 3 running water, 4 chips and scuffs, 5 cracked ice
export const MARKS = [8, 6];
export function marksTex() {
  if (cache.has('marks')) return cache.get('marks'); const N = 64, [c, x] = canvas(N * 8, N * 6), R = rng('marks');
  const crack = (px, py, a, len, w, col) => { let q = [px, py]; for (let k = 0; k < len; k++) { a += (R() - .5) * 1.1; const n = [q[0] + Math.cos(a) * (2 + R() * 3), q[1] + Math.sin(a) * (2 + R() * 3)]; if (n[0] < 5 || n[1] < 5 || n[0] > 59 || n[1] > 59) break; x.strokeStyle = col(1 - k / len * .7); x.lineWidth = w; x.beginPath(); x.moveTo(...q); x.lineTo(...n); x.stroke(); q = n; if (len > 7 && R() < .16) crack(q[0], q[1], a + (R() < .5 ? 1 : -1) * (.5 + R() * .7), len * .5 | 0, 1, col); } };
  const blob = (cx, cy, r, f) => { const k = [0, 1, 2, 3].map(() => R() * 6.3); for (let j = 6; j < 58; j++) for (let i = 6; i < 58; i++) { const a = Math.atan2(j - cy, i - cx), e = r * (1 + .28 * Math.sin(a * 2 + k[0]) + .17 * Math.sin(a * 3 + k[1]) + .1 * Math.sin(a * 7 + k[2])), d = Math.hypot(i - cx, j - cy) / e; if (d < 1) f(i, j, d); } };
  for (let r = 0; r < 6; r++) for (let n = 0; n < 8; n++) {
    x.save(); x.translate(n * N, r * N); const dark = m => v => `rgba(18,14,10,${m * v})`;
    if (r === 0) crack(14 + R() * 36, 10 + R() * 14, 1.57 + (R() - .5) * 1.6, 9 + R() * 14 | 0, R() < .3 ? 2 : 1, dark(.62));
    if (r === 1) { if (n < 4) { blob(32, 32, 9 + R() * 11, (i, j, d) => { const row = j >> 2, m = (i + (row & 1) * 4) % 8 === 0 || j % 4 === 0, k = .8 + ((row * 7 + ((i + (row & 1) * 4) >> 3) * 13) % 5) * .09; x.fillStyle = d > .9 ? 'rgba(120,112,96,.45)' : m ? 'rgba(52,44,38,.95)' : `rgba(${98 * k | 0},${56 * k | 0},${42 * k | 0},.95)`; x.fillRect(i, j, 1, 1); }); } crack(24 + R() * 16, 26 + R() * 12, R() * 6.3, 12, 1, dark(.55)); }
    if (r === 2) { const q = .16 + R() * .22; blob(32, 32, 11 + R() * 12, (i, j, d) => { x.fillStyle = `rgba(22,17,10,${q * (d > .86 ? 1.1 : 1 - d * .45) * (.8 + R() * .4)})`; x.fillRect(i, j, 1, 1); }); }
    if (r === 3) for (let k = 2 + R() * 5 | 0; k--;) { const px = 12 + R() * 40 | 0, l = 14 + R() * 36, w = 1 + R() * 3 | 0, m = .14 + R() * .22, rust = R() < .3; for (let j = 0; j < l; j++) { x.fillStyle = rust ? `rgba(74,40,18,${m * (1 - j / l)})` : `rgba(16,14,11,${m * (1 - j / l)})`; x.fillRect(px + (Math.sin(j * .35 + k) * .6 | 0), 7 + j, w, 1); } }
    if (r === 4) for (let k = 3 + R() * 8 | 0; k--;) { const s = R() < .6; x.fillStyle = s ? `rgba(164,156,134,${.25 + R() * .4})` : `rgba(18,15,12,${.2 + R() * .3})`; const px = 9 + R() * 34 | 0, py = 11 + R() * 40 | 0; if (s) for (let q = 2 + R() * 6 | 0; q--;) x.fillRect(px + R() * 4 | 0, py + R() * 4 | 0, 1 + R() * 2 | 0, 1 + R() * 2 | 0); else x.fillRect(px, py, 4 + R() * 12 | 0, 1); }
    if (r === 5) for (let k = 2 + R() * 3 | 0, a = R() * 6.3; k--; a += 1.3 + R()) crack(32, 32, a, 18, 1, v => `rgba(190,212,226,${.55 * v})`);
    x.restore();
  }
  const t = toTex(c); t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; cache.set('marks', t); return t;
}
// soft large patches of lighter and darker, sampled at two scales that never meet
export function patchTex() { if (cache.has('patch')) return cache.get('patch'); const N = 64, R = rng('patch'), a = new Float32Array(N * N); for (const [g, m] of [[8, 1], [16, .6], [32, .35]]) { const v = [...Array(g * g)].map(R); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = i * g / N, r = j * g / N, i0 = s | 0, j0 = r | 0, f = t => t * t * (3 - 2 * t), u = f(s - i0), w = f(r - j0), q = (p, o) => v[(o % g) * g + p % g]; a[j * N + i] += m * ((q(i0, j0) * (1 - u) + q(i0 + 1, j0) * u) * (1 - w) + (q(i0, j0 + 1) * (1 - u) + q(i0 + 1, j0 + 1) * u) * w); } } let lo = 9, hi = 0; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const d = new Uint8Array(N * N * 4); a.forEach((v, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = (v - lo) / (hi - lo) * 255; d[i * 4 + 3] = 255; }); const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; cache.set('patch', t); return t; }
export function regTex(name, c, alpha = false) { if (!cache.has(name)) cache.set(name, toTex(c, alpha, true)); return name; }
export const hasTex = n => cache.has(n);

// ---- Czech signage. Lines auto-fit. Everything painted on set stays Czech whatever the UI language.
export function sign(text, o = {}) {
  const { w = 128, h = 64, bg = '#b5ad94', fg = '#1c1a17', border = fg, font = 'bold', face = 'Arial Narrow, Arial, sans-serif', pad = 6, seed = text, wear = .5, star = false, dial = 0 } = o; // dial: the words stand this part of the width apart, a little higher, with room for a pointer below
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
  if (dial) { const q = text.split(' '); x.font = `${font} ${h * .56}px ${face}`; q.forEach((l, i) => x.fillText(l, w * (.5 + (i - (q.length - 1) / 2) * dial), h * .42)); } else lines.forEach((l, i) => x.fillText(l, w / 2 + ox, h / 2 + (i - (lines.length - 1) / 2) * s * 1.12));
  if (star) { x.save(); x.translate(h * .42, h / 2); x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? h * .11 : h * .28; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore(); }
  dirty(x, w, h, R, 14, 6, wear);
  for (let i = 0; i < 12 * wear; i++) { x.fillStyle = `rgba(70,40,20,${R() * .5})`; x.fillRect(R() * w, R() < .5 ? R() * 5 : h - R() * 6, 2 + R() * 5, 2 + R() * 4); }
  return regTex(name, c);
}
// Yarn strung across a wall, w x h metres, painted whole for its place: nails, sagging strands between them, fans out of a knot, loose ends. Never tiled.
export const yarn = (w, h, seed, { thick = 1, red = .09 } = {}) => paint(`yarn:${w.toFixed(2)}x${h.toFixed(2)}:${seed}`, Math.round(w * 96), Math.round(h * 96), (x, W, H, R) => {
  const M = 96, pin = [], n = Math.round((7 + w * h * 3.2) * thick), col = () => { if (R() < red) return R() < .5 ? '#8a1f1c' : '#6b1a18'; const k = .5 + R() * .62; return css(185 * k, 169 * k, 136 * k); };
  for (let i = 0; i < n; i++) { const e = R(); pin.push(e < .3 ? [1 + R() * W * .06, R() * H * .92] : e < .6 ? [W - 1 - R() * W * .06, R() * H * .92] : e < .8 ? [R() * W, 1 + R() * H * .08] : [W * (.06 + R() * .88), H * (.08 + R() * .84)]); }
  const strand = (a, b, sag, c, lw) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(a[0], a[1]); const mx = a[0] + (b[0] - a[0]) * (.35 + R() * .3), my = Math.min(H - 1, (a[1] + b[1]) / 2 + sag * 2); x.quadraticCurveTo(mx, my, b[0], b[1]); x.stroke(); };
  const any = () => pin[Math.floor(R() * pin.length)], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let i = 0; i < n * 2.1; i++) { const a = any(), b = any(), l = len(a, b); if (l < M * .3 || l > M * 2.6) continue; const taut = R() < .55; strand(a, b, taut ? l * .015 : l * (.06 + R() * .2), col(), R() < .14 ? 2 : 1); if (R() < .3) strand([a[0], a[1] + 1], [b[0], b[1] + 2], l * (.04 + R() * .12), col(), 1); }
  for (let k = 0; k < Math.max(1, Math.round(w * .8)); k++) { const a = any(), dir = R() * 6.28, m = 5 + Math.floor(R() * 7); for (let i = 0; i < m; i++) { const t = dir + (i / m - .5) * (.9 + R() * .5), l = M * (.5 + R() * .9), b = [clamp(a[0] + Math.cos(t) * l, 1, W - 1), clamp(a[1] + Math.sin(t) * l, 1, H - 1)]; strand(a, b, l * .03 * R(), col(), 1); } }
  for (let i = 0; i < n * .7; i++) { const a = any(), l = M * (.12 + R() * .55); x.strokeStyle = col(); x.lineWidth = 1; x.beginPath(); x.moveTo(a[0], a[1]); x.bezierCurveTo(a[0] + (R() - .5) * 9, a[1] + l * .4, a[0] + (R() - .5) * 16, a[1] + l * .7, a[0] + (R() - .5) * 14, Math.min(H, a[1] + l)); x.stroke(); }
  for (const a of pin) if (R() < .6) { x.fillStyle = '#3a3128'; x.fillRect(a[0] - 1, a[1] - 1, 3, 3); x.fillStyle = '#a3957a'; x.fillRect(a[0] - 1, a[1], 3, 1); }
}, true);
// Warp of a spinning frame: every spindle its own thread, some slack, some snapped, one side of a frame per picture.
export const warp = (len, seed) => paint(`warp:${len}:${seed}`, Math.round(len * 96), 54, (x, W, H, R) => {
  const n = Math.round(len * 3), p = i => (.2 + i / 3) * 96, col = () => { const k = .55 + R() * .55; return R() < .05 ? '#8a1f1c' : css(185 * k, 169 * k, 136 * k); };
  for (let i = 0; i < n; i++) for (let q = 0; q < 2; q++) { const a = p(i) + (R() - .5) * 7, b = p(i) + (R() - .5) * 5, z = R(); x.strokeStyle = col(); x.lineWidth = 1; x.beginPath(); x.moveTo(a, 0); if (z < .72) x.lineTo(b, H); else if (z < .86) x.quadraticCurveTo(a + (R() - .5) * 26, H * .7, b, H); else x.bezierCurveTo(a, H * .3, a + (R() - .5) * 12, H * .4, a + (R() - .5) * 18, H * (.45 + R() * .45)); x.stroke(); }
  for (let i = 0; i < len * .8; i++) { const a = R() * W, l = 40 + R() * 130; x.strokeStyle = col(); x.beginPath(); x.moveTo(a, R() * 14); x.quadraticCurveTo(a + l / 2, 24 + R() * 28, Math.min(W, a + l), R() * 20); x.stroke(); }
}, true);
export function paint(name, w, h, fn, alpha = false) { if (cache.has(name)) return name; const [c, x] = canvas(w, h); fn(x, w, h, rng(name)); return regTex(name, c, alpha); }
export { dirty, canvas, cracks, P as painters };
