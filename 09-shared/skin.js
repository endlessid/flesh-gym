// The Flesh, round 09: the skin. The one the designer accepted in round 06, plus what this round needs:
//   the salve      where it was smeared (aSalve, or painted into tPaint), how long ago (uAge, seconds), the next morning (uMorn): skin.salve()
//   old wounds     aMark: above 0 burnt and healed, below 0 frozen and healed
//   light behind   a lantern shut in behind it shines through (uLampAt, uLamp, uLampR), with the shadow of whoever stands before it (tShade)
//
//   const skin = createSkin();  mesh.material = skin.material;  skin.update(time) once a frame
//
// It is laid on by position in the room, so it needs no texture coordinates and shows no seams. Each vertex may carry
// aAO (1 open .. 0 deep in a crease), aEdge (0 at the growing margin .. 1 a metre inside), aSpot (raw meat), aPale (scar).
// Wet does not mean polished: water sits in the pores and creases and runs off steep places; the skin between is only damp.
import * as THREE from '../vendor/three.module.js';

const N = 512;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// gradient noise that repeats after N texels
function field(cells, octaves, gain, seed) {
  const F = new Float32Array(N * N); let amp = 1, sum = 0;
  for (let o = 0; o < octaves; o++, cells *= 2, amp *= gain) {
    const r = rng(seed + o * 101), gx = new Float32Array(cells * cells), gy = new Float32Array(cells * cells);
    for (let i = 0; i < gx.length; i++) { const a = r() * Math.PI * 2; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10); sum += amp;
    for (let y = 0; y < N; y++) { const fy = y / N * cells, y0 = Math.floor(fy), ty = fy - y0, sy = fade(ty), ya = y0 % cells * cells, yb = (y0 + 1) % cells * cells;
      for (let x = 0; x < N; x++) { const fx = x / N * cells, x0 = Math.floor(fx), tx = fx - x0, sx = fade(tx), xa = x0 % cells, xb = (x0 + 1) % cells;
        const a = gx[ya + xa] * tx + gy[ya + xa] * ty, b = gx[ya + xb] * (tx - 1) + gy[ya + xb] * ty, c = gx[yb + xa] * tx + gy[yb + xa] * (ty - 1), d = gx[yb + xb] * (tx - 1) + gy[yb + xb] * (ty - 1);
        const p = a + (b - a) * sx, q = c + (d - c) * sx; F[y * N + x] += (p + (q - p) * sy) * amp; } }
  }
  for (let i = 0; i < F.length; i++) F[i] = clamp(F[i] / sum * 0.95 + 0.5);
  return F;
}
// red and green: the slope of H. blue: H. alpha: a second, broad pattern
function pack(H, A, slope) {
  const d = new Uint8Array(N * N * 4), at = (x, y) => H[((y + N) % N) * N + (x + N) % N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x;
    d[i * 4] = clamp((at(x + 1, y) - at(x - 1, y)) * slope * 0.5 + 0.5) * 255; d[i * 4 + 1] = clamp((at(x, y + 1) - at(x, y - 1)) * slope * 0.5 + 0.5) * 255;
    d[i * 4 + 2] = clamp(H[i]) * 255; d[i * 4 + 3] = clamp(A[i]) * 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
// A sponge: pits of many sizes, packed close but uneven. Each pit has a rank, so that raising one
// threshold opens a few at first and then nearly all of them.
function pores() {
  const V = new Float32Array(N * N), r = rng(5), put = [], cell = 24;
  const crowd = field(3, 3, 0.55, 41), bins = new Map();
  for (let tries = 0; tries < 9000; tries++) {
    const x = r() * N, y = r() * N, c = crowd[(y | 0) * N + (x | 0)], R = 3.2 + 14.5 * Math.pow(r(), 2.1) * smooth(0.28, 0.7, c) + 2 * r();
    const bx = Math.floor(x / cell), by = Math.floor(y / cell), nb = Math.ceil(N / cell); let ok = true;
    for (let j = -2; j <= 2 && ok; j++) for (let i = -2; i <= 2 && ok; i++) for (const q of bins.get(((by + j + nb) % nb) * nb + (bx + i + nb) % nb) || []) {
      let dx = Math.abs(q.x - x), dy = Math.abs(q.y - y); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); if (dx * dx + dy * dy < (q.R + R) * (q.R + R) * 0.92) { ok = false; break; } }
    if (!ok) continue;
    const p = { x, y, R, rank: r(), sq: 0.72 + 0.5 * r(), a: r() * 3.14 }; put.push(p); const key = by * nb + bx; bins.has(key) ? bins.get(key).push(p) : bins.set(key, [p]);
  }
  for (const p of put) { const R = Math.ceil(p.R * 1.35), c = Math.cos(p.a), s = Math.sin(p.a), w1 = r() * 6.28, w2 = r() * 6.28;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const fx = i + 0.5 - (p.x % 1), fy = j + 0.5 - (p.y % 1), u = (fx * c + fy * s), v = (-fx * s + fy * c) / p.sq, th = Math.atan2(v, u);
      const d = Math.hypot(u, v) / (p.R * (1 + 0.13 * Math.sin(2 * th + w1) + 0.08 * Math.sin(3 * th + w2)));
      if (d < 1) { const k = (((p.y | 0) + j + N) % N) * N + ((p.x | 0) + i + N) % N; V[k] = Math.max(V[k], smooth(0, 0.62, 1 - d) * (0.42 + 0.58 * p.rank)); } } }
  return pack(V, field(4, 4, 0.55, 77), 5.5);
}
// Hide: a fine pimpled grain crossed by shallow wrinkles.
function hide() {
  const fine = field(48, 3, 0.6, 9), mid = field(14, 3, 0.55, 23), wr = field(9, 3, 0.5, 31), H = new Float32Array(N * N);
  for (let i = 0; i < H.length; i++) { const w = 1 - Math.min(1, Math.abs(wr[i] - 0.5) * 9); H[i] = clamp(0.5 + (fine[i] - 0.5) * 1.15 + (mid[i] - 0.5) * 0.8 - 0.30 * w * w); }
  return pack(H, field(3, 5, 0.55, 63), 4.5);
}

