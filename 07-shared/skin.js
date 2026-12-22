// The Flesh, round 07: the skin. The same one the designer accepted in round 06.
//
// Half sponge, half flesh, with fungus in it. One material for the whole body, on any mesh:
// it is laid on by position in the room, so it needs no texture coordinates and shows no seams.
//
//   const skin = createSkin();  mesh.material = skin.material;  skin.update(time) once a frame
//
// Each vertex may carry   aAO    1 open .. 0 deep in a crease      aEdge  0 at the growing margin .. 1 a metre inside it
//                         aSpot  0 .. 1 surface of the weak spot   aPale  0 .. 1 scar tissue
//
// createSkin({ dry: 0 .. 1 }) makes a dried-out version of the same skin, for dead crust.
//
// createSkin({ space: true }) reads the attributes of 06b-space instead: aAO, aEdge the other way round
// (1 on the rim, 0 on the body), aDry 0 soaked .. 1 dried out by fire, aScar 0 .. 1, and aRest, the place
// a point has at rest, so that the pattern does not slide when a lip moves.
//
// Wet does not mean polished. Water sits in the pores and creases and runs off steep places; the skin
// between them is only damp. So the highlight is broken into many small ones, and the colour goes dark
// where it is soaked. All of it is one shader with two tiling textures drawn in code.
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
  varying vec3 vPw; varying vec3 vNw; varying float vAO, vEdge, vSpot, vPale, vDry;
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
  float dist = distance(vPw, uWound), down = clamp(-nW.y, 0., 1.), upw = clamp(nW.y, 0., 1.), steep = 1. - abs(nW.y);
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

  // ---- how it shows danger
  // redder: the generic one, for comparison
  col = mix(col, col * vec3(1.9, .80, .76) + vec3(.030, .0, .0), uRed * .85);
  // bruise: it stains blue-black from the hurt outward, pores and creases first
  float front = uBruise * 1.75 - .15, bd = front - dist - (mott - .5) * 1.5 - (blot - .5) * .8 - (hideT.b - .5) * .35;
  float br = smoothstep(0., .45, bd) * step(.001, uBruise), fr = smoothstep(-.10, .10, bd) * (1. - smoothstep(.10, .50, bd)) * step(.001, uBruise);
  br *= clamp(.72 + .4 * pit + .4 * crease, 0., 1.);
  col = mix(col, vec3(.0085, .0160, .0330) * (.7 + .6 * hideT.b), br * .93); col = mix(col, vec3(.030, .090, .100), fr * .62);

  float rough = mix(mix(.95, .60, clamp(soak * 1.15, 0., 1.)), .15, film);
  col *= mix(1., .55, clamp(soak, 0., 1.)); { float l = dot(col, vec3(.3, .6, .1)); col = max(vec3(0.), mix(vec3(l), col, 1. + .22 * clamp(soak, 0., 1.))); }
  vec3 bump = (gP * sA * 1.05 + gQ * sB * .60) - gH * .34 * (1. - pit);
  bump *= (1. - .86 * film) * (1. - .35 * away); rough = mix(rough, max(rough, .26), away); bump -= gH * .5 * vDry;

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
  }
  // what runs out of it when it is struck
  float spillX = so.x + .035 * sin(vPw.y * 9.) + (texture2D(tHide, vec2(so.x * 2., vPw.y * .35)).a - .5) * .12;
  float spill = uSpill * step(so.y, .02) * (1. - smoothstep(.035, .13 - .05 * so.y, abs(spillX) - .02)) * smoothstep(-.10 - 1.25 * uSpill, .06 - 1.05 * uSpill, so.y + .25 * run - .1) * step(vPw.z, 1.6);
  col = mix(col, vec3(.060, .0055, .0030), spill * .85); rough = mix(rough, .12, spill * .9); bump *= 1. - .7 * spill;

  vec3 G = bump - nW * dot(bump, nW), nB = normalize(nW + G);
  normal = normalize((viewMatrix * vec4(nB, 0.)).xyz);
  diffuseColor.rgb = col; roughnessFactor = rough;
  gAO = vAO * mix(1., .55, pit);
  // light goes in a little way and comes out red: soft shadows, no hard terminator
  gWrap = .34; gSSS = mix(col, vec3(.30, .035, .018), .55) * mix(1., .10, clamp(br, 0., 1.)) * (1. - .5 * rim);
  if (uKind == 1) { gSSS += vSpot * vec3(.45, .14, .05); }
  gGlow += uRed * vec3(.012, .0006, .0004) * (.5 + .5 * uPulse);
`;

let drawn = null;                          // the two textures are drawn once and shared by every material
export function createSkin({ kind = 0, space = false, dry = 0 } = {}) {
  drawn = drawn || { pore: pores(), hide: hide() };
  const U = {
    tPore: { value: drawn.pore }, tHide: { value: drawn.hide }, uDry: { value: dry }, uTime: { value: 0 }, uWet: { value: 0.7 }, uSponge: { value: 0.6 }, uFungus: { value: 0.5 },
    uRed: { value: 0 }, uSweat: { value: 0 }, uBruise: { value: 0 }, uBristle: { value: 0 }, uWave: { value: 0 }, uWaveAmt: { value: 0 }, uPulse: { value: 0 }, uSpill: { value: 0 }, uGlow: { value: 1 }, uFill: { value: 0.85 }, uSize: { value: 0.225 },
    uWound: { value: new THREE.Vector3(0, 1.05, 0.5) }, uKind: { value: kind }, uBreath: { value: 0.006 }, uRate: { value: 1.1 },
  };
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  material.shadowSide = THREE.FrontSide;
  if (space) material.defines = { ...material.defines, SPACE: 1 };
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vPw; varying vec3 vNw; varying float vAO, vEdge, vSpot, vPale, vDry;
      #ifdef SPACE
        attribute float aAO, aEdge, aDry, aScar; attribute vec3 aRest;
      #else
        attribute float aAO, aEdge, aSpot, aPale;
      #endif
      uniform float uTime, uBreath, uRate, uWave, uWaveAmt, uBristle, uDry; uniform vec3 uWound;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vPw = (modelMatrix * vec4(position, 1.)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal); vAO = aAO;
      #ifdef SPACE
        vEdge = .075 + (1. - aEdge) * .70; vSpot = 0.; vPale = aScar; vDry = aDry; vPw = aRest;
      #else
        vEdge = aEdge; vSpot = aSpot; vPale = aPale; vDry = uDry;
      #endif
      { float in1 = smoothstep(.05, .6, vEdge), b = .5 + .5 * sin(uTime * uRate + vPw.z * 1.5 + vPw.x * .8 + sin(vPw.y * 1.7));
        float wq = (distance(vPw, uWound) - uWave) / .38, w = uWaveAmt * exp(-wq * wq);
        transformed += objectNormal * in1 * (uBreath * b + .035 * w); }`);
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
  };
}
