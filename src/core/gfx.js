import * as THREE from 'three/webgpu';
import { Fn, attribute, uniform, texture, uv, vec2, vec3, vec4, float, cameraProjectionMatrix, modelViewMatrix, positionLocal, pass, renderOutput, screenCoordinate, screenUV, fract, sin, dot, floor, mix, smoothstep, clamp as tclamp, select, mod, time, positionGeometry, cameraPosition, cameraWorldMatrix, luminance, varying, positionView, positionWorld, normalize, fog, abs, max, If, normalWorldGeometry, dFdx, dFdy } from 'three/tsl';
import { tex, layOf, cleanTex, marksTex, patchTex, MARKS } from './tex.js';

export const U = {
  power: uniform(0), day: uniform(new THREE.Color(1, 1, 1)), snap: uniform(new THREE.Vector2(480, 270)), snapOn: uniform(1),
  threat: uniform(0), cold: uniform(0), fade: uniform(1), grain: uniform(.06), bright: uniform(1), flash: uniform(0), red: uniform(0), rip: uniform(0), snow: uniform(0), wind: uniform(1), drift: uniform(new THREE.Vector2()), dither: uniform(1),
  fogC: uniform(new THREE.Color('#05070b')), fogN: uniform(2), fogF: uniform(30), mist: uniform(0), beam: uniform(new THREE.Vector4(.5, .5, 0, 1.78)),
};
// ---- fog. It is the edge of the world: at fogF metres everything has exactly the colour of the sky behind it, so whatever lies beyond need not exist.
const airColor = () => { // the same for the sky and for things in it: slow drifts, and the torch lighting up the damp in front of you
  const d = normalize(positionWorld.sub(cameraPosition)), n = sin(d.x.mul(4.1).add(d.y.mul(6)).add(time.mul(.13))).mul(sin(d.z.mul(3.7).sub(d.y.mul(4)).sub(time.mul(.1))));
  const q = screenUV.sub(U.beam.xy).mul(vec2(U.beam.w, 1)), b = smoothstep(.62, 0, q.length());
  return U.fogC.mul(n.mul(U.mist).mul(.2).add(1)).add(vec3(1, .86, .62).mul(b.mul(b)).mul(U.beam.z));
};
const airFactor = () => {
  const f = tclamp(positionView.length().sub(U.fogN).div(U.fogF.sub(U.fogN)), 0, 1), g = f.mul(float(1.5).sub(f.mul(.5))), w = positionWorld; // round, not flat: turning the head must not uncover anything
  const bank = varying(sin(w.x.mul(.33).add(time.mul(.31)).add(sin(w.z.mul(.21).add(time.mul(.17))).mul(1.8))).mul(sin(w.z.mul(.29).sub(time.mul(.23)))).mul(.75).add(smoothstep(2.4, 0, w.y).mul(.45)));
  return tclamp(g.add(g.mul(g.oneMinus()).mul(bank).mul(U.mist)), 0, 1);
};
export const three = { renderer: null, scene: null, camera: null, pipeline: null };

const snapped = Fn(() => {
  const p = cameraProjectionMatrix.mul(modelViewMatrix.mul(vec4(positionLocal, 1))).toVar();
  const g = U.snap.mul(.5);
  const s = p.xy.div(p.w).mul(g).round().div(g).mul(p.w);
  return vec4(select(p.w.greaterThan(.35).and(U.snapOn.greaterThan(.5)), s, p.xy), p.zw);
});

