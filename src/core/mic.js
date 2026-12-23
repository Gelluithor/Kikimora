// She listens. The microphone is open while somebody hides, tries it in the settings, or talks to the crew (net/voice.js). Here the sound is only measured and thrown away at once.
import { clamp } from './util.js';
export class Mic {
  constructor() { this.st = 'off'; this.v = 0; this.t = .5; this.loud = 0; this.floor = -62; this.who = new Set(); this.sens = .5; }
  get can() { try { const p = document.featurePolicy || document.permissionsPolicy; if (p && p.allowsFeature && !p.allowsFeature('microphone')) return false; } catch { } return !!(window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  // the page around the game (mana.gs) forbids the microphone to everything inside it; no browser window can change that, only a window of the game's own
  get blocked() { if (self === top) return false; try { const p = document.featurePolicy || document.permissionsPolicy; if (p && p.allowsFeature) return !p.allowsFeature('microphone'); } catch { } return location.hostname === 'games.mana.gs'; }
  async granted() { try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch { return 'prompt'; } }
  async start(ctx, who = 'hide') {
    this.who.add(who); if (this.st === 'on' || this.st === 'wait') return this.st === 'on'; if (!this.can) { this.st = 'none'; return false; } this.st = 'wait';
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      if (!this.who.size) { s.getTracks().forEach(t => t.stop()); this.st = 'off'; return true; }
      this.s = s; this.src = ctx.createMediaStreamSource(s); this.an = ctx.createAnalyser(); this.an.fftSize = 1024; this.hp = ctx.createBiquadFilter(); this.hp.type = 'highpass'; this.hp.frequency.value = 140; this.src.connect(this.hp).connect(this.an); this.buf = new Float32Array(1024); this.age = 0; this.floor = -62; this.st = 'on'; return true;
    } catch (e) { this.st = e && e.name === 'NotAllowedError' ? 'denied' : 'none'; return false; }
  }
  stop(who = 'hide') { this.who.delete(who); if (this.who.size) { this.v = this.loud = 0; return; } if (this.st !== 'on') { if (this.st !== 'wait') this.v = this.loud = 0; return; } this.st = 'off'; this.s.getTracks().forEach(t => t.stop()); this.src.disconnect(); this.hp.disconnect(); this.s = this.src = this.an = null; this.v = this.loud = 0; }
  // v = level, t = the line she hears above, both 0..1. The line never sits closer than 9 dB to the hum of the room
  tick(dt) {
    if (this.st !== 'on') return 0; this.age += dt; this.an.getFloatTimeDomainData(this.buf); let q = 0; for (const x of this.buf) q += x * x; const db = Math.max(-90, 10 * Math.log10(q / this.buf.length + 1e-10));
    this.floor += (db - this.floor) * Math.min(1, dt * (db < this.floor ? 4 : .12)); const line = Math.max(-14 - this.sens * 40, Math.min(-12, this.floor + 9)), n = d => clamp((d + 70) / 62);
    this.v = Math.max(n(db), this.v - dt * 1.6); this.t = n(line); this.loud = this.age > .5 && db > line ? clamp(.35 + (db - line) / 24) : 0; return this.loud;
  }
}
