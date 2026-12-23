// Every door from both sides, shut and open: node tools/doorlook.mjs <prefix> zone,zone [wide]   (wide = only double doors)
import { launch, open, SHOT } from './lib.mjs'; const [, , pre = 'door', zs = 'mill,mnv', wide] = process.argv, b = await launch(), p = await open(b, 'dev', { width: 480, height: 360 });
await p.evaluate(() => { dev.start({ power: 1, orderRead: 1, switches: 1, 'stove:fire': 1, 'stove:house': 1 }); G.dir.tick = () => { }; ui.hud.style.display = 'none'; S.talk = []; });
for (const z of zs.split(',')) {
  const D = await p.evaluate(([z, w]) => zones[z].doors.map(d => ({ id: d.id, flag: d.flag, cx: d.cx, cz: d.cz, n: d.n, w: d.w || 1 })).filter(d => !w || d.w > 1), [z, wide]);
  for (const d of D) for (const s of [1, -1]) for (const o of [0, 1]) {
    await p.evaluate(([z, d, s, o]) => { const r = d.w > 1 ? 2.6 : 2; G.f[d.flag] = o; dev.tp(z, d.cx + (d.n ? 0 : s * r), d.cz + (d.n ? s * r : 0), d.n ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2, -.12); S.talk = []; ui.subtitle('', '', 0); }, [z, d, s, o]);
    await p.waitForTimeout(o ? 900 : 700); await p.screenshot({ path: `${SHOT}${pre}-${z}-${d.id}-${s > 0 ? 'a' : 'b'}${o}.png` });
  }
} console.log(p.errs.join('\n')); await b.close();
