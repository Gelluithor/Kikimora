// The shift in numbers: what the host counts while playing, what the last picture of every ending says, and the list of finished shifts in the menu.
import { tr, T } from './ui.js';
const KEY = 'kikimora.runs', num = v => Number.isFinite(+v) ? +v : 0;
// t: seconds without the pause menu; part: 1 = the saved game is older than the counting
export const fresh = part => ({ t: 0, caught: 0, cut: 0, lost: 0, hid: 0, dist: 0, flare: 0, tea: 0, saves: 0, crew: 1, ...(part ? { part: 1 } : {}) });
export const DIFF = [['Thaw', 'Obleva'], ['Frost', 'Mráz'], ['Calamity', 'Kalamita']], END = { name: ['The name', 'Jméno'], leaves: ['The name and twelve leaflets', 'Jméno a dvanáct letáků'], sign: ['The signature', 'Podpis'], voice: ['The voice', 'Hlas'] };
export const clock = s => { s = Math.floor(num(s)); return `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const time = r => (r.part ? tr('over ', 'přes ') : '') + clock(r.t), day = w => new Date(num(w)).toLocaleDateString(tr('en-GB', 'cs-CZ'), { day: 'numeric', month: 'numeric', year: 'numeric' });
export const runs = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l.filter(r => r && DIFF[r.d] && END[r.k]) : []; } catch { return []; } };
// a shift counted only from its middle is no record
const order = (a, b) => (a.part || 0) - (b.part || 0) || a.t - b.t;
export function finish(st, F, d, k) {
  const count = p => Object.keys(F).filter(q => q.startsWith(p) && F[q]).length, l = runs(), r = { ...fresh(), ...st, d, k: k === 'name' && F.leaflets >= 12 ? 'leaves' : k, leaf: F.leaflets || 0, docs: count('doc:'), when: Date.now() }, same = l.filter(q => q.d === d && !q.part);
  r.best = !r.part && same.length > 0 && same.every(q => q.t > r.t) ? 1 : 0; const keep = { ...r }; delete keep.best; l.push(keep); try { localStorage.setItem(KEY, JSON.stringify(l.slice(-200))); } catch { } return r;
}
const rows = r => [[tr('Time', 'Čas'), time(r)], [tr('Difficulty', 'Obtížnost'), T(DIFF[r.d])], [tr('Ending', 'Konec'), T(END[r.k])], [tr('Crew', 'Četa'), num(r.crew) > 1 ? num(r.crew) : tr('alone', 'sám')], [tr('Leaflets', 'Letáky'), num(r.leaf) + ' / 12'], [tr('Papers read', 'Přečtené papíry'), num(r.docs)],
  [tr('Times she caught you', 'Kolikrát vás chytila'), num(r.caught)], [tr('Cut free with a seam ripper', 'Vyproštění páráčkem'), num(r.cut)], [tr('Shifts lost', 'Ztracené směny'), num(r.lost)], [tr('Time in hiding', 'Čas v úkrytu'), clock(r.hid)], [tr('Distance walked', 'Ušlá vzdálenost'), (num(r.dist) / 1000).toFixed(1).replace('.', tr('.', ',')) + ' km'], [tr('Flares used', 'Použité světlice'), num(r.flare)], [tr('Teas drunk', 'Vypité čaje'), num(r.tea)], [tr('Cards punched', 'Zápisy v píchačkách'), num(r.saves)]];
export const sheet = r => `<div class="stat">${rows(r).map(([a, b], i) => `<div${i ? '' : ' class="t"'}><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
export const closing = r => `<h3>${tr('Your shift', 'Vaše směna')}</h3>${r.best ? `<p class="best">${tr('Your best time on this difficulty.', 'Váš nejlepší čas na této obtížnosti.')}</p>` : ''}${sheet(r)}<p class="on">${tr('Space: go on', 'Mezerník: dál')}</p>`;

// the menu: fastest first, one page at a time so that nothing has to be scrolled
const PAGE = 8;
export function recordsMenu(ui, back, d = -1, page = 0) {
  const all = runs(), l = all.filter(r => d < 0 || r.d === d).sort(order), n = Math.max(1, Math.ceil(l.length / PAGE)), show = l.slice(page * PAGE, page * PAGE + PAGE), again = (a = d, b = page, f) => { recordsMenu(ui, back, a, b); const e = f && ui.menu.querySelector(f); e && !e.disabled && e.focus(); };
  ui.menuShow(`<h2>${tr('My times', 'Moje časy')}</h2><nav>${[-1, 0, 1, 2].map(k => `<button data-d="${k}" class="${k === d ? 'on' : ''}">${k < 0 ? tr('All', 'Všechny') : T(DIFF[k])}</button>`).join('')}</nav><div class="runs">${show.map((r, i) => `<button data-i="${i}"><i>${page * PAGE + i + 1}.</i><b>${time(r)}</b><span>${T(DIFF[r.d])}</span><span>${T(END[r.k])}</span><span>${num(r.crew) > 1 ? num(r.crew) + ' ' + tr('players', r.crew < 5 ? 'hráči' : 'hráčů') : tr('alone', 'sám')}</span><small>${day(r.when)}</small></button>`).join('') || `<p>${all.length ? tr('No finished shift on this difficulty yet.', 'Na této obtížnosti zatím žádná dohraná směna.') : tr('No finished shift yet. The time is written down when you reach an ending.', 'Zatím žádná dohraná směna. Čas se zapíše, až dojdeš na konec.')}</p>`}</div>${n > 1 ? `<div class="pg"><button data-p="-1"${page ? '' : ' disabled'}>◀</button><span>${page + 1} / ${n}</span><button data-p="1"${page < n - 1 ? '' : ' disabled'}>▶</button></div>` : ''}<button data-b="1">${tr('Back', 'Zpět')}</button>`, m => {
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset; if (q.b) back(); else if (q.d) again(+q.d, 0, `[data-d="${q.d}"]`); else if (q.p) again(d, page + +q.p, `[data-p="${q.p}"]`); else if (q.i) one(ui, show[+q.i], () => again(d, page, `[data-i="${q.i}"]`)); };
  }, back);
}
function one(ui, r, back) { ui.menuShow(`<h2>${T(END[r.k])}</h2><p>${day(r.when)}</p>${sheet(r)}<button data-b="1">${tr('Back', 'Zpět')}</button>`, m => { m.onclick = e => { if (e.target.closest('[data-b]')) back(); }; }, back); }
