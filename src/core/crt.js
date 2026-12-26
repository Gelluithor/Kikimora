// The old television. The game draws its few lines as always; this takes that finished picture and shows it on a glass tube:
// a composite signal (colour lags behind brightness), glowing phosphor that fades slowly, 240 lines drawn by a beam, an aperture grille, a bulging glass in a dark frame.
const VS = `#version 300 es
out vec2 q; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); q = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D a, b; uniform vec2 size; uniform float t, dt, bad, on, calm, mono;
float h(vec2 p) { vec3 s = fract(vec3(p.xyx) * .1031); s += dot(s, s.yzx + 33.33); return fract((s.x + s.y) * s.z); }
`;
// the signal and the phosphor: brightness stays sharp, colour smears to the right, bright things leave a trail
const SIGNAL = HEAD + `
const mat3 Y = mat3(.299, .596, .211, .587, -.274, -.523, .114, -.322, .312), R = mat3(1., 1., 1., .956, -.272, -1.106, .621, -.647, 1.703);
void main() { float n = h(vec2(floor(q.y * 240.), floor(t * 60.))) - .5, tear = bad * bad * smoothstep(.985, 1., sin(q.y * 9. + t * 2.3)) * .045; vec2 u = vec2(q.x + n * (.0011 + bad * .003) + sin(q.y * 5. + t * 1.7) * .0006 + tear, q.y), px = vec2(1. / size.x, 0.);
  vec3 s0 = Y * texture(a, u).rgb; float y = s0.x * .62 + (Y * texture(a, u - px * .8).rgb).x * .19 + (Y * texture(a, u + px * .8).rgb).x * .19; y += (s0.x - (Y * texture(a, u - px * 2.).rgb).x) * .3;
  if (mono > .5) { y = y * .92 + .17 * (Y * texture(a, u - px * 11.).rgb).x + .07 * (Y * texture(a, u - px * 23.).rgb).x; float r = clamp(y, 0., 1.); o = vec4(max(vec3(r), texture(b, q).rgb * exp(-dt * 11.) - .004), 1.); return; } // the hill behind the village sends the picture twice more
  vec2 c = vec2(0.); float w = 0.; for (int i = -2; i <= 5; i++) { float k = exp(-float((i - 1) * (i - 1)) * .16); c += (Y * texture(a, u - px * float(i) * 1.9).rgb).yz * k; w += k; }
  vec3 v = clamp(R * vec3(y, c / w * 1.3), 0., 1.), old = texture(b, q).rgb; o = vec4(max(v, old * exp(-dt * vec3(24., 21., 28.)) - .004), 1.); }`;
const GLASS = HEAD + `
vec3 beam(vec2 u, float l) { return pow(vec3(texture(a, vec2(u.x + (.0009 + .0016 * abs(u.x - .5) * 2.), l)).r, texture(a, vec2(u.x, l)).g, texture(a, vec2(u.x - (.0009 + .0016 * abs(u.x - .5) * 2.), l)).b), vec3(2.2)); }
void main() { vec2 c = q * 2. - 1.; c *= (1. + c.yx * c.yx * vec2(.05, .075)) * vec2(1.04, 1.055); c.y /= max(.004, smoothstep(.0, .55, on)); c.x /= max(.02, smoothstep(.0, .3, on)); vec2 u = c * .5 + .5; float asp = size.x / size.y;
  vec2 e = abs(c) * vec2(asp, 1.) - vec2(asp, 1.) + .13; float edge = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .13, in_ = smoothstep(.004, -.004, edge);
  const float L = 240.; float ly = u.y * L - .5, i0 = floor(ly), f = ly - i0; vec3 x0 = beam(u, (i0 + .5) / L), x1 = beam(u, (i0 + 1.5) / L); vec3 s0 = mix(vec3(.17), vec3(.36), sqrt(x0)), s1 = mix(vec3(.17), vec3(.36), sqrt(x1));
  vec3 lines = x0 * exp(-f * f / (2. * s0 * s0)) * .46 / s0 + x1 * exp(-(1. - f) * (1. - f) / (2. * s1 * s1)) * .46 / s1, flat_ = beam(u, u.y); vec3 v = mix(flat_, lines, smoothstep(1.6, 2.8, size.y / L)) * 1.12;
  float w = size.y > 1500. ? 2. : 1.; int m = int(mod(gl_FragCoord.x / w, 3.)); vec3 g = m == 0 ? vec3(1.6, .7, .7) : m == 1 ? vec3(.7, 1.6, .7) : vec3(.7, .7, 1.6); v *= mix(g, vec3(1.), mono);
  vec3 bloom = pow(textureLod(a, u, 2.5).rgb, vec3(2.)) * .3 + pow(textureLod(a, u, 4.5).rgb, vec3(2.)) * .42; v += bloom;
  v = mix(v, vec3(dot(v, vec3(.3, .59, .11))) * vec3(.86, 1., 1.13) * 1.12, mono);
  float n = h(floor(gl_FragCoord.xy / max(1., size.y / 480.)) + floor(t * 50.) * 7.31) - .5; 
  float hum = fract(u.y - t * .11); v *= 1. + calm * (.17 * smoothstep(.0, .18, hum) * smoothstep(.36, .18, hum) + .018 * sin(t * 91.)); v += vec3(.0045, .0052, .0066);
  v *= 1. - .5 * smoothstep(.35, 1.5, dot(c, c)); v += (1. - smoothstep(0., .5, on)) * step(.001, on) * vec3(.9, 1., 1.1); v = pow(max(v, 0.), vec3(1. / 2.2)); v += n * (.075 + bad * .2) * (1. + mono * .9); v += .045 * smoothstep(.55, 0., length((q - vec2(.2, .93)) * vec2(1.4, 2.4)));
  vec2 r = clamp(u, .02, .98); float lip = smoothstep(.05, .0, edge), top = .5 + .5 * c.y / (abs(c.x) + abs(c.y)); float wood = .8 + .22 * sin(gl_FragCoord.y / size.y * 260. + 9. * h(vec2(floor(gl_FragCoord.y / size.y * 90.), 3.)) + sin(gl_FragCoord.x / size.x * 7.) * 5.) + .12 * h(vec2(floor(gl_FragCoord.x / 9.), floor(gl_FragCoord.y / 2.))); vec3 rim = mix(mix(vec3(.17, .158, .145), vec3(.33, .185, .09) * wood, mono) * (.65 + .6 * top) + (h(floor(gl_FragCoord.xy / 2.)) - .5) * .014, vec3(.02, .019, .018), lip) + pow(textureLod(a, r, 4.).rgb, vec3(1.2)) * .34 * exp(-max(edge, 0.) * 22.); o = vec4(mix(rim, v, in_), 1.); }`;
