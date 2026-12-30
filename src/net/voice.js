// Talking to the others, as loud as they are near. 16 kHz, 40 ms at a time, IMA ADPCM (four bits a sample), over the unreliable channel of the room.
// Guests send to the host, the host passes the packet on to those who can hear it. Nothing is stored anywhere.
import { clamp } from '../core/util.js';
export const VOICE = 3, RATE = 16000, FRAME = 640, HEAD = 7, RANGE = 22, LAG = import.meta.env?.MODE === 'patch' ? .15 : .09; /* s of sound kept in hand: the way over patch.gg is less even */
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];
const next = (s, c) => { const q = STEP[s.i]; let d = q >> 3; if (c & 4) d += q; if (c & 2) d += q >> 1; if (c & 1) d += q >> 2; s.p = Math.max(-32768, Math.min(32767, c & 8 ? s.p - d : s.p + d)); s.i = Math.max(0, Math.min(88, s.i + MOVE[c & 7])); return s.p; };
export function pack(x, s, who, seq) { // s = { p, i }, carried from frame to frame; every packet can be read on its own
  const b = new Uint8Array(HEAD + FRAME / 2); b[0] = VOICE; b[1] = who; b[2] = seq; b[3] = s.p & 255; b[4] = s.p >> 8 & 255; b[5] = s.i;
  for (let n = 0; n < FRAME; n++) { const v = Math.round(clamp(x[n], -1, 1) * 32767); let d = v - s.p, c = 0, q = STEP[s.i]; if (d < 0) { c = 8; d = -d; } if (d >= q) { c |= 4; d -= q; } q >>= 1; if (d >= q) { c |= 2; d -= q; } q >>= 1; if (d >= q) c |= 1; next(s, c); b[HEAD + (n >> 1)] |= n & 1 ? c << 4 : c; }
  return b;
}
export function unpack(b) { if (b.length !== HEAD + FRAME / 2 || b[5] > 88) return null; const s = { p: (b[3] | b[4] << 8) << 16 >> 16, i: b[5] }, o = new Float32Array(FRAME); for (let n = 0; n < FRAME; n++) o[n] = next(s, n & 1 ? b[HEAD + (n >> 1)] >> 4 : b[HEAD + (n >> 1)] & 15) / 32768; return o; }
const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(1024); this.n = 0; } process(i) { const c = i[0][0]; if (c) { this.b.set(c, this.n); this.n += c.length; if (this.n >= 1024) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } });`;
export class Voice {
  constructor(mic, audio) { Object.assign(this, { mic, audio, peers: new Map(), on: false, open: true, held: false, send: null, hot: 0, seq: 0, st: { p: 0, i: 0 }, fifo: [], acc: new Float32Array(FRAME), n: 0, pos: 0, last: 0, floor: .004, peak: .12, hang: 0, pre: null, vol: 1 }); }
  get talking() { return this.hot > performance.now(); }
  // on = a crew is together and this player wants to be heard
  set(on) { if (on === this.on) return; this.on = on; if (on) this.mic.start(this.audio.ctx, 'voice'); else { this.unhook(); this.mic.stop('voice'); } }
  async hook() {
    const c = this.audio.ctx, src = this.src = this.mic.src, a = c.createBiquadFilter(), b = c.createBiquadFilter(), h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 90; a.type = b.type = 'lowpass'; a.frequency.value = b.frequency.value = 6800; a.Q.value = .54; b.Q.value = 1.3; src.connect(h).connect(a).connect(b); const nodes = this.nodes = [h, a, b];
    this.n = 0; this.pos = 0; this.hang = 0; this.pre = null; const got = x => { if (this.nodes === nodes) this.eat(x, c.sampleRate); };
    try { if (!c._tap) { const u = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' })); c._tap = c.audioWorklet.addModule(u).finally(() => URL.revokeObjectURL(u)); } await c._tap; if (this.nodes !== nodes) return; const t = new AudioWorkletNode(c, 'tap', { numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit' }); t.port.onmessage = e => got(e.data); b.connect(t); nodes.push(t); }
    catch { if (this.nodes !== nodes) return; const t = c.createScriptProcessor(1024, 1, 1); t.onaudioprocess = e => got(e.inputBuffer.getChannelData(0).slice()); b.connect(t); t.connect(c.destination); nodes.push(t); }
  }
  unhook() { if (!this.nodes) return; try { this.src.disconnect(this.nodes[0]); } catch { } for (const n of this.nodes) try { n.disconnect(); } catch { } this.nodes = this.src = null; this.hot = 0; }
  eat(x, sr) { const k = sr / RATE; let p = this.pos; for (; p < x.length; p += k) { const i = p | 0, f = p - i, a = i ? x[i - 1] : this.last; this.acc[this.n++] = a + (x[i] - a) * f; if (this.n === FRAME) { this.frame(this.acc); this.acc = new Float32Array(FRAME); this.n = 0; } } this.pos = p - x.length; this.last = x[x.length - 1]; }
  frame(x) {
    let q = 0, m = 0; for (const v of x) { q += v * v; m = Math.max(m, Math.abs(v)); } const r = Math.sqrt(q / FRAME); this.floor += (r - this.floor) * (r < this.floor ? .3 : this.hang > 0 ? .0015 : .006); const loud = r > Math.max(.0045, this.floor * 2.6);
    if (this.open) { this.hang = loud ? 11 : this.hang - 1; if (this.held) this.hang = 0; } else this.hang = this.held ? 2 : this.hang - 1; if (loud) this.peak = Math.max(m, this.peak * .985); const g = clamp(.55 / this.peak, .6, 7); for (let i = 0; i < FRAME; i++) { const v = x[i] * g; x[i] = Math.abs(v) < .7 ? v : Math.sign(v) * (.7 + .28 * Math.tanh((Math.abs(v) - .7) / .28)); }
    if (this.hang <= 0) { this.pre = x; return; } if (this.pre) { this.out(this.pre); this.pre = null; } this.out(x);
  }
  out(x) { this.hot = performance.now() + 220; const b = pack(x, this.st, this.id || 1, this.seq = this.seq + 1 & 255); this.send && this.send(b); }
  // a packet from another player
  hear(b) {
    const c = this.audio.ctx; if (!c || c.state !== 'running' || !this.vol) return; const x = unpack(b); if (!x) return; let p = this.peers.get(b[1]);
    if (!p) { if (this.peers.size > 7) return; const f = c.createBiquadFilter(), g = c.createGain(), n = c.createPanner(); f.type = 'lowpass'; f.frequency.value = 7000; g.gain.value = 0; n.panningModel = 'HRTF'; n.distanceModel = 'inverse'; n.refDistance = 2.6; n.rolloffFactor = .9; f.connect(g).connect(n).connect(this.audio.talk); n.connect(this.audio.send); p = { f, g, n, seq: -1, next: 0, last: 0, hot: 0 }; this.peers.set(b[1], p); this.place(b[1], this.where && this.where(b[1]), 1); }
    const t = c.currentTime, step = p.seq < 0 ? 1 : b[2] - p.seq & 255; if (!step || (step > 128 && t < p.next + 1)) return; /* twice or too late */ p.seq = b[2]; p.hot = performance.now() + 260; if (step > 1 && step < 5) p.next += (step - 1) * FRAME / RATE; const cut = p.next < t + .005 || p.next > t + .45; if (cut) p.next = t + LAG;
    const k = Math.round(c.sampleRate / RATE * FRAME), o = c.createBuffer(1, k, c.sampleRate), d = o.getChannelData(0), q = FRAME / k, l = cut || step > 1 ? 0 : p.last; for (let i = 0; i < k; i++) { const s = i * q, j = s | 0, a = j ? x[j - 1] : l; d[i] = a + (x[j] - a) * (s - j); } p.last = x[FRAME - 1]; if (l === 0) for (let i = 0; i < 200; i++) d[i] *= i / 200; const s = c.createBufferSource(); s.buffer = o; s.connect(p.f); s.start(p.next); p.next += FRAME / RATE;
  }
  // w: null = cannot be heard, { near: 1 } = in the lobby, { x, y, z, d, wall }
  place(id, w, now) {
    const p = this.peers.get(id); if (!p) return; const c = this.audio.ctx, t = c.currentTime, L = this.audio.ear, set = (a, v, k = .06) => now ? a.value = v : a.setTargetAtTime(v, t, k); if (!w) return set(p.g.gain, 0); const q = w.near ? L : w; set(p.n.positionX, q.x); set(p.n.positionY, q.y); set(p.n.positionZ, q.z);
    set(p.g.gain, w.near ? 1 : clamp((RANGE - w.d) / 7) * (w.wall ? .6 : 1)); set(p.f.frequency, w.wall ? 850 : 7000 - clamp((w.d || 0) / RANGE) * 3500, .1);
  }
  tick() { if (this.on && this.mic.st === 'on' && this.src !== this.mic.src) { this.unhook(); this.hook(); } for (const id of this.peers.keys()) this.place(id, this.where && this.where(id)); }
  speaks(id) { const p = this.peers.get(id); return !!p && p.hot > performance.now(); }
  drop(id) { const p = this.peers.get(id); if (!p) return; for (const n of [p.f, p.g, p.n]) n.disconnect(); this.peers.delete(id); }
  clear() { for (const id of [...this.peers.keys()]) this.drop(id); }
}