const GLSL_PARS = /* glsl */`
  uniform sampler2D tPore, tHide;
  uniform float uTime, uWet, uSponge, uFungus, uRed, uSweat, uBruise, uBristle, uWave, uWaveAmt, uPulse, uSpill, uGlow, uFill, uSize;
  uniform vec3 uWound; uniform int uKind;
  varying vec3 vPw; varying vec3 vNw; varying float vAO, vEdge, vSpot, vPale, vDry, vSalve, vMark;
  uniform int uSalve; uniform float uAge, uMorn, uRub, uDim, uFoot, uHorn, uLamp, uLampR, uStill; uniform vec4 uLadder; uniform sampler2D tShade; uniform mat4 uShadeM; uniform float uShade; uniform vec3 uLampAt, uPasteC; uniform sampler2D tPaint; uniform vec4 uPaintBox; uniform float uPaint;
  float gWrap = 0.0; vec3 gSSS = vec3(0.0); float gAO = 1.0; vec3 gGlow = vec3(0.0);
  vec4 hash4(vec2 p) { vec4 q = fract(vec4(p.xyxy) * vec4(.1031, .1030, .0973, .1099)); q += dot(q, q.wzxy + 33.33); return fract((q.xxyz + q.yzzw) * q.zywx); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash4(i).x, hash4(i + vec2(1., 0.)).x, f.x), mix(hash4(i + vec2(0., 1.)).x, hash4(i + vec2(1., 1.)).x, f.x), f.y); }
  // one texture laid on from three sides; G is its slope as a direction in the room
  vec4 tri(sampler2D t, vec3 p, vec3 w, out vec3 G) {
    vec4 a = texture2D(t, p.zy), b = texture2D(t, p.xz), c = texture2D(t, p.xy);
    vec2 ga = a.xy * 2. - 1., gb = b.xy * 2. - 1., gc = c.xy * 2. - 1.;
    G = w.x * vec3(0., ga.y, ga.x) + w.y * vec3(gb.x, 0., gb.y) + w.z * vec3(gc.x, gc.y, 0.);
    return a * w.x + b * w.y + c * w.z;
  }
  // strokes of a flat hand along a wall: x: 1 under a stroke .. 0 beside it, y: the ridges the fingers leave
  vec2 strokesAt(vec2 q) {
    q += vec2(vnoise(q * 3.1), vnoise(q * 3.7 + 5.)) * .07 - .035;
    float row = floor(q.y / .185), v = fract(q.y / .185) - .5; vec4 r = hash4(vec2(row, 3.7)); float L = .70 + .50 * r.y, x = q.x / L + r.x * 5., id = floor(x), u = x - id; vec4 h = hash4(vec2(id, row + .5));
    v += (h.y - .5) * .34 + (u - .5) * (h.z - .5) * 1.1; float a = smoothstep(.02, .12, u) * smoothstep(.99, .72 - .2 * h.w, u) * step(.10, h.x); return vec2(a * (1. - smoothstep(.24, .58, abs(v))), .5 + .5 * cos(v * 46. + 2. * vnoise(q * 9.)));
  }
  // a dried coat falls into pieces: x: how far from the nearest crack, y: a number of its own for every piece
  vec2 pieces(vec2 p) { vec2 i = floor(p), f = p - i; float d1 = 9., d2 = 9.; vec2 id = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = hash4(i + g).xy * .84 + .08; float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d; } return vec2(d2 - d1, hash4(id + 7.3).x); }
  // things that hang in clear flesh: straw and barley, one layer of them. rgb: colour, a: is there something
  vec4 hanging(vec2 q, float seed) {
    vec4 c = vec4(0.); vec2 k = q / .062 + seed, i = floor(k), f = (k - i - .5) * .062; vec4 h = hash4(i + seed); float a = h.x * 6.283; f -= (h.yz - .5) * .03; vec2 g = vec2(f.x * cos(a) + f.y * sin(a), -f.x * sin(a) + f.y * cos(a));
    if (h.w > .60) { float e = length(g / vec2(.0085, .0036)); c = vec4(vec3(.62, .40, .15) * (.75 + .5 * smoothstep(.2, .0, abs(g.y / .0036))), 1. - smoothstep(.85, 1.1, e)); }
    vec2 k2 = q / .19 + seed * 1.7, i2 = floor(k2), f2 = (k2 - i2 - .5) * .19; vec4 h2 = hash4(i2 + seed + 11.); a = h2.x * 6.283; f2 -= (h2.yz - .5) * .05; g = vec2(f2.x * cos(a) + f2.y * sin(a), -f2.x * sin(a) + f2.y * cos(a)); float s = (1. - smoothstep(.0014, .0022, abs(g.y + .004 * sin(g.x * 40.)))) * step(abs(g.x), .068) * step(.35, h2.w); return mix(c, vec4(.70, .52, .24, 1.), s);
  }
  // drops pressed out of the pores: they swell, let go and run. xy: slope, z: drop, w: the wet track it leaves
  vec4 drops(vec2 uv, vec2 cell, float rmax, float amt, float slide, float speed) {
    vec2 q = uv / cell; q.y += hash4(vec2(floor(q.x), 7.)).x; vec2 id = floor(q); vec4 r = hash4(id + 3.1);
    vec2 f = (q - id) * cell; float on = step(1. - amt, r.x), T = fract(uTime * speed * (.6 + .8 * r.y) + r.z), top = cell.y - 1.6 * rmax;
    float fall = slide * smoothstep(.5, 1., T), R = rmax * mix(.4, 1., r.y * r.y) * smoothstep(0., .4, T) * (1. - smoothstep(.93, 1., T));
    float x = mix(1.3 * rmax, cell.x - 1.3 * rmax, r.w) + slide * .004 * sin(f.y * 90. + r.x * 40.);
    vec2 d = f - vec2(x, top - fall * fall * (top - 1.6 * rmax)); d.y *= d.y > 0. ? .62 : 1.;
    float m = on * (1. - smoothstep(.8, 1.05, length(d) / max(R, 1e-5)));
    float tr = on * slide * step(0., d.y) * step(f.y, top) * (1. - smoothstep(.25, .6, abs(d.x) / max(R, 1e-5)));
    return vec4(d / max(R, 1e-5) * m, m, tr);
  }
`;