export class Crt {
  constructor(src) { this.src = src; this.on = false; this.failed = false; }
  start() {
    const c = this.c = document.createElement('canvas'); c.id = 'tv'; this.src.after(c); const g = this.g = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!g) throw Error('no webgl2');
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead(); });
    const prog = fs => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; for (const n of ['a', 'b', 'size', 't', 'dt', 'bad', 'on', 'calm', 'mono']) u[n] = g.getUniformLocation(p, n); return { p, u }; };
    this.P = [prog(SIGNAL), prog(GLASS)]; g.bindVertexArray(g.createVertexArray()); this.in = this.tex(); this.T = [this.tex(true), this.tex(true)]; this.F = [g.createFramebuffer(), g.createFramebuffer()]; this.w = 0; this.calm = matchMedia('(prefers-reduced-motion:reduce)');
  }
  tex(mip) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  dead() { this.failed = true; this.on = false; if (this.c) this.c.remove(); this.c = null; this.changed && this.changed(); }
  // 1 a colour set, 2 a black and white one from a Czechoslovak living room
  set(on) { this.mono = on === 2; on = !!on && !this.failed; if (on === this.on) return this.on; if (on && !this.c) try { this.start(); } catch (e) { console.info('television', e.message); this.dead(); return false; } this.on = on; if (this.c) this.c.style.display = on ? 'block' : 'none'; this.t0 = performance.now(); this.last = 0; return on; }
  // where a point of the flat picture (0..1 from the top left) is seen on the bulging glass
  place(x, y) { if (!this.on) return [x, y]; const u = x * 2 - 1, v = y * 2 - 1; let a = u, b = v; for (let i = 0; i < 5; i++) { a = u / (1.04 * (1 + b * b * .05)); b = v / (1.055 * (1 + a * a * .075)); } return [a * .5 + .5, b * .5 + .5]; }
  // straight after the frame was drawn, while the browser still holds it
  draw(bad = 0) {
    if (!this.on) return; const g = this.g, s = this.src, now = performance.now(), dt = Math.min(.1, (now - (this.last || now - 16)) / 1000); this.last = now; const k = Math.min(devicePixelRatio || 1, 1440 / innerHeight), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    g.activeTexture(g.TEXTURE0); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.bindTexture(g.TEXTURE_2D, this.in); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, s);
    if (this.w !== s.width || this.h !== s.height) { this.w = s.width; this.h = s.height; for (const i of [0, 1]) { g.bindTexture(g.TEXTURE_2D, this.T[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, this.w, this.h, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.generateMipmap(g.TEXTURE_2D); g.bindFramebuffer(g.FRAMEBUFFER, this.F[i]); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.T[i], 0); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); } }
    const pass = ({ p, u }, fb, w, h, a, b) => { g.useProgram(p); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, w, h); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, b); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a); g.uniform1i(u.a, 0); g.uniform1i(u.b, 1); g.uniform2f(u.size, w, h); g.uniform1f(u.t, now / 1000 % 1000); g.uniform1f(u.dt, dt); g.uniform1f(u.bad, bad); g.uniform1f(u.on, (now - this.t0) / 900); g.uniform1f(u.calm, this.calm.matches ? 0 : 1); g.uniform1f(u.mono, this.mono ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3); };
    const [A, B] = this.T; pass(this.P[0], this.F[0], this.w, this.h, this.in, B); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A); g.generateMipmap(g.TEXTURE_2D); pass(this.P[1], null, W, H, A, this.in); this.T.reverse(); this.F.reverse();
  }
}
