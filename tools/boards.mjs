// Photographs the two school blackboards from where a pupil stands. node tools/boards.mjs
import { launch, open, SHOT } from './lib.mjs'; const b = await launch(), p = await open(b, 'dev');
await p.evaluate(() => { dev.start({ power: 1, phone1: 1 }); G.dir.tick = () => { }; }); await p.waitForTimeout(500);
for (const [n, x, z, y] of [['a', 4.5, 2.1, -.05], ['b', 13.5, 2.1, -.05], ['far', 4.5, 5.6, 0]]) { await p.evaluate(([x, z, y]) => dev.tp('school', x, z, 0, y), [x, z, y]); await p.waitForTimeout(n === 'a' ? 9000 : 1800); await p.evaluate(() => { ui.close && ui.over && ui.close(); }); await p.screenshot({ path: SHOT + 'board-' + n + '.png' }); }
console.log(p.errs.join('\n')); await b.close();