const GLSL_SURFACE = /* glsl */`
  vec3 nW = normalize(vNw), sW = pow(abs(nW), vec3(6.)); sW /= sW.x + sW.y + sW.z;
  float vMarkOut = 0.; float dist = distance(vPw, uWound), down = clamp(-nW.y, 0., 1.), upw = clamp(nW.y, 0., 1.), steep = 1. - abs(nW.y);
  float wq = (dist - uWave) / .38, wave = uWaveAmt * exp(-wq * wq), crease = 1. - vAO;
  vec3 gB, gH, gP, gQ;
  vec4 broad = tri(tHide, vPw * .33 + .13, sW, gB), hideT = tri(tHide, vPw * 2.1, sW, gH), porA = tri(tPore, vPw * 1.75, sW, gP), porB = tri(tPore, vPw * 4.3 + .37, sW, gQ);
  float mott = broad.a, blot = broad.b;

  // ---- the growing margin: pale, dry and velvety, the way the rim of a bracket fungus is
  float eN = vEdge / (.24 + .62 * uFungus) + (mott - .5) * .32 + (hideT.b - .5) * .06;
  float tanz = 1. - smoothstep(.10, .62, eN), rim = 1. - smoothstep(.02, .20, eN);

  // ---- pores
  float hard = max(vPale, uKind == 1 ? vSpot : uKind == 2 ? vSpot * .9 : 0.);
  float open = uSponge * mix(.42, 1.06, smoothstep(.34, .66, mott + .22 * crease)) * (1. - .75 * tanz) + .45 * wave;
  open = mix(open, .10, .9 * uBristle) * (1. - hard);
  float th = 1. - open * .93;
  float pitA = smoothstep(th, th + .24, porA.b), pitB = .8 * smoothstep(th + .06, th + .30, porB.b), pit = max(pitA, pitB);
  float away = smoothstep(1.6, 4.6, length(vViewPosition)); pitB *= 1. - .85 * away; pit = max(pitA * (1. - .25 * away), pitB);
  float sA = smoothstep(th - .10, th + .08, porA.b), sB = smoothstep(th - .04, th + .14, porB.b) * (1. - .8 * away);

  // ---- water: how soaked it is here, and where it stands as a film
  float soak = clamp(uWet * mix(.62, 1.08, smoothstep(.30, .68, blot)) + (.30 * crease + .22 * down) * uWet + .5 * wave, 0., 1.15) * (1. - .85 * tanz) * (1. - .5 * vPale) * (1. - vDry);
  float low = 1. - .80 * pit - .34 * (1. - hideT.b) - .62 * crease, level = mix(-.45, .60, soak);
  float film = 1. - smoothstep(level - .16, level + .02, low);
  float hx = sW.x > sW.z ? vPw.z : vPw.x, wander = (texture2D(tHide, vec2(hx * .9, vPw.y * .45)).a - .5) * .15;
  float rx = hx + wander, run = .62 * vnoise(vec2(rx * 40., vPw.y * 1.5 + uTime * .05)) + .38 * vnoise(vec2(rx * 95. + 7., vPw.y * 4. + uTime * .09)) + (hideT.b - .5) * .25;
  float runs = smoothstep(.66, .80, run) * smoothstep(.35, .85, steep) * smoothstep(.45, .95, soak);
  film = max(film, runs * .85);

  // ---- colour: raw liver, brown before it is red, clouded with purple and ochre
  float tone = .46 * mott + .30 * hideT.b + .24 * blot + .10 * vAO;
  vec3 col = mix(vec3(.036, .0085, .0090), vec3(.112, .0250, .0195), smoothstep(.34, .56, tone));
  col = mix(col, vec3(.200, .0580, .0380), .75 * smoothstep(.54, .76, tone));
  col = mix(col, vec3(.060, .0160, .0300), .60 * smoothstep(.50, .74, blot));
  col = mix(col, vec3(.24, .105, .050), .30 * smoothstep(.58, .80, mott) * (1. - down));
  col = mix(col, col * 1.2 + vec3(.035, .012, .009), .45 * down);
  col *= mix(1., .30, pit) * mix(1., 1.18, (sA - pitA) * .8);                                   // dark inside a pore, a paler lip round it
  // fungus: growth bands toward the margin, and a soft dust on old, raised, drier skin
  vec3 tanC = vec3(.27, .110, .064), creamC = vec3(.40, .250, .160);
  col = mix(col, tanC * (.85 + .3 * hideT.b) * (1. + .13 * sin(vEdge * 46. + mott * 9.)), tanz * .88);
  col = mix(col, creamC * (.82 + .3 * hideT.b), rim);
  float dust = (.35 + .65 * uFungus) * smoothstep(0., .1, uFungus) * smoothstep(.86 - .46 * uFungus, 1.08 - .46 * uFungus, .52 * mott + .22 * hideT.b + .30 * vAO + .16 * upw) * (1. - .7 * clamp(soak, 0., 1.)) * (1. - pit);
  col = mix(col, vec3(.42, .29, .21), dust * .72);
  col = mix(col, vec3(.50, .30, .225) * (.85 + .3 * hideT.b), vPale * .9);
  col = mix(col, vec3(.215, .112, .074) * (.45 + 1.1 * hideT.b) * mix(1., .4, pit), vDry * .85);        // dried by fire: pale, matt, shrivelled

  // ---- old wounds, healed over. Burnt: pale, tight and dry, with black crust left on it in broken islands. Frozen: grey and
  // leathery, like meat kept too long in the cold, with a frayed edge. Neither has a rim: no wound may look like an opening
  if (abs(vMark) > .02) {
    vec3 gM; vec4 brk = tri(tHide, vPw * vec3(1.0, .62, 1.0) + .57, sW, gM); float frayed = (brk.a - .5) * 1.9 + (mott - .5) * 1.0 + (hideT.b - .5) * .22;
    float hurt = smoothstep(.20, .46, vMark + frayed * .55), crust = hurt * smoothstep(.52, .60, brk.a + .30 * (vMark - .55) + (hideT.b - .5) * .30 + (blot - .5) * .5), cold = smoothstep(.20, .50, -vMark + frayed * .55);
    float cracks = smoothstep(.030, .0, abs(brk.b - .5)) * hurt;
    col = mix(col, vec3(.235, .118, .082) * (.55 + .85 * hideT.b), hurt * .62); col = mix(col, vec3(.024, .016, .014) * (.6 + 1.2 * hideT.b), crust * .92); col = mix(col, vec3(.085, .020, .012), cracks * crust * .7);
    float veil = cold * (.62 + .38 * smoothstep(.40, .60, brk.a)); col = mix(col, vec3(.176, .150, .146) * (.50 + 1.0 * hideT.b) * mix(1., .55, pit), veil * .80); col = mix(col, vec3(.30, .27, .265), cold * smoothstep(.60, .74, brk.a) * .45);
    film *= (1. - .9 * hurt) * (1. - .8 * cold); vMarkOut = max(hurt, cold);
  }
  // ---- how it shows danger
  // redder: the generic one, for comparison
  col = mix(col, col * vec3(1.9, .80, .76) + vec3(.030, .0, .0), uRed * .85);
  // bruise: it stains blue-black from the hurt outward, pores and creases first
  float front = uBruise * 1.75 - .15, bd = front - dist - (mott - .5) * 1.5 - (blot - .5) * .8 - (hideT.b - .5) * .35;
  float br = smoothstep(0., .45, bd) * step(.001, uBruise), fr = smoothstep(-.10, .10, bd) * (1. - smoothstep(.10, .50, bd)) * step(.001, uBruise);
  br *= clamp(.72 + .4 * pit + .4 * crease, 0., 1.);
  col = mix(col, vec3(.0085, .0160, .0330) * (.7 + .6 * hideT.b), br * .93); col = mix(col, vec3(.030, .090, .100), fr * .62);

  float rough = mix(mix(.95, .60, clamp(soak * 1.15, 0., 1.)), .15, film); rough = mix(rough, .92, vMarkOut * .8);
  col *= mix(1., .55, clamp(soak, 0., 1.)); { float l = dot(col, vec3(.3, .6, .1)); col = max(vec3(0.), mix(vec3(l), col, 1. + .22 * clamp(soak, 0., 1.))); }
  vec3 bump = (gP * sA * 1.05 + gQ * sB * .60) - gH * .34 * (1. - pit);
  bump *= (1. - .86 * film) * (1. - .35 * away); rough = mix(rough, max(rough, .26), away); bump -= gH * .5 * vDry;

  // ---- the salve. amt: 1 under a stroke .. 0 a hand's width away; age: seconds since it went on here; uMorn: the next morning
  // 11: its colour leaves one part of it and gathers in another (vSalve 1: there), as far as uMorn says
  if (uSalve == 11) { float w = smoothstep(.18, .80, vSalve + (mott - .5) * .55 + (hideT.b - .5) * .22), k = uMorn; col = mix(col, mix(vec3(.225, .150, .112), vec3(.360, .262, .195), hideT.b) * mix(1., .35, pit), k * (1. - w) * .62 * (1. - rim)); col = mix(col, vec3(.017, .0026, .0026) * (.7 + .8 * hideT.b), k * w * .95); rough = mix(rough, .58, k * w * .8); }
  if (uSalve > 0 && uSalve < 11) {
    float amt = vSalve, age = uAge, ridge = .5, over = 0.; vec3 rG = vec3(0.); vec2 wuv = sW.y > max(sW.x, sW.z) ? vPw.xz : vec2(hx, vPw.y);
    if (uPaint > .5) {
      vec2 pu = (vPw.xy - uPaintBox.xy) / uPaintBox.zw, tx = vec2(.006) / uPaintBox.zw; vec4 pt = texture2D(tPaint, pu); amt = pt.r; age = uAge - pt.g; ridge = pt.b;
      rG = vec3(texture2D(tPaint, pu + vec2(tx.x, 0.)).b - texture2D(tPaint, pu - vec2(tx.x, 0.)).b, texture2D(tPaint, pu + vec2(0., tx.y)).b - texture2D(tPaint, pu - vec2(0., tx.y)).b, 0.);
      float ys = 1. / uPaintBox.w; over = max(max(texture2D(tPaint, pu + vec2(0., .09 * ys)).r, .8 * texture2D(tPaint, pu + vec2(0., .19 * ys)).r), max(.62 * texture2D(tPaint, pu + vec2(0., .31 * ys)).r, .45 * texture2D(tPaint, pu + vec2(0., .44 * ys)).r));
    } else if (amt > .01) { vec2 k = strokesAt(vec2(hx, vPw.y)); amt = smoothstep(.12, .75, amt) * k.x; ridge = k.y; over = amt; }
    float here = max(amt, over);
    if (here > .01 && age > 0.) {
      vec3 gK; vec4 brk = tri(tHide, vPw * vec3(1.05, .8, 1.05) + .57, sW, gK); float fray = (hideT.b - .5) * .55 + (mott - .5) * .5 + (brk.a - .5) * .5, fine = vnoise(wuv * 230.);
      float under = smoothstep(.55, .74, amt + fray * .34), a1 = smoothstep(0., 1.1, age), a2 = smoothstep(1.4, 9.5, age), M = uMorn;
      ridge = mix(.5, ridge, .55 + .45 * smoothstep(.35, .65, blot)); rG *= .62; vec3 paste = uPasteC * (.74 + .24 * ridge) * (.80 + .40 * hideT.b); float rubL = uRub * M * smoothstep(.115, .045, abs(vPw.y - .92 - .05 * sin(hx * 2.6) - (hideT.b - .5) * .05)) * smoothstep(.40, .56, brk.a + .1);
      if (uSalve == 10) {                         // nothing but the smears themselves, dried and stretched
        float left = under * smoothstep(.40, .74, .62 * hideT.b + .42 * brk.a + .13 * ridge); col = mix(col, paste * .50, left * .72); rough = mix(rough, .93, left); bump -= rG * 1.2 * left; col = mix(col, col * .72, under * .5);
      } else if (uSalve == 1) {                   // it weeps: water comes out of it, and what is left is salt
        float cover = under * (1. - .80 * a2) * (1. - M), wetA = max(under, smoothstep(.30, .62, over + fray * .3)) * (1. - M);
        col = mix(col, paste * mix(1., .55, smoothstep(.62, .78, fine)), cover * .88); rough = mix(rough, .80, cover); bump -= rG * 2.4 * cover;
        float sheen = wetA * a1; col = mix(col, col * vec3(.70, .62, .62), sheen * .75); rough = mix(rough, .46, sheen * .8); bump *= 1. - .35 * sheen;
        vec4 d1 = drops(wuv, vec2(.058, .30), .0150, .95 * a2 * wetA, 1., .13), d2 = drops(wuv * vec2(-1., 1.) + .43, vec2(.026, .031), .0092, .95 * a1 * under * (1. - M), 0., .05), d3 = drops(wuv + .19, vec2(.043, .22), .0115, .85 * a2 * wetA, 1., .17);
        vec4 d = d1.z > d3.z ? d1 : d3; d = d.z > d2.z ? d : vec4(d2.xyz, d.w); float tr = max(d1.w, d3.w); rough = mix(rough, .08, tr); bump *= 1. - .9 * tr; col = mix(col, col * .60, tr * .8);
        col = mix(col, col * .50 + vec3(.55, .53, .50) * pow(clamp(-d.y * .75 + .25, 0., 1.), 1.5) + vec3(.9) * smoothstep(.42, .25, length(d.xy / max(d.z, .01) - vec2(-.3, .42))) * .55, d.z); rough = mix(rough, .04, d.z); bump = mix(bump, (vec3(1., 0., 0.) * d.x + vec3(0., 1., 0.) * d.y) * 2.2, d.z);
        float lx = hx + .02 * vnoise(vec2(hx * 9., vPw.y * 7.)), line = smoothstep(.80, .87, vnoise(vec2(lx * 34. + 3., vPw.y * .9)) + (hideT.b - .5) * .16) * smoothstep(.30, .55, over + fray * .3) * smoothstep(.30, .55, vnoise(vec2(hx * 11., vPw.y * 5.)) + .25 * over), rimS = smoothstep(.13, .02, abs(amt + fray * .55 - .54)) * smoothstep(.34, .56, brk.a + .12), crust = M * max(max(line, rimS), under * smoothstep(.53, .62, brk.a)) * (1. - rubL);
        col = mix(col, col * vec3(.80, .74, .74) + vec3(.02), M * under * .8); rough = mix(rough, .9, M * max(under, crust)); col = mix(col, vec3(.70, .66, .57) * (.55 + .7 * fine) * (.8 + .4 * hideT.b), crust * .92); bump += (gQ * 1.4 - gH) * crust;
      } else if (uSalve == 2) {                   // its colour draws back from it. In the morning it is the other way round
        float cover = under * (1. - .7 * a1) * (1. - M); col = mix(col, mix(col, paste, .30), cover); rough = mix(rough, .38, under * (1. - M) * .7); bump -= rG * 1.4 * cover;
        float gone = under * a1, crowd = smoothstep(.20, .50, amt + fray * .22) * (1. - smoothstep(.52, .72, amt + fray * .34)) * a2;
        vec3 pale = mix(vec3(.225, .150, .112), vec3(.360, .262, .195), smoothstep(.36, .64, hideT.b * .6 + mott * .4)) * mix(1., .28, pit) * mix(1., .86, smoothstep(.5, .7, blot)); col = mix(col, pale, gone * (1. - M) * mix(.55, .95, a2)); col = mix(col, vec3(.062, .0085, .0075) * (.7 + .6 * hideT.b), crowd * (1. - M) * .82);
        vec3 deepC = vec3(.064, .0098, .0088) * (.7 + .8 * hideT.b); col = mix(col, deepC, under * M * .86); col = mix(col, col * 1.35 + vec3(.05, .025, .017), M * crowd * .55); rough = mix(rough, .62, under * M * .8); bump *= 1. - .6 * under * M;
      } else if (uSalve == 3) {                   // it goes clear: one looks a finger deep into it
        float cover = under * (1. - a1) * (1. - M), cl = under * max(smoothstep(.6, 6., age), M), slit = max(.30, -dot(normalize(vPw - cameraPosition), nW)); vec3 rd = normalize(vPw - cameraPosition) / slit;
        col = mix(col, paste, cover * .9); bump -= rG * 2.2 * cover; rough = mix(rough, .30, cover);
        vec3 amber = vec3(1., .64, .33), seen = vec3(.058, .0190, .0082) + vec3(.040, .0150, .0050) * brk.a; float gleam = 0.;
        for (int i = 3; i >= 0; i--) { float dp = .012 + .021 * float(i); vec3 q = vPw + rd * dp; vec2 qq = sW.x > sW.z ? q.zy : q.xy; vec4 h = hanging(qq, 3.1 + 5.3 * float(i)); vec3 att = exp(-dp * vec3(9., 17., 34.)); seen = mix(seen, h.rgb * amber * .80 * att, h.a * .92);
          if (i == 2 && M > .5) { vec2 s = vec2(qq.x - uLadder.x - (qq.y - uLadder.y) * uLadder.w, qq.y - uLadder.y); float e = .003, rung = abs(fract(s.y / .235 + .30) - .5) * .235, rail = smoothstep(.024 + e, .024, abs(abs(s.x) - uLadder.z)) * smoothstep(e, -e, s.y), step1 = smoothstep(.017 + e, .017, rung) * smoothstep(uLadder.z + .03, uLadder.z + .03 - e, abs(s.x)) * smoothstep(-.03, -.04, s.y), wd = max(rail, step1); vec3 timber = vec3(.46, .33, .19) * (.62 + .30 * sin(s.x * 520. * rail + s.y * 700. * (1. - rail) + 3. * sin(s.y * 9.)) + .25 * (1. - rail) * smoothstep(-.017, .017, fract(s.y / .235 + .30) - .5)); seen = mix(seen, timber * mix(vec3(1.), amber, .40) * (.40 + .60 * att), wd * .96); }
          seen += amber * .006 * att; }
        col = mix(col, seen, cl * .96); rough = mix(rough, mix(.24, .40, hideT.b), cl); bump *= 1. - .72 * cl; gGlow += cl * seen * .30; float lipC = smoothstep(.34, .52, amt + fray * .34) * (1. - cl); col = mix(col, col * vec3(1.35, 1.0, .85), lipC * max(a2, M) * .6);
      } else if (uSalve == 4) {                   // it foams it off
        float slide = 0., f = under; if (uPaint > .5) { slide = (.04 + .22 * vnoise(vec2(hx * 6.5, 2.)) + .06 * vnoise(vec2(hx * 19., 5.))) * smoothstep(1.2, 11., age); vec4 p2 = texture2D(tPaint, (vPw.xy + vec2(0., slide) - uPaintBox.xy) / uPaintBox.zw); f = smoothstep(.50, .72, p2.r + fray * .42); f = max(f, smoothstep(.55, .75, over + fray * .3) * smoothstep(.70, .85, vnoise(vec2(hx * 17., vPw.y * 2. + .15 * uTime))) * a2); }
        float cover = under * (1. - a1) * (1. - M); col = mix(col, paste, cover * .92); bump -= rG * 2.4 * cover; rough = mix(rough, .85, cover);
        vec3 gF, gE; vec4 b1 = tri(tPore, vPw * 5.6 + vec3(0., .05 * uTime, 0.), sW, gF), b2 = tri(tPore, vPw * 12. + vec3(.3, .09 * uTime, .1), sW, gE); float foam = f * smoothstep(.05, .75, age) * (1. - M) * smoothstep(.02, .16, b1.b + b2.b * .6 + .12 * f);
        col = mix(col, col * 1.25 + vec3(.012, .004, .003), under * a2 * (1. - f) * .7); rough = mix(rough, .30, under * a2 * (1. - f)); col = mix(col, vec3(.72, .645, .52) * (.50 + .55 * smoothstep(0., .5, b1.b) + .22 * b2.b), foam * .95); rough = mix(rough, .34, foam); bump = mix(bump, gF * 1.7 + gE * .9, foam);
        float foot = M * smoothstep(.34, .16, vPw.y - uFoot + (hideT.b - .5) * .12 + (brk.a - .5) * .5) * smoothstep(.0, .3, uPaint > .5 ? 1. : amt), holes = smoothstep(.10, .28, porA.b); col = mix(col, vec3(.50, .42, .295) * (.65 + .6 * hideT.b) * mix(1., .28, holes), foot * .95); rough = mix(rough, .96, foot); bump += gP * 1.2 * foot;
        col = mix(col, col * 1.18 + vec3(.010, .004, .003), under * M * .6);
      } else if (uSalve == 5) {                   // it drinks it, and is fed
        float sink = smoothstep(.7, 6.5, age), thr = mix(-.35, 1.15, sink), left = under * (1. - M) * smoothstep(thr - .12, thr + .12, .80 * max(smoothstep(.03, .30, porA.b), .8 * smoothstep(.05, .35, porB.b)) + .30 * hideT.b); col = mix(col, paste, left * .95); bump -= rG * 3.2 * left; rough = mix(rough, .40, left);
        float creep = .80 * smoothstep(1., 11., age), edge = amt + fray * .42 - (1. - .97 * creep), stain = smoothstep(0., .07, edge) * step(.02, amt) * (1. - left); float wetE = stain * (1. - smoothstep(.0, .22, edge)); vec3 dk = vec3(.060, .0120, .0082) * (.65 + .8 * hideT.b);
        col = mix(col, dk, stain * (1. - M) * .86); rough = mix(rough, .44, stain * (1. - M) * .75); bump *= 1. - .55 * stain * (1. - M); col = mix(col, dk * .55, wetE * (1. - M) * .8);
        if (M > .5) { float lv = amt + fray * .42, inside = smoothstep(.50, .66, lv), rings = max(smoothstep(.036, .006, abs(lv - .40)), .85 * smoothstep(.040, .006, abs(lv - .15))) * step(.03, amt); col = mix(col, vec3(.120, .050, .030) * (.7 + .6 * hideT.b), smoothstep(.15, .24, lv) * (1. - inside) * .55); col = mix(col, vec3(.052, .012, .0085) * (.7 + .7 * hideT.b), inside * .62); col = mix(col, vec3(.370, .230, .125) * (.7 + .6 * hideT.b), rings * .88); rough = mix(rough, .90, max(rings, inside * .6)); }
      } else if (uSalve == 6) {                   // a coat of clay: it tells how much the body has grown under it
        vec2 pp = wuv / .135 + vec2(vnoise(wuv * 14.), vnoise(wuv * 14. + 9.)) * .55, vv = pieces(pp); float e = vv.x * .135 * .5, coat = under * a1; vec3 clay = mix(uPasteC * (.84 + .10 * ridge) * (.82 + .36 * hideT.b), uPasteC * (.80 + .36 * hideT.b), M) * mix(.60, 1., a2);
        float hair = .0007 + .0011 * a2 + M * (.0085 + .0105 * vnoise(wuv * 6. + 3.)), crack = (1. - smoothstep(hair, hair + .0022, e)) * max(a2, M), lost = M * step(.90, vv.y), on = max(under * (1. - a1), coat) * (1. - crack) * (1. - max(lost, rubL));
        vec3 young = vec3(.070, .0105, .0095) * (.7 + .6 * hideT.b); col = mix(col, mix(young, vec3(.013, .006, .005), 1. - M), under * crack * .95); col = mix(col, young, under * max(lost, rubL)); rough = mix(rough, .38, under * M * (1. - on)); bump *= 1. - .6 * under * M * (1. - on);
        float shade = 1. - .45 * (1. - smoothstep(hair, hair + .010, e)) * M; col = mix(col, clay * shade, on * .97); rough = mix(rough, mix(.35, .97, a2), on); bump = mix(bump, -rG * mix(1.7, .6, M) - gH * .35, on);
      } else if (uSalve == 7) {                   // another mould takes hold of it: first white, then golden with powder
        float cover = under * (1. - a1) * (1. - M); col = mix(col, paste, cover * .9); bump -= rG * 2.0 * cover; float dull = under * a1; rough = mix(rough, .97, dull); bump *= 1. - .5 * dull;
        float creep = mix(.22, .60, smoothstep(1.5, 12., age)) * a1, ed = amt + fray * .62 + (fine - .5) * .16 - (1. - creep), fuzz = smoothstep(.0, .30, ed) * step(.02, amt); float wool = .55 + .45 * smoothstep(.35, .62, .6 * fine + .4 * hideT.b); vec3 white = vec3(.62, .575, .475) * wool;
        col = mix(col, white, fuzz * smoothstep(.8, 7., age) * (1. - M) * .90); rough = mix(rough, 1., fuzz);
        if (M > .5) { float gd = smoothstep(.40, .62, amt + fray * .75 + (fine - .5) * .20) * (1. - .93 * rubL); vec3 gold = mix(vec3(.47, .265, .055), vec3(.66, .43, .115), hideT.b) * (.62 + .60 * fine) * mix(1., .45, pit); col = mix(col, white * .8, smoothstep(.22, .42, amt + fray * .6) * (1. - gd) * .62); col = mix(col, gold, gd * .95); rough = mix(rough, 1., gd); bump *= 1. - .5 * gd; }
      } else if (uSalve == 8) {                   // it shines, in the dark, wherever it is alive
        float cover = under * (1. - .75 * a2) * (1. - M); col = mix(col, paste, cover * .85); rough = mix(rough, .75, cover); bump -= rG * 1.8 * cover;
        float creep = smoothstep(1., 13., age) * .90, lit = smoothstep(.0, .45, amt + fray * .55 - (1. - creep)) * step(.01, amt), st = max(under * a1, lit * .75), eye2 = max(smoothstep(.22, .62, porA.b), .75 * smoothstep(.26, .60, porB.b)), beat = .82 + .18 * sin(uTime * .9 + mott * 14.);
        gGlow += vec3(.026, .150, .072) * st * (.045 + 1.75 * eye2 + .10 * under * hideT.b) * beat * mix(1., .50, M);
      } else if (uSalve == 9) {                   // it falls asleep: nothing moves there any more, and dust settles on it
        float cover = under * (1. - .93 * a2) * (1. - M); col = mix(col, paste, cover * .9); bump -= rG * 2.0 * cover; rough = mix(rough, .35, cover);
        float q = smoothstep(.10, .60, amt + fray * .3) * a2; rough = mix(rough, .86, q); col = mix(col, vec3(dot(col, vec3(.55, .4, .05))) * vec3(1.75, 1.32, 1.16) + vec3(.012), q * .58); bump *= 1. - .45 * q;
        float dst = M * smoothstep(.34, .62, amt + fray * .5) * (1. - .92 * rubL) * smoothstep(.20, .55, .45 * hideT.b + .35 * fine + .35 * (1. - pit)); col = mix(col, vec3(.262, .222, .180) * (.72 + .5 * fine), dst * .86); rough = mix(rough, 1., dst);
      }
    }
  }

  // ---- bristle: pores shut, the skin draws tight toward the hurt and stands up in goose-flesh
  if (uBristle > .001) {
    vec3 gG; vec4 gz = tri(tPore, vPw * 5.2 + .71, sW, gG); float up = uBristle * smoothstep(.05, .45, gz.b);
    bump -= gG * 1.5 * uBristle; col = mix(col, col * 1.55 + vec3(.05, .024, .016), up * .55); rough = mix(rough, .50, up * .7);
    vec2 to = vPw.xy - uWound.xy; float ph = atan(to.y, to.x), rr = length(to) + .05, wn = (mott - .5) * 3.;
    float k = 19., a = ph * k + wn + 1.2 * sin(ph * 5.), env = uBristle * smoothstep(.12, .35, rr) * (1. - smoothstep(1.2, 2.4, dist)) * (.45 + .55 * smoothstep(.35, .65, blot)) * (1. - upw);
    bump += vec3(-sin(ph), cos(ph), 0.) * cos(a) * env * .55; col *= 1. - .34 * env * smoothstep(.55, 1., -sin(a));
  }
  // ---- sweat: dark juice pressed out of the pores, beading, letting go and running
  if (uSweat > .001) {
    vec2 uv = sW.x > sW.z ? vPw.zy : vPw.xy; vec3 tU = sW.x > sW.z ? vec3(0., 0., 1.) : vec3(1., 0., 0.), tV = vec3(0., 1., 0.); float slide = 1.;
    if (sW.y > max(sW.x, sW.z)) { uv = vPw.xz; tU = vec3(1., 0., 0.); tV = vec3(0., 0., 1.); slide = 0.; }
    float sure = smoothstep(.45, .62, max(sW.x, max(sW.y, sW.z))) * (1. - .8 * tanz);
    vec4 d1 = drops(uv, vec2(.075, .30), .0125, uSweat * .75 * sure, slide, .11), d2 = drops(uv + .37, vec2(.031, .036), .0068, uSweat * .85 * sure, 0., .06), d3 = drops(uv * vec2(-1., 1.) + .81, vec2(.052, .19), .0085, uSweat * .6 * sure, slide, .15);
    vec4 d = d1.z > d3.z ? d1 : d3; d = d.z > d2.z ? d : vec4(d2.xyz, d.w); float tr = max(d1.w, d3.w);
    vec3 juice = vec3(.120, .040, .0105);
    col = mix(col, juice * .30, tr * .85); film = max(film, tr); rough = mix(rough, .14, tr); bump *= 1. - .8 * tr;
    col = mix(col, juice * (1.1 + 2.2 * clamp(-d.y * .8 + .35, 0., 1.)), d.z * .95); rough = mix(rough, .07, d.z);
    bump = mix(bump, (tU * d.x + tV * d.y) * 1.9, d.z); film = max(film, d.z);
    float st = uSweat * .55; col *= 1. - st * .35; rough = mix(rough, .42, st * .5 * (1. - film));
  }

  // ---- the weak spot's own surface
  vec2 so = vPw.xy - uWound.xy; float sr = length(so);
  if (uKind == 1 && vSpot > .001) {            // a taut blister: stretched skin, and the dark juice showing through it
    vec2 sn = so / uSize; float dome = pow(clamp(1. - dot(sn, sn) * .80, 0., 1.), .7);
    float c1 = texture2D(tHide, so * .62 + vec2(.017 * uTime, .04 * sin(uTime * .19))).a - .5, c2 = texture2D(tHide, so * 1.9 - vec2(.011 * uTime, -.015 * uTime)).a - .5;
    float deepJ = max(0., uFill * dome * (2.35 - 4.4 * sn.y + 8. * c1 + 3.2 * c2));
    vec3 thin = vec3(.400, .190, .128) * (.55 + .75 * hideT.b) * (1. - .35 * smoothstep(.55, .75, broad.b));
    vec3 mem = thin * exp(-deepJ * vec3(1.55, 3.0, 2.7));                                      // juice swallows green and blue first, so it goes from pink through red to black
    col = mix(col, mem, vSpot); rough = mix(rough, mix(.50, .33, hideT.b) - .06 * dome * uFill, vSpot); film *= 1. - vSpot;
    bump = mix(bump, -gH * .26, vSpot);
    gGlow += vSpot * uGlow * (.10 + .06 * uPulse) * thin * exp(-deepJ * vec3(.60, 2.8, 2.8));  // light let through where the skin is thinnest
  } else if (uKind == 2 && vSpot > .001) {     // gristle, wrung tight
    float an = atan(so.y, so.x) + 2.6 * exp(-sr / .30), fib = .5 + .5 * sin(an * 34. + 5. * hideT.b);
    col = mix(col, mix(vec3(.30, .135, .080), vec3(.66, .455, .30), .35 + .65 * fib) * (.8 + .35 * hideT.b), vSpot * .92); rough = mix(rough, .58, vSpot); film *= 1. - .8 * vSpot;
    bump += vec3(-so.y, so.x, 0.) / max(sr, .02) * cos(an * 34. + 5. * hideT.b) * .35 * vSpot;
  } else if (uKind == 3 && vSpot > .001) {     // raw, plain meat inside a cut: even, no fibre
    col = mix(col, vec3(.250, .036, .027) * (.70 + .60 * hideT.b) * mix(1., .55, smoothstep(.55, .75, blot)), vSpot); rough = mix(rough, mix(.55, .26, smoothstep(.45, .7, hideT.a)), vSpot);
    bump = mix(bump, -gH * .55 + gQ * .25 * sB, vSpot);
    col = mix(col, vec3(.078, .028, .016) * (.6 + .9 * hideT.b), vSpot * uHorn); rough = mix(rough, .38, vSpot * uHorn); bump *= 1. - .7 * vSpot * uHorn;      // and grown as hard as a hoof
  }
  // what runs out of it when it is struck
  float spillX = so.x + .035 * sin(vPw.y * 9.) + (texture2D(tHide, vec2(so.x * 2., vPw.y * .35)).a - .5) * .12;
  float spill = uSpill * step(so.y, .02) * (1. - smoothstep(.035, .13 - .05 * so.y, abs(spillX) - .02)) * smoothstep(-.10 - 1.25 * uSpill, .06 - 1.05 * uSpill, so.y + .25 * run - .1) * step(vPw.z, 1.6);
  col = mix(col, vec3(.060, .0055, .0030), spill * .85); rough = mix(rough, .12, spill * .9); bump *= 1. - .7 * spill;

  vec3 G = bump - nW * dot(bump, nW), nB = normalize(nW + G);
  normal = normalize((viewMatrix * vec4(nB, 0.)).xyz);
  diffuseColor.rgb = col * uDim; roughnessFactor = mix(1., rough, uDim);
  gAO = vAO * mix(1., .55, pit);
  // light goes in a little way and comes out red: soft shadows, no hard terminator
  gWrap = .34; gSSS = mix(col, vec3(.30, .035, .018), .55) * mix(1., .10, clamp(br, 0., 1.)) * (1. - .5 * rim) * uDim;
  if (uKind == 1) { gSSS += vSpot * vec3(.45, .14, .05); }
  gGlow += uRed * vec3(.012, .0006, .0004) * (.5 + .5 * uPulse);
  // a light shut in behind it: it comes through where the growth is thin, orange in the middle and dark red further out
  // and whoever stands before that light throws a shadow on it, soft from the thickness of the flesh (tShade, seen from the lamp)
  if (uLamp > .001) { float ld = distance(vPw, uLampAt) / uLampR, li = exp(-ld * ld * 1.6), sh = 1.;
    if (uShade > .001) { vec4 q = uShadeM * vec4(vPw, 1.); vec2 su = q.xy / q.w * .5 + .5; float a = 0.; for (int i = 0; i < 12; i++) { float f = float(i), rr = .0020 + .0030 * sqrt(f); a += texture2D(tShade, su + rr * vec2(cos(f * 2.4), sin(f * 2.4))).r; } sh = mix(1., .045 + .955 * a / 12., uShade); }
    gGlow += uLamp * li * sh * mix(vec3(.55, .035, .008), vec3(1.0, .30, .06), li * li) * (.55 + .7 * hideT.b) * (1. - .5 * pit); }
`;