const mats = new Map();
// The same brick never lies twice in the same place: every element picks its own look, marks fall by where the surface stands in the world.
const h2 = p => { const q = fract(p.xyx.mul(vec3(.1031, .103, .0973))).toVar(), r = q.add(dot(q, q.yzx.add(33.33))).toVar(); return fract(r.xx.add(r.yz).mul(r.zy)); };
function placed(name, lay) {
  const t = cleanTex(name), n = abs(normalWorldGeometry), P = positionWorld, up = n.y.greaterThan(.7), side = n.x.greaterThan(.7), flat = max(n.x, max(n.y, n.z)).greaterThan(.999);
  const at = select(up, P.xz, select(side, P.zy, P.xy)).toVar(), deep = select(flat, floor(select(up, P.y, select(side, P.x, P.z)).mul(4).add(.37)), float(0)).toVar(), o = uv().toVar(), gx = dFdx(o).toVar(), gy = dFdy(o).toVar(); let q = o;
  if (lay.shift) { const c = floor(o), px = vec2(...lay.size); q = o.add(floor(h2(c.add(vec2(deep.mul(7), deep.mul(3))).mul(vec2(...(lay.shift[0] && lay.shift[1] ? [1, 1] : [lay.shift[0], lay.shift[1]])))).mul(px)).div(px).mul(vec2(...lay.shift))); }
  else if (lay.boards) { const g = lay.grid[0], b = floor(o.x.mul(g)), y = o.y.add(h2(vec2(b, deep.add(5))).x), pick = floor(h2(vec2(b, floor(y).add(deep.mul(11)))).y.mul(g)); q = vec2(pick.add(fract(o.x.mul(g))).div(g), y); }
  else if (lay.grid) { const g = vec2(...lay.grid), e = o.mul(g).toVar(), row = floor(e.y), s = lay.bond ? mod(row, 2).mul(.5) : float(0), c = vec2(floor(e.x.sub(s)), row), k = lay.even || lay.bond ? 2 : 1, r = h2(c.add(vec2(deep.mul(13), deep.mul(5)))), step = vec2(lay.bond ? 1 : k, k); q = o.add(floor(r.mul(g.div(step))).mul(step).div(g)); }
  const col = texture(t, q).grad(gx, gy).rgb.toVar();
  const pt = patchTex(), a = texture(pt, at.mul(.137).add(deep.mul(.31))).r, b = texture(pt, at.yx.mul(.047).add(deep.mul(.17))).r; col.mulAssign(mix(lay.marks ? .62 : .84, 1.08, a.mul(.55).add(b.mul(.45)).smoothstep(.2, .72)));
  if (lay.marks) {
    const m = marksTex(), S = lay.twice ? 2.6 : 2, ax = dFdx(at).div(S).toVar(), ay = dFdy(at).div(S).toVar(); for (const layer of lay.twice ? [0, 1] : [0]) { // ice is a web of two sheets
      const w = at.div(S).add(layer * .5).toVar(), cx = floor(w.x), y = w.y.add(h2(vec2(cx, deep.add(17 + layer * 31))).x), cell = vec2(cx, floor(y)), r = h2(cell.add(vec2(deep.mul(19).add(layer * 57), deep.mul(23)))).toVar(); If(r.x.lessThan(lay.often), () => { const r2 = h2(cell.add(vec2(101.5, 47.5).add(deep.mul(3)))).toVar();
      let f = fract(vec2(w.x, y)).toVar(); const flip = r2.x.greaterThan(.5); f = vec2(select(flip, f.x.oneMinus(), f.x), lay.flat ? select(r2.y.greaterThan(.5), f.y.oneMinus(), f.y) : f.y); if (lay.flat || lay.twice) f = select(fract(r2.y.mul(7)).greaterThan(.5), f.yx, f); f = vec2(f.x, f.y.oneMinus());
      const w0 = fract(r.x.mul(13.7)).mul(lay.marks.length); let row = float(lay.marks[0]); for (let k = 1; k < lay.marks.length; k++) row = select(w0.greaterThan(k), float(lay.marks[k]), row); const colm = floor(fract(r.y.mul(9.3)).mul(8)), g = vec2(1 / MARKS[0], 1 / MARKS[1]), d = texture(m, vec2(colm, row).add(tclamp(f, .01, .99)).mul(g)).grad(ax.mul(g), ay.mul(g)); col.assign(mix(col, d.rgb, d.a)); }); }
  }
  return col;
}
// static world: two baked vertex light sets, one always on and one that follows the mains
export function worldMat(name, moves = false) { // a thing that moves keeps its painted marks, they would slide over it
  const k = (moves ? 'm:' : 'w:') + name; if (mats.has(k)) return mats.get(k);
  const t = tex(name), m = new THREE.MeshLambertNodeMaterial();
  const lay = moves ? null : layOf(name), s = lay ? null : texture(t, uv()), c = lay ? Fn(() => placed(name, lay))().toVar() : s.rgb, tint = attribute('tint', 'vec3'), la = attribute('la', 'vec3'), lp = attribute('lp', 'vec3');
  m.colorNode = vec4(c.mul(tint), 1);
  m.emissiveNode = c.mul(tint).mul(la.mul(U.day).add(lp.mul(U.power)));
  m.vertexNode = snapped();
  if (t.userData.alpha) { m.opacityNode = s.a; m.maskShadowNode = s.a.greaterThan(.5); m.alphaTest = .5; m.side = THREE.DoubleSide; m.transparent = false; }
  mats.set(k, m); return m;
}
// characters and held things: one material per texture for everybody, each figure brings its own ambient light (userData.amb)
const amb = uniform(new THREE.Color()).onObjectUpdate(({ object }) => object.userData.amb);
export function dynMat(name, extra = {}) {
  const k = 'd:' + name + (extra.glow || ''); if (mats.has(k)) return mats.get(k); const t = tex(name), m = new THREE.MeshLambertNodeMaterial(), s = texture(t, uv());
  const tint = attribute('tint', 'vec3');
  m.colorNode = vec4(s.rgb.mul(tint), 1); m.emissiveNode = s.rgb.mul(tint).mul(amb).add(extra.glow ? vec3(...extra.glow) : vec3(0));
  m.vertexNode = snapped();
  if (t.userData.alpha) { m.opacityNode = s.a; m.maskShadowNode = s.a.greaterThan(.5); m.alphaTest = .5; m.side = THREE.DoubleSide; }
  mats.set(k, m); return m;
}

