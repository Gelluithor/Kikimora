// What session.js asks of room.js, answered for patch.gg.
export const GAME_ID = 'kikimora', CODE = { len: 6, ch: 'a-z0-9', tip: ['Six letters and digits from your partner:', 'Šest písmen a číslic od parťáka:'], err: ['The code has six letters and digits.', 'Kód má šest písmen a číslic.'] };
export const getRoomsUrl = () => '';
export const getInitialRoomCode = () => '';
// the room of the invitation the game was opened with
export async function launchCode() { try { return (globalThis.patch && await globalThis.patch.getLaunch() || {}).room || ''; } catch { return ''; } }
export const getInviteUrl = code => `https://patch.gg/play/${import.meta.env.VITE_PATCH_GAME}?room=${code}`;
