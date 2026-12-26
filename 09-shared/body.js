// The Flesh, round 09: one body, grown from a field.
//
// Say where the growth is with a function f(x, y, z) in metres, negative inside. grow() meshes it once into a single
// skin and gives every point what the skin material wants: how deep in a crease it is, how near the thin margin where
// the growth is still spreading, where it is scarred, where the salve went.
//
//   const g = grow({ f, box, cell: 0.07, planes: roomPlanes, salve: (x, y, z) => 0..1 });
//   const mesh = bodyMesh(g, skin.material);
import * as THREE from '../vendor/three.module.js';
import { skin as nets, slope, smin, smax, clamp, ramp, sin, len2, len3, relief, drift, boxDist, slab, hide, mix } from '../07-shared/field.js';
export { smin, smax, clamp, ramp, sin, len2, len3, relief, drift, boxDist, slab, hide, mix };

// ---------------------------------------------------------------- shapes to build with. All are signed distances in metres
export const ball = (x, y, z, c, r) => { const dx = (x - c[0]) / r[0], dy = (y - c[1]) / r[1], dz = (z - c[2]) / r[2], k = len3(dx, dy, dz); return (k - 1) * Math.min(r[0], r[1], r[2]) * (k > 1 ? 1 : 1); };
// a rounded box lying anywhere: centre, half sizes, turn about the upright axis, tilt of its top along its own x and z (metres per metre)
export function block(x, y, z, c, s, { turn = 0, round = 0.12, tiltX = 0, tiltZ = 0 } = {}) {
  const co = Math.cos(turn), si = Math.sin(turn), X = x - c[0], Z = z - c[2]; let u = X * co - Z * si, w = X * si + Z * co, v = y - c[1]; u -= tiltX * v; w -= tiltZ * v;
  const a = Math.abs(u) - s[0] + round, b = Math.abs(v) - s[1] + round, d = Math.abs(w) - s[2] + round, m = Math.max(a, b, d);
  return (m > 0 ? len3(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) : m) - round;
}
// a wall of growth along a line on the floor: from a to b, [x, z], `wide` thick at the foot, `top` high, leaning in by `lean`
export function wall(x, y, z, a, b, { wide = 0.7, top = 2, lean = 0.12, round = 0.25 } = {}) {
  const ax = b[0] - a[0], az = b[1] - a[1], l = ax * ax + az * az || 1, t = clamp(((x - a[0]) * ax + (z - a[1]) * az) / l, 0, 1), d = len2(x - a[0] - ax * t, z - a[1] - az * t);
  const p = d - wide / 2 + lean * y + round, q = y - top + round; return (p > 0 && q > 0 ? len2(p, q) : Math.max(p, q)) - round;
}
// a lying, standing or leaning trunk between two points, r0 thick at one end and r1 at the other
export function trunk(x, y, z, a, b, r0, r1 = r0) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], t = clamp(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz), 0, 1); return len3(x - a[0] - bx * t, y - a[1] - by * t, z - a[2] - bz * t) - mix(r0, r1, t);
}
// a low cover on a floor: `edge` is the distance to its outline on the floor (negative inside), t its thickness well inside
export const cover = (y, edge, t, r = 0.05) => hide(y, edge, t * ramp(0, -0.8, edge) * 0.65 + t * 0.35, Math.min(r, t * 0.3));

// The surface everybody accepted in round 06 and 07: broad swells, sagging bellies, a few folds. amount: 0 flat .. 1 as in 07.
export const flesh = (x, y, z, amount = 1) => { return -relief(x, y, z) * amount; };
// Flat faces and steps, for places that must not look round: `size` is how high a step is
export const steps = (y, x, z, size = 0.5, deep = 0.05) => { const t = y / size + 0.6 * sin(1.3 * x + 0.8 * z) + 0.35 * sin(2.9 * z - 1.7 * x); const k = t - Math.floor(t); return deep * (k < 0.82 ? k / 0.82 - 0.5 : 0.5 - (k - 0.82) / 0.18); };

// The flat things it lies on. n points into the room.
export const roomPlanes = ({ x0, x1, z0, z1, h, floor = 0 }) => [{ n: [0, 1, 0], d: floor }, ...(h ? [{ n: [0, -1, 0], d: -h }] : []), { n: [1, 0, 0], d: x0 }, { n: [-1, 0, 0], d: -x1 }, { n: [0, 0, 1], d: z0 }, { n: [0, 0, -1], d: -z1 }];