export async function initGfx(container, opts = {}) {
  let gl = !!opts.webgl; if (!gl && navigator.gpu) try { const a = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!a || a.isFallbackAdapter || (a.info && a.info.isFallbackAdapter)) gl = true; } catch { gl = true; } // WebGPU emulated on the processor is slower than plain WebGL
  const r = new THREE.WebGPURenderer({ antialias: false, forceWebGL: gl, powerPreference: 'high-performance' });
  await r.init();
  r.toneMapping = THREE.NoToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap;
  container.appendChild(r.domElement); r.domElement.id = 'view';
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070b'); scene.fogNode = fog(airColor(), airFactor());
  { const m = new THREE.MeshBasicNodeMaterial(); m.colorNode = vec4(airColor(), 1); m.fog = false; m.depthTest = m.depthWrite = false; m.side = THREE.BackSide; m.positionNode = cameraPosition.add(positionGeometry); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(5, 1), m); s.frustumCulled = false; s.renderOrder = -99; scene.add(s); three.sky = s; }
  const camera = new THREE.PerspectiveCamera(72, 16 / 9, .06, 220); camera.rotation.order = 'YXZ'; scene.add(camera);
  three.renderer = r; three.scene = scene; three.camera = camera;

  const p = pass(scene, camera, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
  const src = p.getTextureNode();
  const pipe = new THREE.RenderPipeline(r); pipe.outputColorTransform = false;
  const bayer = Fn(([c]) => { // 4x4 ordered dither without a lookup texture
    const x = floor(mod(c.x, 4)), y = floor(mod(c.y, 4));
    const b2 = (a, b) => a.add(b.mul(2)).sub(a.mul(b).mul(4)).add(b).toVar(); // [[0,2],[3,1]]
    const hi = b2(floor(mod(x, 2)), floor(mod(y, 2))), lo = b2(floor(x.div(2)), floor(y.div(2)));
    return hi.mul(4).add(lo).add(.5).div(16);
  });
  pipe.outputNode = Fn(() => {
    const q = screenUV, d = q.sub(.5), rr = dot(d, d);
    const ab = d.mul(rr).mul(U.threat.mul(.09).add(.006));
    const wob = vec2(sin(q.y.mul(34).add(time.mul(7))).mul(U.threat).mul(.0022), 0);
    const tick = mod(floor(time.mul(24)), 61), h1 = v => fract(sin(v.mul(12.71).add(tick.mul(3.17))).mul(4375.85)); // the fright: bands of the picture torn sideways, a new tear 24 times a second
    const row = h1(floor(q.y.mul(26))), tear = vec2(row.sub(.5).mul(smoothstep(.62, .95, h1(floor(q.y.mul(9)).add(50)))).mul(U.rip).mul(.34), 0);
    const base = q.add(wob).add(tear);
    let c = vec3(src.sample(base.add(ab)).r, src.sample(base).g, src.sample(base.sub(ab)).b).mul(U.bright);
    const l = luminance(c);
    c = mix(c, vec3(l).mul(vec3(1.05, .93, .86)), U.threat.mul(.55));          // blood drains out when she is close
    c = mix(c, vec3(l).mul(vec3(.8, .95, 1.18)), U.cold.mul(.6));
    c = c.mul(float(1).sub(smoothstep(.1, .62, rr).mul(U.threat.mul(.5).add(.72))));
    const srgb = renderOutput(vec4(c, 1), THREE.NoToneMapping, THREE.SRGBColorSpace).rgb.toVar();
    const n = fract(sin(dot(screenCoordinate.xy.add(fract(time.mul(13.7)).mul(91)), vec2(12.9898, 78.233))).mul(43758.5453)).sub(.5);
    srgb.addAssign(n.mul(U.grain.add(U.threat.mul(.09))));
    const frost = smoothstep(.16, .5, rr.add(fract(sin(dot(floor(screenCoordinate.xy.div(3)), vec2(41.3, 17.9))).mul(9631.1)).mul(.13))).mul(U.cold);
    srgb.assign(mix(srgb, vec3(.62, .72, .82), frost.mul(.55)));
    srgb.assign(mix(srgb, vec3(.35, .02, .02), U.red.mul(.6)));
    const sp = fract(floor(screenCoordinate.xy.div(4)).mul(vec2(.1031, .1030)).add(tick.mul(.0973))).toVar(), sk = dot(sp, sp.yx.add(33.33)), sn = fract(sp.x.add(sp.y).add(sk.mul(2)).mul(sp.x.add(sk)).mul(7.31)).toVar(), band = smoothstep(.8, .97, h1(floor(q.y.mul(70)).add(9))); // coarse static of a set with the aerial torn out, with streaks
    srgb.addAssign(sn.sub(.5).mul(U.rip.mul(.62)).add(sn.mul(band).mul(U.rip).mul(.7)));
    srgb.addAssign(U.flash);
    const o = floor(srgb.mul(31).add(bayer(screenCoordinate.xy))).div(31);     // 15-bit colour
    return vec4(tclamp(mix(srgb, o, U.dither), 0, 1).mul(float(1).sub(U.fade)), 1);
  })();
  three.pipeline = pipe;
  return three;
}

