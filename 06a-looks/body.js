// The Flesh, 06A: the body.
//
// One unbroken surface that lines the far end of a cellar passage: end wall, side walls,
// vault and the edges of the floor. It is a single grid, wrapped round the weak spot like
// rings round a drain: rings start at the weak spot, spread over the end wall, turn the
// corner and run out along the passage until the growth thins to nothing on the brick.
// So there are no pieces and no seams, and everything can lean toward the spot.
//
// Only the rings nearest the spot ever move (the weak spot is a working part). The rest of
// the body is static: what makes it breathe is in the skin.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../06-shared/metrics.js';

export const ROOM = {
  w: M.corridor.faceWall, h: M.ceiling.cellar, l: 7.0,      // a passage wide enough to stand back and face a wall
  spring: 1.95,                                              // where the walls end and the vault begins
  rib: { z: 2.25, d: 0.36, t: 0.13 },                        // a stone rib round walls and vault
  axis: 1.05,                                                // height of the weak spot: the chest of a boy of METRICS.child.height, raised arm's reach
};

export const CFG = {
  around: 384, rings: { spot: 40, wall: 34, corner: 14, tube: 150 }, spotR: 0.56, corner: 0.42,
  phone: { around: 288, rings: { spot: 32, wall: 26, corner: 10, tube: 108 } },
  thick: { end: 0.36, mouth: 0.13 },        // how far the skin stands off the brick, deep in and near its margin
  focus: 1.35,                              // how far in front of the end wall the growth is heading
  margin: 2.75, rim: 0.075, rimWidth: 0.17,
  lap: { per: 1.15, amp: 0.21, notch: 0.05 }, // heavy folds of hide slumping over each other
  swell: 0.21, belly: 0.17, sag: 0.42, relax: 4,
  live: 1.05,                               // rings within this many metres of the spot are recomputed when it moves
};