// what they smear on it, and its colour
export const SALVES = [null, { paste: 0xcfc7b5 }, { paste: 0xb9b27a }, { paste: 0xa8842f }, { paste: 0xe6e0d0 }, { paste: 0x9c6b2c }, { paste: 0xc9bda6 }, { paste: 0x7e7a55 }, { paste: 0x8f8a80 }, { paste: 0x3f4a2a }, { paste: 0xada38c }];
const BLANK = new THREE.DataTexture(new Uint8Array(4), 1, 1); BLANK.needsUpdate = true;
let drawn = null;                          // the two textures are drawn once and shared by every material
export function createSkin({ kind = 0, dry = 0 } = {}) {
  drawn = drawn || { pore: pores(), hide: hide() };
  const U = {
    tPore: { value: drawn.pore }, tHide: { value: drawn.hide }, uDry: { value: dry }, uTime: { value: 0 }, uWet: { value: 0.7 }, uSponge: { value: 0.6 }, uFungus: { value: 0.5 },
    uRed: { value: 0 }, uSweat: { value: 0 }, uBruise: { value: 0 }, uBristle: { value: 0 }, uWave: { value: 0 }, uWaveAmt: { value: 0 }, uPulse: { value: 0 }, uSpill: { value: 0 }, uGlow: { value: 1 }, uFill: { value: 0.85 }, uSize: { value: 0.225 },
    uWound: { value: new THREE.Vector3(0, 1.05, 0.5) }, uKind: { value: kind }, uBreath: { value: 0.006 }, uRate: { value: 1.1 },
    uSalve: { value: 0 }, uAge: { value: 0 }, uMorn: { value: 0 }, uRub: { value: 1 }, uDim: { value: 1 }, uFoot: { value: 0 }, uHorn: { value: 0 }, uLadder: { value: new THREE.Vector4(0.1, 1.25, 0.16, 0.10) }, uPasteC: { value: new THREE.Color(0x6f6a4a) }, uLampAt: { value: new THREE.Vector3() }, uLamp: { value: 0 }, uLampR: { value: 0.5 }, uStill: { value: 0 }, tShade: { value: BLANK }, uShadeM: { value: new THREE.Matrix4() }, uShade: { value: 0 }, tPaint: { value: BLANK }, uPaintBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uPaint: { value: 0 },
  };
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  material.shadowSide = THREE.FrontSide;
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vPw; varying vec3 vNw; varying float vAO, vEdge, vSpot, vPale, vDry, vSalve, vMark;
      attribute float aAO, aEdge, aSpot, aPale, aSalve, aMark;
      uniform float uTime, uBreath, uRate, uWave, uWaveAmt, uBristle, uDry, uStill, uPaint, uAge; uniform vec3 uWound; uniform int uSalve; uniform sampler2D tPaint; uniform vec4 uPaintBox;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vPw = (modelMatrix * vec4(position, 1.)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal); vAO = aAO;
      vEdge = aEdge; vSpot = aSpot; vPale = aPale; vDry = uDry; vSalve = aSalve; vMark = aMark;
      { float in1 = smoothstep(.05, .6, vEdge), b = .5 + .5 * sin(uTime * uRate + vPw.z * 1.5 + vPw.x * .8 + sin(vPw.y * 1.7));
        float wq = (distance(vPw, uWound) - uWave) / .38, w = uWaveAmt * exp(-wq * wq);
        float calm = uStill; if (uSalve == 9) { float sl = uPaint > .5 ? texture2D(tPaint, (vPw.xy - uPaintBox.xy) / uPaintBox.zw).r : aSalve; calm = max(calm, smoothstep(.05, .5, sl) * smoothstep(1.4, 6., uAge)); }
        transformed += objectNormal * in1 * (uBreath * b * (1. - calm) + .035 * w * (1. - calm)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL_PARS}`)
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(
        'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', `reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
        { float wr = saturate( ( dot( geometryNormal, directLight.direction ) + gWrap ) / ( 1.0 + gWrap ) ); reflectedLight.directDiffuse += directLight.color * max( 0.0, wr * wr - dotNL * .85 ) * gSSS * RECIPROCAL_PI; }`))
      .replace('#include <normal_fragment_maps>', GLSL_SURFACE)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= gAO * gAO; reflectedLight.directDiffuse *= mix( 1.0, gAO, .55 ); reflectedLight.directSpecular *= mix( 1.0, gAO, .7 ); totalEmissiveRadiance += gGlow;`);
  };
  let agit = 0;
  return {
    material, uniforms: U,
    // the ways it can show danger, each 0 .. 1, on top of one another if wanted
    danger({ red = 0, sweat = 0, bruise = 0, bristle = 0 }) { U.uRed.value = red; U.uSweat.value = sweat; U.uBruise.value = bruise; U.uBristle.value = bristle; },
    setAgitation(k) { agit = clamp(k); U.uRate.value = 1.1 + 2.6 * agit; U.uBreath.value = 0.006 + 0.007 * agit; },
    update(t) { U.uTime.value = t; },
    // which answer to the salve: 0 none, 1 to 9 as in SALVES, 10 only the dried smears. age: seconds since it went on. morning: 0 or 1
    salve(kind, { age, morning } = {}) { U.uSalve.value = kind; if (SALVES[kind]) U.uPasteC.value.set(SALVES[kind].paste); if (age != null) U.uAge.value = age; if (morning != null) U.uMorn.value = morning; },
  };
}
