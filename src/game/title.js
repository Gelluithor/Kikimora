// The wordmark is wound, not written: every letter is dozens of passes of thread round the same strokes.
import { rng } from '../core/util.js';
const G = { K: [[[0, 0], [0, 1]], [[.62, 0], [.02, .55]], [[.16, .45], [.66, 1]]], I: [[[.1, 0], [.1, 1]]], M: [[[0, 1], [.02, 0]], [[.02, 0], [.38, .62]], [[.38, .62], [.74, 0]], [[.74, 0], [.76, 1]]], O: [[[.34, 0], [.02, .28], [.02, .72], [.34, 1], [.66, .72], [.66, .28], [.34, 0]]], R: [[[0, 1], [0, 0]], [[0, 0], [.5, .06], [.56, .3], [.44, .5], [.02, .54]], [[.2, .52], [.62, 1]]], A: [[[0, 1], [.34, 0]], [[.34, 0], [.68, 1]], [[.13, .66], [.56, .66]]] }, W = { K: .84, I: .4, M: .98, O: .88, R: .82, A: .84 };
// o.word: a part of the name, o.gap: extra space between letters (of their height), o.bold: thicker thread, o.thread 0: without the red one, o.tail: how low it hangs; all for the small logo in two lines
export function drawTitle(c, o = {}) {
  const x = c.getContext('2d'), R = rng(o.seed || 'kiki9'), word = o.word || 'KIKIMORA', gap = o.gap || 0, bold = o.bold || 1, H = c.height * (o.size || .54), top = c.height * (o.top || .16), tw = ([...word].reduce((a, l) => a + W[l], 0) + gap * (word.length - 1)) * H * .86, k = Math.min(1, c.width * .92 / tw), h = H * k; let px = (c.width - tw * k) / 2; x.clearRect(0, 0, c.width, c.height); x.lineCap = 'round'; const ends = [];
  for (const l of word) {
    for (const s of G[l]) for (let p = 0; p < 26; p++) { const v = .35 + R() * .65; x.strokeStyle = o.mono ? `rgba(255,255,255,${.35 + v * .6})` : `rgba(${214 * v | 0},${200 * v | 0},${170 * v | 0},${.5 + R() * .5})`; x.lineWidth = (R() < .15 ? 2.6 : 1.3) * bold * c.height / 300; const j = () => (R() - .5) * h * .085; x.beginPath(); s.forEach(([a, b], i) => { const X = px + a * h * .86 + j(), Y = top + b * h + j() * 1.2; i ? x.quadraticCurveTo(X + j() * 1.4, Y + j() * 1.4, X, Y) : x.moveTo(X, Y); }); x.stroke(); }
    if (R() < .8) ends.push([px + h * .3 * W[l], top + h * (.9 + R() * .1)]); px += (W[l] + gap) * h * .86;
  }
  for (const [a, b] of ends) { x.strokeStyle = o.mono ? 'rgba(255,255,255,.6)' : 'rgba(190,176,146,.7)'; x.lineWidth = c.height / 300; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + (R() - .5) * 20, b + h * .2, a + (R() - .5) * 30, b + h * (.15 + R() * .4)); x.stroke(); }
  if (o.thread === 0) return;
  // one red thread goes through the whole name
  x.strokeStyle = '#b3241d'; x.lineWidth = 2.6 * bold * c.height / 300; x.beginPath(); const x0 = (c.width - tw * k) / 2; x.moveTo(x0 - h * .1, top + h * .62); for (let i = 1; i <= 12; i++) x.quadraticCurveTo(x0 + tw * k * (i - .5) / 12, top + h * (.55 + (i % 2 ? .3 : -.12) + R() * .06), x0 + tw * k * i / 12, top + h * (.55 + R() * .1)); x.quadraticCurveTo(x0 + tw * k * 1.02, top + h * .9, x0 + tw * k * .985, top + h * (o.tail || 1.45)); x.stroke();
}