// 240 lines of the first PlayStation or 360 in the manner of the second, nothing else
export function setRes(lines) {
  lines = lines === 240 ? 240 : 360;
  const w = innerWidth, h = innerHeight, k = lines / h, W = Math.max(2, Math.round(w * k)), H = lines;
  three.renderer.setPixelRatio(1); three.renderer.setSize(W, H, false);
  three.camera.aspect = w / h; three.camera.updateProjectionMatrix();
  U.snap.value.set(W * .8, H * .8);
}

// snowfall: a box of flakes that wraps around the camera, all in the vertex shader
// (the random numbers are baked per flake and the wind is summed up on the processor: time * wind would blow harder every minute)
export function makeSnow(n = 2600) {
  // one merged mesh of quads: thousands of four-vertex instances are the slowest thing a weak card can be asked for
  const g = new THREE.BufferGeometry(), m = new THREE.MeshBasicNodeMaterial(), B = [26, 13, 26], v = n * 4, a = new Float32Array(v * 4), b = new Float32Array(v * 2), c = new Float32Array(v * 3), ix = new Uint16Array(n * 6), R = Math.random;
  for (let k = 0; k < n; k++) { const f = [R() * B[0], R() * B[1], R() * B[2], .018 + R() * .028], e = [1.3 + R() * .9, R() * 6.28], o = k * 4; for (let u = 0; u < 4; u++) { a.set(f, (o + u) * 4); b.set(e, (o + u) * 2); c.set([u & 1 ? .5 : -.5, u & 2 ? .5 : -.5, 0], (o + u) * 3); } ix.set([o, o + 1, o + 3, o, o + 3, o + 2], k * 6); }
  g.setAttribute('position', new THREE.BufferAttribute(c, 3)); g.setAttribute('fa', new THREE.BufferAttribute(a, 4)); g.setAttribute('fb', new THREE.BufferAttribute(b, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const fa = attribute('fa', 'vec4'), fb = attribute('fb', 'vec2'), box = vec3(...B);
  const fall = vec3(U.drift.x.add(sin(time.mul(.9).add(fb.y)).mul(.5)), time.mul(fb.x).negate(), U.drift.y);
  const rel = mod(fa.xyz.add(fall).sub(cameraPosition), box).sub(box.mul(.5));
  const right = cameraWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz, up = cameraWorldMatrix.mul(vec4(0, 1, 0, 0)).xyz;
  m.positionNode = cameraPosition.add(rel).add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(fa.w).mul(smoothstep(.4, 2, rel.length())).mul(smoothstep(13, 10, rel.length())));
  m.colorNode = vec4(mix(U.fogC.mul(1.12), vec3(.62, .68, .76), varying(smoothstep(11, 2.5, rel.length()))), 1); m.fog = false;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; return mesh;
}

// lamps bloom in the fog, and shine a little further than the things they stand on
export function makeHalos(lamps) {
  const n = lamps.length, P = new Float32Array(n * 12), C = new Float32Array(n * 12), K = new Float32Array(n * 16), ix = [];
  lamps.forEach((l, i) => { for (let u = 0; u < 4; u++) { const o = i * 4 + u; P.set([u & 1 ? 1 : -1, u & 2 ? 1 : -1, 0], o * 3); C.set([l.x, l.y, l.z], o * 3); K.set([...l.c.map(v => v * Math.min(1.6, l.i)), l.pw ? 1 : 0], o * 4); } const o = i * 4; ix.push(o, o + 1, o + 3, o, o + 3, o + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('ha', new THREE.BufferAttribute(C, 3)); g.setAttribute('hc', new THREE.BufferAttribute(K, 4)); g.setIndex(ix);
  const c = attribute('ha', 'vec3'), k = attribute('hc', 'vec4'), v = cameraPosition.sub(c), d = v.length(), right = cameraWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz, up = cameraWorldMatrix.mul(vec4(0, 1, 0, 0)).xyz, t = d.div(U.fogF), m = new THREE.MeshBasicNodeMaterial();
  m.positionNode = c.add(v.div(d).mul(.7)).add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(t.mul(1.5).add(.9)));
  const a = varying(k.xyz.mul(mix(float(1), U.power, k.w)).mul(smoothstep(1.25, .8, t)).mul(smoothstep(.02, .3, t)).mul(.34)), r = smoothstep(1, 0, positionGeometry.xy.length());
  m.colorNode = vec4(a.mul(r.mul(r)), 1); m.fog = false; m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; return mesh;
}