// planes: what it grows on, for the pale margin. inside: a second field that cuts the body off (a room, a hole)
// pale, salve, spot, mark: functions of (x, y, z, nx, ny, nz) to 0 .. 1
// steep: how much faster than one metre per metre the field may grow anywhere; too small and holes appear
export function grow({ f, box, cell = 0.07, steep = 2.2, planes = [], pale = null, salve = null, spot = null, mark = null, edge = null, margin = 1 }) {
  const m = nets((x, y, z) => f(x, y, z) / steep, box, cell), P = m.position, n = m.count, N = new Float32Array(n * 3), one = () => new Float32Array(n), ao = one(), ed = one(), pa = one(), sa = one(), sp = one(), mk = one(), g = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; slope(f, x, y, z, g, cell * 0.45); N.set(g, i * 3); let o = 0;
    for (const d of [0.10, 0.26, 0.55]) o += clamp(1 - f(x + g[0] * d, y + g[1] * d, z + g[2] * d) / d, 0, 1) * (d < 0.2 ? 0.40 : 0.32); ao[i] = clamp(1 - o, 0.05, 1);
    let e = 1; if (edge) e = edge(x, y, z); else for (const p of planes) { const h = x * p.n[0] + y * p.n[1] + z * p.n[2] - p.d; if (h > 0.7 || h < -0.12) continue; const k = 0.04; e = Math.min(e, Math.max(0, -f(x - p.n[0] * (h - k), y - p.n[1] * (h - k), z - p.n[2] * (h - k))) * 1.1 + Math.max(0, h) * 1.5); }
    ed[i] = clamp(e / margin, 0, 1); if (pale) pa[i] = pale(x, y, z, ...g); if (salve) sa[i] = salve(x, y, z, ...g); if (spot) sp[i] = spot(x, y, z, ...g); if (mark) mk[i] = mark(x, y, z, ...g);
  }
  const q = new THREE.BufferGeometry(), put = (k, a, s) => q.setAttribute(k, new THREE.BufferAttribute(a, s)); put('position', P, 3); put('normal', N, 3); put('aAO', ao, 1); put('aEdge', ed, 1); put('aPale', pa, 1); put('aSpot', sp, 1); put('aSalve', sa, 1); put('aMark', mk, 1); q.setIndex(new THREE.BufferAttribute(m.index, 1)); q.computeBoundingSphere();
  q.userData = { samples: m.samples, field: f }; return q;
}
export function bodyMesh(geometry, material, { cast = true } = {}) { const o = new THREE.Mesh(geometry, material); o.castShadow = cast; o.receiveShadow = true; return o; }

// A flat cut through the body, to look inside: the plain, even meat, drawn on one plane. axis: 'y' for a floor plan at that
// height, 'x' or 'z' for an upright section. Use with a clipping plane at the same place.
export function cutFace(f, axis, at, box, { px = 34, colour = [122, 50, 44] } = {}) {
  const [a, b] = axis === 'y' ? ['x', 'z'] : axis === 'x' ? ['z', 'y'] : ['x', 'y'], a0 = box[a + '0'], a1 = box[a + '1'], b0 = box[b + '0'], b1 = box[b + '1'], w = Math.round((a1 - a0) * px), h = Math.round((b1 - b0) * px), d = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = a0 + (i + 0.5) / w * (a1 - a0), v = b0 + (j + 0.5) / h * (b1 - b0), q = axis === 'y' ? f(u, at, v) : axis === 'x' ? f(at, v, u) : f(u, v, at), n = 0.94 + 0.05 * sin(u * 2.3 + 1.7 * sin(v * 1.9)) + 0.04 * (((i * 73 ^ j * 151) & 15) / 15 - 0.5) - 0.30 * ramp(-0.09, 0, q), k = (j * w + i) * 4; d[k] = colour[0] * n; d[k + 1] = colour[1] * n; d[k + 2] = colour[2] * n; d[k + 3] = 255 * ramp(0.02, -0.02, q); }
  const t = new THREE.DataTexture(d, w, h); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const g = new THREE.PlaneGeometry(a1 - a0, b1 - b0), o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.75, side: THREE.DoubleSide }));
  if (axis === 'y') { g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); o.position.set((a0 + a1) / 2, at, (b0 + b1) / 2); } else if (axis === 'x') { g.rotateY(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); o.position.set(at, (b0 + b1) / 2, (a0 + a1) / 2); } else o.position.set((a0 + a1) / 2, (b0 + b1) / 2, at);
  o.receiveShadow = true; return o;
}
