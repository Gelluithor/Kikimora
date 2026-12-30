// One interface for solo, host and guest. Star topology: the host owns the world, guests send intent.
import * as MR from './mana-rooms.js';
import { getRoomsUrl, getInviteUrl, getInitialRoomCode, launchCode, CODE, GAME_ID } from './room.js';
const api = () => globalThis.ManaRooms || MR.default || MR; // on patch.gg vite.config.js puts patch-rooms.js and patch-room.js in place of the two
const enc = new TextEncoder(), dec = new TextDecoder();
export { getInviteUrl, getInitialRoomCode, launchCode, CODE };
export const PROTO = 5;
export class Session {
  constructor() { this.role = 'solo'; this.id = 1; this.room = null; this.onmsg = null; this.onbin = null; this.onjoin = null; this.onleave = null; this.onclose = null; }
  get host() { return this.role !== 'guest'; }
  open(role, code) {
    return new Promise((ok, no) => {
      const o = { game: GAME_ID, url: getRoomsUrl(), directRoom: true, max: 4 }; let done = false;
      const r = this.room = role === 'host' ? api().host(o) : api().join({ ...o, code }); const to = setTimeout(() => { if (!done) { done = true; r.close(); no('timeout'); } }, 15000);
      r.onopen = (c, id) => { this.code = c; this.id = id; this.role = role; if (role === 'host') { done = true; clearTimeout(to); ok(c); } };
      r.onpeer = id => { if (role === 'host') this.onjoin && this.onjoin(id); else if (!done) { done = true; clearTimeout(to); ok(this.code); } };
      r.onleave = id => this.onleave && this.onleave(id);
      r.onclose = why => { clearTimeout(to); if (!done) { done = true; no(why); } else { const w = this.onclose; this.role = 'solo'; this.room = null; if (w && why !== 'closed') w(why); } };
      r.onmessage = (from, b) => { try { if (b[0] === 123) this.onmsg && this.onmsg(from, JSON.parse(dec.decode(b))); else this.onbin && this.onbin(from, b); } catch (e) { console.error('net message', e); } };
    });
  }
  close() { if (this.room) { const r = this.room; this.room = null; this.role = 'solo'; this.id = 1; r.close(); } }
  send(m, to) { if (!this.room) return; const b = enc.encode(JSON.stringify(m)); if (this.role === 'host') to ? this.room.send(to, b, true) : this.room.sendAll(b, true); else this.room.send(1, b, true); }
  binTo(b, to) { if (this.room) this.room.send(to, b, false); }
  bin(b) { if (!this.room) return; this.role === 'host' ? this.room.sendAll(b, false) : this.room.send(1, b, false); }
}
