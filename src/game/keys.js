// What each key does. Players can change it; everything on screen that names a key asks here.
export const ACTIONS = [['fwd', 'KeyW', ['walk forward', 'dopředu']], ['back', 'KeyS', ['walk back', 'dozadu']], ['left', 'KeyA', ['step left', 'doleva']], ['right', 'KeyD', ['step right', 'doprava']], ['run', 'ShiftLeft', ['run (loud)', 'běh (hlučný)']], ['crouch', 'KeyC', ['crouch (quiet)', 'dřep (tichý)']], ['use', 'KeyE', ['use, hide, hold to work', 'použít, schovat se, držet']], ['torch', 'KeyF', ['torch on / off', 'baterka']], ['crank', 'KeyR', ['hold: crank the torch (noise)', 'držet: natočit baterku (hluk)']], ['flare', 'KeyQ', ['fire a flare: drives her off', 'světlice: zažene ji']], ['tea', 'KeyT', ['drink tea: warmth', 'čaj: teplo']], ['box', 'KeyG', ['music box: lures her', 'hrací strojek: naláká ji']], ['talk', 'KeyB', ['voice: talk or mute (hold)', 'hlas: mluvit, nebo ztlumit (držet)']], ['ping', 'KeyV', ['point something out', 'ukázat na něco']], ['journal', 'Tab', ['task, papers, satchel', 'úkol, papíry, brašna']], ['map', 'KeyM', ['map', 'mapa']]];
export const DEFAULTS = Object.fromEntries(ACTIONS.map(a => [a[0], a[1]]));
const ALSO = { ArrowUp: 'fwd', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', ShiftRight: 'run' };
let map = { ...DEFAULTS }, layout = null;
export const setKeys = k => { map = { ...DEFAULTS }; for (const a in DEFAULTS) if (k && typeof k[a] === 'string') map[a] = k[a]; };
export const keyOf = a => map[a];
export const actionOf = code => { for (const a in map) if (map[a] === code) return a; return Object.values(map).includes(code) ? null : ALSO[code] || null; };
// two actions never share a key: the other one takes over the key that has just been freed
export function rebind(a, code) { const o = Object.keys(map).find(q => q !== a && map[q] === code); const k = { ...map }; if (o) k[o] = map[a]; k[a] = code; map = k; return { ...map }; }
// the letter that is really printed on the key (a Czech keyboard has Z where an American one has Y)
if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(l => { layout = l; }).catch(() => { });
const NAME = { ShiftLeft: 'Shift', ShiftRight: 'Shift R', ControlLeft: 'Ctrl', ControlRight: 'Ctrl R', AltLeft: 'Alt', AltRight: 'Alt R', MetaLeft: 'Cmd', MetaRight: 'Cmd R', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', Backspace: 'Bksp', CapsLock: 'Caps' };
export const codeName = c => { if (NAME[c]) return NAME[c]; const l = layout && layout.get(c); if (l && l.trim()) return l.toUpperCase(); return c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '); };
export const keyName = a => codeName(map[a]);
