// What session.js needs to know about the place the game runs at: here mana.gs or a computer of our own (patch-room.js answers the same for patch.gg).
export const GAME_ID = 'kikimora', CODE = { len: 4, ch: 'a-z', tip: ['Four letters from your partner:', 'Čtyři písmena od parťáka:'], err: ['The code has four letters.', 'Kód má čtyři písmena.'] };
const query = () => new URLSearchParams(location.search), tidy = c => String(c || '').trim().toUpperCase(), home = () => ['localhost', '127.0.0.1'].includes(location.hostname);
// ?local on our own computer = the server of `mana rooms dev`; ?rooms=wss://... = any other
export function getRoomsUrl() { const q = query(), own = q.get('rooms'); if (own && own !== 'local') return own; return home() && (own || q.has('local')) ? 'ws://127.0.0.1:8787' : 'wss://rooms.mana.gs'; }
// the room of the invitation the game was opened with: mana.gs says it itself, elsewhere it is in the address
export const getInitialRoomCode = () => tidy(window.manaRoomCode || query().get('room') || new URLSearchParams(location.hash.slice(1)).get('room'));
export const launchCode = async () => getInitialRoomCode();
export function getInviteUrl(code) { if (typeof window.manaInviteUrl === 'function') return window.manaInviteUrl(tidy(code)); const u = new URL(location.href); u.searchParams.set('room', tidy(code)); return u.href; }
