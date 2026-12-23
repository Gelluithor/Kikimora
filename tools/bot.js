// Runs inside the page. Explores the game like a player: walks only along real paths, uses only what the rules allow.
window.bot = (seed = 1, avoid = [], maxSteps = 6000) => {
  let r = seed * 7919 + 1; const R = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, log = [], order = []; let over = 0, n = 0, walked = 0;
  const net = { host: true, id: 1, send() {}, bin() {} }, view = { flags(k) { }, gone() {}, event(m) { if (m.t === 'goto') { const Z = zones[m.zone], s = m.spawn ? Z.spawns[m.spawn] : m; if (!s) throw new Error('no spawn ' + m.zone + '/' + m.spawn); const q = { x: s.x, z: s.z }; Z.collide(q, .3, g.f); if (Math.hypot(q.x - s.x, q.z - s.z) > .35) log.push(`spawn inside solid ${m.zone}/${m.spawn}`); Object.assign(p, { zone: m.zone, x: q.x, z: q.z }); } if (m.t === 'over') over++; if (m.t === 'chapter') order.push('== ch' + m.n + ' step ' + n + ' walk ' + (walked | 0)); } };
  const g = new Game(net, zones, view); const p = g.player(1); g.dir.tick = () => { }; const sv = localStorage.getItem('kikimora.save.v1'); g.begin(null, 1); const seen = new Set(), tried = new Map(), gl = []; let last = '', lh = '', same = 0;
  const ANS = { digits: '0201', animals: 'jezek,kocka,vrana', order: '3142', name: 'Anežka Vránová|3. 3. 1959|17' };
  const hash = () => Object.entries(g.f).filter(([k]) => !k.startsWith('said:') && !k.startsWith('tr:')).map(([k, v]) => k + v).join();
  const go = path => { let a = p; for (const q of path) { walked += Math.hypot(q.x - p.x, q.z - p.z); p.x = q.x; p.z = q.z; if (R() < .12) g.step(.05); } };
  const unreach = new Map();
  while (!g.f.ending && n++ < maxSteps) {
    { const q = hash(); if (q === lh) same++; else { same = 0; lh = q; } if (same > 120) break; } const G1 = g.goal(); if (G1 && G1.f !== last) { last = G1.f; gl.push(`${n}:${G1.f}`); }
    const Z = zones[p.zone], F = g.f, h = hash(), pass = s => Z.open(s, F), c = [];
    for (const u of Z.uses) { const key = Z.id + '/' + u.id; if (avoid.includes(u.id)) continue; if (u.look || u.id.startsWith('clock')) { seen.add(key); continue; } if (u.door && F[u.door.flag]) continue; const k = Game.check(u, F); if (k.no) continue; const t = tried.get(key + h) || 0; c.push([(k.tip ? 6 : 0) + t * 3 + (u.to ? 2 : 0) + (u.id.startsWith('doc') && F['doc:' + u.id.slice(4)] ? 9 : 0) + R() * 2, u, key + h, key]); }
    c.sort((a, b) => a[0] - b[0]); let did = 0;
    for (const [, u, tk, key] of c.slice(0, 40)) { const reach = Math.min(u.r || 2.1, 2.6); let path, e; for (const [ox, oz] of [[0, 0], [0, .8], [0, -.8], [.8, 0], [-.8, 0], [0, 1.4], [0, -1.4], [1.4, 0], [-1.4, 0]]) { const q = Z.path(p.x, p.z, u.x + ox, u.z + oz, pass, 1e6); if (!q) continue; path = q; e = q[q.length - 1] || p; if (Math.hypot(e.x - u.x, e.z - u.z) <= reach && Z.los(e.x, e.z, u.x + (e.x - u.x) * .2, u.z + (e.z - u.z) * .2, F, 2.5)) break; e = null; } if (!e || Math.hypot(e.x - u.x, e.z - u.z) > reach) { if (!seen.has(key)) unreach.set(key, e ? 'far ' + Math.hypot(e.x - u.x, e.z - u.z).toFixed(1) : 'nopath'); continue; } unreach.delete(key); go(path); if (p.zone !== Z.id) { did = 1; break; } tried.set(tk, (tried.get(tk) || 0) + 1); seen.add(key); g.use(1, key, u.puzzle ? ANS[u.puzzle.kind] : undefined); for (let i = 0; i < 6; i++) g.step(.2); did = 1; break; }
    if (!did) { for (let i = 0; i < 20; i++) g.step(.25); }
    for (const T of Z.triggers) if (!F['tr:' + Z.id + ':' + T.id] && (!T.when || T.when(F)) && R() < .3) { const path = Z.path(p.x, p.z, (T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2, pass, 1e6); if (path && p.zone === Z.id) go(path); }
  }
  if (sv) localStorage.setItem('kikimora.save.v1', sv); const all = Object.values(zones).flatMap(Z => Z.uses.map(u => Z.id + '/' + u.id));
  return { ending: g.f.ending, steps: n, walked: walked | 0, over, zone: p.zone, order: order.join(' '), goals: gl.join(' '), log: [...new Set(log)], unreach: [...unreach].map(x => x.join(' ')).join(', '), never: all.filter(k => !seen.has(k)).join(' '), leaf: g.f.leaflets, doc: Object.keys(g.f).filter(k => k.startsWith('doc:')).length, stuck: g.f.ending ? 0 : Object.entries(g.f).filter(([k]) => !/^(said|tr|used|p:|doc|leaf)/.test(k)).map(([k, v]) => k + '=' + v).join(' ') };
};
