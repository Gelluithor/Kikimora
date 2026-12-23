// Turns the official portraits (free photographs, see README) into pixel art of 16 tones: node tools/faces.mjs <folder with husak.jpg, brezhnev.jpg, gottwald.jpg, lenin.jpg>
import fs from 'node:fs'; import { launch, SHOT } from './lib.mjs';
const dir = process.argv[2], W = 60, H = 78, CROP = { husak: [.04, 0, .92], brezhnev: [.12, 0, .8], gottwald: [.08, .02, .86], lenin: [.1, .02, .8] }; // x, y, width as parts of the photo's width
const b = await launch(), p = await b.newPage(); const out = {};
for (const [n, c] of Object.entries(CROP)) out[n] = await p.evaluate(async ([src, c, W, H]) => {
  const im = new Image(); im.src = src; await im.decode(); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; const w = im.width * c[2], h = w * H / W; x.fillStyle = '#777'; x.fillRect(0, 0, W, H); x.drawImage(im, im.width * c[0], im.height * c[1], w, Math.min(h, im.height * (1 - c[1])), 0, 0, W, H * Math.min(1, im.height * (1 - c[1]) / h));
  const d = x.getImageData(0, 0, W, H).data, g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  const s = g.map((v, i) => { const X = i % W, Y = i / W | 0; let q = 0, k = 0; for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) { const u = X + a, w = Y + e; if (u >= 0 && w >= 0 && u < W && w < H) { q += g[w * W + u]; k++; } } return v + (v - q / k) * 1.1; }); // the edges back, so eyes and glasses survive the size
  const l = [...s].sort((a, b) => a - b), lo = l[l.length * .02 | 0], hi = l[l.length * .985 | 0]; let t = ''; for (let i = 0; i < s.length; i++) { const bay = [[0, 2], [3, 1]][(i / W | 0) % 2][i % W % 2] / 4 - .375; t += Math.max(0, Math.min(15, Math.round(Math.pow(Math.max(0, Math.min(1, (s[i] - lo) / (hi - lo))), .92) * 15 + bay * .7))).toString(16); } return t;
}, ['data:image/jpeg;base64,' + fs.readFileSync(`${dir}/${n}.jpg`).toString('base64'), c, W, H]);
fs.writeFileSync(new URL('../src/core/faces.js', import.meta.url), `// Pixel art made from official portraits by tools/faces.mjs; one hexadecimal digit is one tone. Sources and licences are in README.\nexport const FW = ${W}, FH = ${H};\nexport const FACES = ${JSON.stringify(out)};\n`);
await b.close();
