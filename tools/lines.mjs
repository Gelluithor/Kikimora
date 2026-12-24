// Writes the lines for people who record the voices, Czech and English, one actor after another: node tools/lines.mjs -> dabing/repliky.txt. The number is the order in the game and the same in both languages.
import fs from 'node:fs'; import { TALK, SPEECH, ENDINGS } from '../src/story/text.js'; const only = process.argv[2] === 'show', WHO = { k: ['KOLÁŘ', 'kolar'], t: ['TELEFON', 'telefon'], n: ['VYPRAVĚČ', 'vypravec'] };
const SCENE = { intro: 'Začátek hry. Vysílačka, dispečer volá četu v autě.', chain: 'Hráči uviděli řetěz přes cestu.', village: 'Hráči došli do vesnice.', power: 'Zapnuli proud v trafostanici.', pubEmpty: 'Hospoda je prázdná.', phone1: 'Zazvonil telefon a ozvalo se jen klepání. Kolář to slyšel přes vysílačku.', safe: 'Otevřeli trezor na národním výboru.', school: 'Ve škole.', name1: 'Našli první část jména.', house: 'Ve škole, hned po promítnutí diapozitivů. Kolář posílá hráče do domu číslo 17.', wheel: 'Slyší kolovrat.', mill: 'Příchod do továrny Linex.', lift: 'U výtahu do sušáren.', knock: 'Klepání.', confess: 'Kolář se přiznává.', marsh: 'V močálu.', midnight: 'Hráči vylezli od rybníka zpátky do vesnice a je tma. Blíží se půlnoc.', linexOff: 'Linex je vypnutý.', amp: 'Zesilovač v rozhlase se nahřívá.', major: 'Major v telefonu nabízí podpis.', crews: 'Kolář mluví o předchozích četách.', stoveTip: 'Rada: ohřát se u kamen.', keyTrafo: 'Klíč od trafostanice.', stoveHouse: 'U kamen v domě.' };
const MOOD = { work: 'věcně, pracovně', uneasy: 'nesvůj, nejistě', afraid: 'vystrašeně', urgent: 'naléhavě, rychle', hush: 'šeptem', sad: 'smutně, pomalu', guilt: 'provinile, těžko se mu mluví', broken: 'zlomeně', awe: 's úžasem', cold: 'chladně, úředně, výhružně', tale: 'klidně, jako vyprávění', grave: 'vážně, pomalu', warm: 'laskavě, s úlevou', firm: 'pevně, rozhodně' };
const src = fs.readFileSync(new URL('./dub.mjs', import.meta.url), 'utf8'), M = Function('return ' + src.match(/const MOOD = (\{.*\});/)[1])(); const out = []; let n = 0, secs = 0; const missing = [];
const all = []; let scene = '';
const line = (who, id, cs, en, mood) => { n++; secs += cs.length / 13 + 1; all.push({ n: String(n).padStart(2, '0'), who, scene, mood: MOOD[mood || 'work'], cs, en }); }, head = (t, d) => { scene = d ? `${t}. ${d}` : t; };
for (const [g, v] of Object.entries(TALK)) { const l = v.map((x, i) => [x, i]).filter(([x]) => x[0] !== '?' && !x[2].startsWith('(') && x[2] !== '...'); if (!l.length) continue; if (!SCENE[g]) missing.push(g); head(SCENE[g]); for (const [x, i] of l) line(x[0] === 'TELEFON' ? 't' : 'k', `${g}-${i + 1}`, x[2], x[1], (M[g] || [])[i]); if (only) console.log(g, JSON.stringify(v)); }
head('ROZHLAS', 'Třetí konec: Kolářovo přiznání z vysílačky jde do rozhlasu po celé vesnici.'); SPEECH.forEach((l, i) => line('k', `rozhlas-${i + 1}`, l[1], l[0], ['firm', 'guilt', 'guilt', 'broken'][i]));
const E = { name: 'Konec 1: jméno', sign: 'Konec 2: podpis', voice: 'Konec 3: hlas', nameSecret: 'Dodatek k prvnímu konci (jen když hráči našli všechno)' }; for (const [g, e] of Object.entries(ENDINGS)) { head(E[g] || (missing.push(g), g), 'Vypravěč pod závěrečným obrazem.'); e.forEach((l, i) => line('n', `konec-${g}-${i + 1}`, l[1], l[0], (M[g] || [])[i] || 'tale')); }
head('ZÁVĚR'); line('n', 'jmeno', 'Anežka Vránová. Třetího března 1959. Číslo popisné sedmnáct.', 'Anežka Vránová. The third of March 1959. House number seventeen.', 'grave'); line('n', 'venovani', 'Pro všechny, kterých se ptali a kteří řekli, že tam nikdo není.', 'For everyone who was asked, and said no one was there.', 'grave');
// what is written in digits is read in words
const say = { cs: t => t.replace('31. prosince 1979', 'Jednatřicátého prosince devatenáct set sedmdesát devět').replace('března 1959', 'března devatenáct set padesát devět').replace('listopadu 1989', 'listopadu devatenáct set osmdesát devět'), en: t => t.replace('31 December 1979', 'The thirty-first of December, nineteen seventy-nine').replace('1959', 'nineteen fifty-nine').replace('1989', 'nineteen eighty-nine') };
const time = (w, l) => { const s = all.filter(x => x.who === w).reduce((a, x) => a + x[l].length / 13 + 1, 0); return s < 60 ? 'do minuty' : `asi ${Math.round(s / 60)} min`; }, count = w => all.filter(x => x.who === w).length;
const cast = { k: 'KOLÁŘ', t: 'HLAS V TELEFONU', n: 'VYPRAVĚČKA' }, tip = { k: 'Jan Kolář, noční dispečer, kolem sedmdesáti. Unavený, laskavý, něco tají. Nehraje divadlo, mluví skoro pro sebe.', t: 'Major. Kolem padesáti, klidný a zdvořilý. Nikdy nezvýší hlas, právě proto z něj jde strach.', n: 'Vypráví závěr hry. Klidně, zblízka, jako by to říkala jednomu člověku. Může to být i muž.' }, file = { k: 'kolar', t: 'telefon', n: 'vypravecka' };
const part = l => { out.push(`\n\n${'='.repeat(60)}\n${l === 'cs' ? 'ČÁST 1: ČESKY' : 'ČÁST 2: ANGLICKY'}\n${'='.repeat(60)}`); for (const w of ['k', 't', 'n']) { let last = ''; out.push(`\n\n######## ${cast[w]} ########\nNahraj do souboru:  ${file[w]}-${l === 'cs' ? 'cesky' : 'anglicky'}   (${count(w)} ${count(w) < 5 ? 'repliky' : 'replik'}, ${time(w, l)})\n${tip[w]}`); for (const x of all.filter(x => x.who === w)) { if (x.scene !== last) out.push(`\n--- ${last = x.scene}`); out.push(`\n${x.n}  (${x.mood})\n    ${say[l](x[l])}`); } } };
part('cs'); part('en');
const top = `KIKIMORA: repliky k nadabování, česky i anglicky

Replik je ${n} v každém jazyce: Kolář ${count('k')}, hlas v telefonu ${count('t')}, vypravěčka ${count('n')}.
Číslo je u stejné repliky v obou jazycích stejné.

JAK NA TO
  1. Každá postava v každém jazyce je jedna dlouhá nahrávka. Nic nestříhej a nepojmenovávej po replikách.
  2. Čti jen text, ne číslo ani náladu v závorce. Mezi replikami nech 2 až 3 vteřiny ticha.
  3. Když se přeřekneš, počkej chvilku a řekni celou repliku znovu. Použije se poslední pokus.
  4. Tři tečky v textu znamenají krátkou odmlku.
  5. Nahrávej čistý hlas bez efektů. Vysílačku, telefon a rozhlas přidá hra sama.

NAHRÁVÁNÍ
  - Stačí telefon (Diktafon). Drž ho asi 20 cm od pusy a trochu stranou, ať do něj nefoukáš.
  - Malý pokoj s kobercem, peřinou nebo závěsy. Vypni větrák, zavři okno, nenahrávej vedle ledničky.
  - Mezi postavami klidně přestávka, ale jednu postavu nahraj celou na stejném místě a ve stejné vzdálenosti.
  - Šeptané repliky šeptej blíž k telefonu, ne potichu z dálky.
  - Formát je jedno (m4a, mp3, wav). Nepoužívej odstranění šumu ani jiné úpravy.

VÝSLOVNOST
  Linex = lineks.  V angličtině: Hluchov = Hlu-chov (ch jako v češtině), Anežka Vránová, Jan Kolář a Jirka se čtou normálně česky.
`;
if (!only) fs.writeFileSync(new URL('../dabing/repliky.txt', import.meta.url), '\ufeff' + top + out.join('\n') + '\n'); console.log(n, 'lines', Math.round(secs), 's', 'no scene:', missing.join(' '));