// ---------------------------------------------------------------- noise
const PERM = (() => { const p = new Uint8Array(512), r = (() => { let s = 1234567; return () => (s = Math.imul(s, 48271) % 2147483647 >>> 0) / 2147483647; })(); const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(Math.abs(r()) * (i + 1)) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) p[i] = a[i & 255]; return p; })();
const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10), P = PERM;
  const a = P[X & 255] + (Y & 255), b = P[(X + 1) & 255] + (Y & 255), k = Z & 255;
  const aa = P[a & 511] + k, ab = P[(a + 1) & 511] + k, ba = P[b & 511] + k, bb = P[(b + 1) & 511] + k;
  const l = (t, p, q) => p + t * (q - p);
  return l(w, l(v, l(u, grad(P[aa & 511], x, y, z), grad(P[ba & 511], x - 1, y, z)), l(u, grad(P[ab & 511], x, y - 1, z), grad(P[bb & 511], x - 1, y - 1, z))),
              l(v, l(u, grad(P[(aa + 1) & 511], x, y, z - 1), grad(P[(ba + 1) & 511], x - 1, y, z - 1)), l(u, grad(P[(ab + 1) & 511], x, y - 1, z - 1), grad(P[(bb + 1) & 511], x - 1, y - 1, z - 1))));
}
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- the room's section, seen from the axis
// How far it is from the axis (0, ROOM.axis) to the floor, a wall or the vault in direction a.
export function sectionRadius(a) {
  const c = Math.cos(a), s = Math.sin(a), W = ROOM.w / 2, up = ROOM.spring - ROOM.axis, rise = ROOM.h - ROOM.spring;
  let t = Math.abs(c) > 1e-6 ? W / Math.abs(c) : Infinity;
  if (s < 0) return Math.min(t, -ROOM.axis / s);
  if (t * s <= up) return t;
  const A = c * c / (W * W) + s * s / (rise * rise), B = -2 * s * up / (rise * rise), C = up * up / (rise * rise) - 1;
  return (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
}
export const ribAt = z => { const r = ROOM.rib, d = Math.abs(z - r.z) - r.d / 2; return r.t * (1 - smooth(-0.02, 0.05, d)); };

// How far along the passage the growth has crept, at this place on the brick.
export const reach = (x, y, z, floor, vault, corner) => CFG.margin + 0.55 * corner + 0.35 * vault - 0.95 * floor * (1 - corner)
  + 1.15 * noise(x * 0.8 + 11, y * 0.8 + 5, z * 0.35) + 0.35 * noise(x * 2.3, y * 2.3 + 9, z * 1.4) + 0.10 * noise(x * 7, y * 7, z * 5);

// ---------------------------------------------------------------- the surface
export function createBody({ phone = false } = {}) {
  const Q = phone ? CFG.phone : CFG, NA = Q.around, R = Q.rings, NR = R.spot + R.wall + R.corner + R.tube, NV = NA * NR;
  const TAU = Math.PI * 2;
  // the section, rounded: the growth fills corners
  const raw = new Float32Array(NA), round = new Float32Array(NA), nx = new Float32Array(NA), ny = new Float32Array(NA), corner = new Float32Array(NA);
  for (let i = 0; i < NA; i++) raw[i] = sectionRadius(i / NA * TAU);
  const w = Math.round(NA * 0.045);
  for (let i = 0; i < NA; i++) { let s = 0, k = 0; for (let j = -2 * w; j <= 2 * w; j++) { const g = Math.exp(-j * j / (w * w) * 1.1); s += raw[(i + j + 2 * NA) % NA] * g; k += g; } round[i] = Math.min(s / k, raw[i] + 0.02); }
  for (let i = 0; i < NA; i++) {
    const a = i / NA * TAU, p = (i + 1) % NA, m = (i + NA - 1) % NA, A = p / NA * TAU, B = m / NA * TAU;
    const tx = round[p] * Math.cos(A) - round[m] * Math.cos(B), ty = round[p] * Math.sin(A) - round[m] * Math.sin(B), l = Math.hypot(tx, ty);
    nx[i] = -ty / l; ny[i] = tx / l;
    corner[i] = clamp((raw[i] - round[i]) / 0.12);
  }

  const base = new Float32Array(NV * 3), nrm = new Float32Array(NV * 3), stat = new Float32Array(NV * 3);   // the brick point, its normal, the resting surface
  const rho = new Float32Array(NV), ang = new Float32Array(NV), edge = new Float32Array(NV), thickness = new Float32Array(NV);
  const out3 = new Float32Array(NV * 3), pos = new Float32Array(NV * 3), nor = new Float32Array(NV * 3), ao = new Float32Array(NV), spot = new Float32Array(NV), pale = new Float32Array(NV), edgeOut = new Float32Array(NV);

  const id = (i, j) => j * NA + i;
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
    const a = i / NA * TAU, c = Math.cos(a), s = Math.sin(a), k = id(i, j), Rr = j < R.spot + R.wall + R.corner ? round[i] : lerp(round[i], raw[i], smooth(0, 0.4, (j - R.spot - R.wall - R.corner) / R.tube)), flat = round[i] - CFG.corner;
    let r, z, nr, nz;                                             // radius, depth, normal: outward part and depth part
    if (j < R.spot + R.wall) {
      const spotR = Math.min(CFG.spotR, flat * 0.96);
      r = j < R.spot ? spotR * Math.pow(j / R.spot, 1.12) : lerp(spotR, flat, (j - R.spot) / R.wall); z = 0; nr = 0; nz = 1;
    } else if (j < R.spot + R.wall + R.corner) {
      const f = (j - R.spot - R.wall) / R.corner * Math.PI / 2; r = flat + CFG.corner * Math.sin(f); z = CFG.corner * (1 - Math.cos(f)); nr = Math.sin(f); nz = Math.cos(f);
    } else {
      const f = (j - R.spot - R.wall - R.corner) / (R.tube - 1); r = Rr; z = CFG.corner + f * (ROOM.l - 1.3 - CFG.corner); nr = 1; nz = 0;
    }
    base[k * 3] = c * r; base[k * 3 + 1] = ROOM.axis + s * r; base[k * 3 + 2] = z;
    nrm[k * 3] = nx[i] * nr; nrm[k * 3 + 1] = ny[i] * nr; nrm[k * 3 + 2] = nz;
    // it grows toward a line down the middle of the passage, never straight off the brick: thick growth in a corner cannot fold through itself
    { const f = Math.max(z, CFG.focus) - z, l = Math.hypot(r, f); out3[k * 3] = -c * r / l; out3[k * 3 + 1] = -s * r / l; out3[k * 3 + 2] = f / l; }
    // along the surface from the spot, near enough
    rho[k] = r; ang[k] = a;
  }

  // the resting surface
  for (let k = 0; k < NV; k++) {
    const x = base[k * 3], y = base[k * 3 + 1], z = base[k * 3 + 2], n0 = nrm[k * 3], n1 = nrm[k * 3 + 1], n2 = nrm[k * 3 + 2], i = k % NA;
    const floor = clamp((n1 - 0.35) / 0.5), vault = clamp((-n1 - 0.25) / 0.5), wall = 1 - Math.max(floor, vault);
    const big = noise(x * 0.55 + 3.1, y * 0.55, z * 0.55 + 8.2);
    // where the growth ends: it creeps further along the damp corners of the floor and along the vault
    const e = reach(x, y, z, floor, vault, corner[i]) - z;        // metres inside its margin
    edge[k] = e;
    const inside = smooth(0, 0.9, e), f = clamp(e / CFG.rimWidth), rim = e <= 0 ? -0.09 + 0.06 * clamp(1 + e / 0.06) : lerp(-0.03, CFG.rim, Math.pow(Math.sin(f * Math.PI / 2), 0.75));
    let t = rim + (lerp(CFG.thick.end, CFG.thick.mouth, smooth(0.2, 4.0, z)) - CFG.rim) * inside;
    t += (Math.hypot(x, y - ROOM.axis) - round[i]) * smooth(0, 0.7, e) * (z > CFG.corner ? 1 : 0);
    // broad swells, then folds of hide lapping over each other as they slump
    const wx = x + 0.28 * noise(x * 0.9 + 40, y * 0.9, z * 0.9), wy = y + 0.28 * noise(x * 0.9, y * 0.9 + 70, z * 0.9), wz = z + 0.28 * noise(x * 0.9, y * 0.9, z * 0.9 + 20);
    const swell = CFG.swell * (noise(wx * 0.95 + 3, wy * 0.95, wz * 0.95) * 1.2 + 0.35 * noise(wx * 2.1, wy * 2.1 + 9, wz * 2.1));
    const ph = CFG.lap.per * wy + 1.25 * noise(wx * 0.62 + 5, wy * 0.5, wz * 0.62) + 0.4 * noise(wx * 1.7, wy * 1.3 + 31, wz * 1.7) + 0.25;
    const saw = ph - Math.floor(ph), keep = smooth(-0.22, 0.28, noise(wx * 0.7 + 17, wy * 0.7, wz * 0.7 + 4));
    const lap = smooth(0, 0.21, saw) * Math.pow(1 - saw, 1.2) * 1.12, notch = Math.exp(-Math.pow(Math.min(saw, 1 - saw) / 0.075, 2));
    const A = keep * inside * (1 - 0.8 * floor) * (1 - 0.35 * vault);
    t += inside * (swell * (1 - 0.6 * floor) + CFG.belly * vault * Math.max(0, noise(wx * 1.1 + 21, wy, wz * 1.1) + 0.12) * 1.8);
    t += A * (CFG.lap.amp * lap - CFG.lap.notch * notch);
    t += inside * (0.020 * noise(x * 3.9, y * 3.9, z * 3.9 + 2) + 0.007 * noise(x * 8.5 + 7, y * 8.5, z * 8.5)) * (1 - 0.5 * floor);
    t += inside * 0.10 * corner[i] * smooth(3.4, 1.0, z);        // deep in, the room has no corners left
    if (e > 0) t = Math.max(t, Math.min(rim, 0.03));
    if (floor > 0) t = lerp(t, e > 0 ? Math.min(t, 0.05 + 0.05 * big + 0.16 * corner[i] + 0.05 * inside) : t, floor);
    thickness[k] = t;
    const rib = (1 - floor) * ribAt(z) * (0.35 + 0.65 * smooth(0.0, 0.25, 0.3 + wall + vault));
    const d = t + rib;
    // weight: what stands out hangs a little lower
    const droop = CFG.sag * A * CFG.lap.amp * lap * (1 - vault) + 0.12 * inside * Math.max(0, swell) * wall;
    // measured off the brick, travelled along the growing direction
    const g0 = out3[k * 3], g1 = out3[k * 3 + 1], g2 = out3[k * 3 + 2], go = d / Math.max(0.55, g0 * n0 + g1 * n1 + g2 * n2);
    stat[k * 3] = x + g0 * go; stat[k * 3 + 1] = y + g1 * go - droop; stat[k * 3 + 2] = z + g2 * go;
    if (stat[k * 3 + 1] < 0.004 && e > 0) stat[k * 3 + 1] = 0.004;
  }
  // take the last roughness of the grid out of it: skin has no corners
  for (let pass = 0; pass < CFG.relax; pass++) {
    const was = stat.slice();
    for (let j = 1; j < NR - 1; j++) for (let i = 0; i < NA; i++) {
      const k = id(i, j); if (edge[k] < -0.12) continue;
      const l = id((i + NA - 1) % NA, j), r = id((i + 1) % NA, j), u = k + NA, d = k - NA, near = j < 4 ? 0 : 0.5;
      for (let c = 0; c < 3; c++) stat[k * 3 + c] = lerp(was[k * 3 + c], (was[l * 3 + c] + was[r * 3 + c] + was[u * 3 + c] + was[d * 3 + c]) / 4, near);
    }
  }
  pos.set(stat);

  // ---- triangles, facing into the room
  // (nothing is drawn where it has not grown)
  let index = new Uint32Array((NR - 1) * NA * 6), q = 0;
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) {
    const a = id(i, j), b = id((i + 1) % NA, j), c = id(i, j + 1), d = id((i + 1) % NA, j + 1);
    if (Math.max(edge[a], edge[b], edge[c], edge[d]) < -0.02) continue;
    index[q++] = a; index[q++] = c; index[q++] = b; index[q++] = b; index[q++] = c; index[q++] = d;
  }
  index = index.slice(0, q);
  const NLIVE = (() => { let j = 0; while (j < NR && Math.max(...[0, NA >> 2, NA >> 1, 3 * NA >> 2].map(i => rho[id(i, j)])) < CFG.live && j < R.spot + R.wall) j++; return Math.min(NR - 2, j); })();

  function normals(j0, j1) {
    for (let j = j0; j < j1; j++) for (let i = 0; i < NA; i++) {
      const k = id(i, j) * 3, l = id((i + NA - 1) % NA, j) * 3, r = id((i + 1) % NA, j) * 3, u = id(i, Math.min(NR - 1, j + 1)) * 3, d = id(i, Math.max(0, j - 1)) * 3;
      const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2], bx = pos[u] - pos[d], by = pos[u + 1] - pos[d + 1], bz = pos[u + 2] - pos[d + 2];
      let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; const n = Math.hypot(x, y, z) || 1;
      nor[k] = x / n; nor[k + 1] = y / n; nor[k + 2] = z / n;
    }
    if (j0 === 0) { let x = 0, y = 0, z = 0; for (let i = 0; i < NA; i++) { const k = id(i, 1) * 3; x += nor[k]; y += nor[k + 1]; z += nor[k + 2]; } const n = Math.hypot(x, y, z) || 1; for (let i = 0; i < NA; i++) { const k = id(i, 0) * 3; nor[k] = x / n; nor[k + 1] = y / n; nor[k + 2] = z / n; } }
  }
  // How closed-in each point is: compare it with the average of its surroundings, at three sizes.
  const cav = new Float32Array(NV);
  function occlusion() {
    cav.fill(0);
    const tmp = new Float32Array(NV * 3), sum = new Float32Array(NV * 3);
    for (const [cells, gain] of [[3, 9], [8, 4.2], [18, 1.9]]) {
      for (let j = 0; j < NR; j++) for (let c = 0; c < 3; c++) {        // around
        let s = 0; for (let i = -cells; i <= cells; i++) s += pos[id((i + NA) % NA, j) * 3 + c];
        for (let i = 0; i < NA; i++) { tmp[id(i, j) * 3 + c] = s / (2 * cells + 1); s += pos[id((i + cells + 1) % NA, j) * 3 + c] - pos[id((i - cells + NA) % NA, j) * 3 + c]; }
      }
      for (let i = 0; i < NA; i++) for (let c = 0; c < 3; c++) {        // along
        const at = j => tmp[id(i, clamp(j, 0, NR - 1)) * 3 + c];
        let s = 0; for (let j = -cells; j <= cells; j++) s += at(j);
        for (let j = 0; j < NR; j++) { sum[id(i, j) * 3 + c] = s / (2 * cells + 1); s += at(j + cells + 1) - at(j - cells); }
      }
      for (let k = 0; k < NV; k++) cav[k] += gain * ((sum[k * 3] - pos[k * 3]) * nor[k * 3] + (sum[k * 3 + 1] - pos[k * 3 + 1]) * nor[k * 3 + 1] + (sum[k * 3 + 2] - pos[k * 3 + 2]) * nor[k * 3 + 2]);
    }
  }
  normals(0, NR); occlusion();
  const aoRest = new Float32Array(NV);
  for (let k = 0; k < NV; k++) { aoRest[k] = clamp(1.02 - 1.35 * Math.max(0, cav[k]) + 0.25 * Math.max(0, -cav[k]), 0.12, 1); ao[k] = aoRest[k]; edgeOut[k] = clamp(edge[k] / 1.0); }

  const geometry = new THREE.BufferGeometry(), at = (name, arr, n, live) => { const b = new THREE.BufferAttribute(arr, n); if (live) b.setUsage(THREE.DynamicDrawUsage); geometry.setAttribute(name, b); return b; };
  const aPos = at('position', pos, 3, true), aNor = at('normal', nor, 3, true), aAO = at('aAO', ao, 1, true), aSpot = at('aSpot', spot, 1, true), aPale = at('aPale', pale, 1, true);
  at('aEdge', edgeOut, 1); geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, ROOM.h / 2, ROOM.l / 2), ROOM.l);

  const out = { d: 0, y: 0, x: 0, ao: 1, spot: 0, pale: 0 };
  return {
    geometry, count: NV, triangles: index.length / 3, live: NLIVE * NA,
    // Shape the weak spot. fn(r, angle, x, y, out) is asked for every point near it:
    //   r, angle   where the point is, from the middle of the spot      x, y  the same in metres, x to the right, y up
    //   out.d      how far it stands out   out.x, out.y  how far it shifts sideways   out.ao  1 open .. 0 closed in
    //   out.spot   0 .. 1 belongs to the spot's own surface   out.pale 0 .. 1 scar tissue
    shape(fn) {
      for (let k = 0; k < NLIVE * NA; k++) {
        const r = rho[k], a = ang[k], fade = 1 - smooth(CFG.live - 0.3, CFG.live - 0.04, r);
        out.d = out.x = out.y = out.spot = out.pale = 0; out.ao = 1; out.keep = 1;
        fn(r, a, r * Math.cos(a), r * Math.sin(a), out);
        const b = k * 3, own = (stat[b + 2] - (base[b + 2] + thickness[k])) , flat = 1 - (1 - out.keep) * fade;
        // `keep` flattens the body's own folds near the spot, so the spot is not lost in them
        const calm = CFG.thick.end + 0.05 * noise(base[b] * 1.3 + 2, base[b + 1] * 1.3, 0.5), z = lerp(calm, stat[b + 2], flat);
        pos[b] = lerp(base[b], stat[b], flat) + out.x * fade; pos[b + 1] = lerp(base[b + 1], stat[b + 1], flat) + out.y * fade; pos[b + 2] = z + out.d * fade + own * 0;
        ao[k] = clamp(lerp(0.98, aoRest[k], flat) * lerp(1, out.ao, fade), 0.05, 1); spot[k] = out.spot * fade; pale[k] = out.pale * fade;
      }
      normals(0, NLIVE + 1);
      for (const b of [aPos, aNor, aAO, aSpot, aPale]) { b.clearUpdateRanges(); b.addUpdateRange(0, (NLIVE + 2) * NA * b.itemSize); b.needsUpdate = true; }
    },
  };
}
