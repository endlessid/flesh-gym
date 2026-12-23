// The Flesh, 08: the tools the scene is built with.
//
// Growth that changes is made the way a game would make it: two prepared shapes of one model and a number between
// them (a morph target). Nothing is simulated, and nothing is worked out again while it moves.
import { noise } from '../06a-looks/body.js';
import { sheet, beam, timber, clamp, lerp, smooth, THREE } from '../07b-boy/shapes.js';
import { ROOM, vaultAt, stones, block, floorAt, slab } from '../07b-boy/cellar.js';

export { noise, sheet, beam, timber, clamp, lerp, smooth, THREE, ROOM, vaultAt, stones, block, floorAt, slab };
export const W = ROOM.w / 2;
export const bell = (x, w) => Math.exp(-(x / w) * (x / w));
export const zigzag = t => Math.abs(((t % 1) + 1) % 1 - 0.5) * 4 - 1;           // -1 .. 1, with corners

export const solid = (geometry, material, cast = true) => { const o = new THREE.Mesh(geometry, material); o.castShadow = cast; o.receiveShadow = true; return o; };

// The stone textures do not join up with themselves. Turned round at every repeat, they do.
for (const m of [stones().wall, stones().flags, stones().dressed]) for (const t of [m.map, m.normalMap]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }

// Texture by position, whatever the shape: each face takes the two axes it lies along.
export function lay(g, dx = 0, dy = 0) {
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i));
    const [u, v] = b > a && b > c ? [x, z] : a > c ? [z, y] : [x, y]; uv[i * 2] = u / 2 + dx; uv[i * 2 + 1] = v / 2 + dy;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// A thick wall from an outline and any number of holes, both lists of [x, y].
export function pierced(z0, z1, outline, holes = [], material = stones().wall) {
  const s = new THREE.Shape(outline.map(p => new THREE.Vector2(...p))); s.holes = holes.map(h => new THREE.Path(h.map(p => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }); g.translate(0, 0, z0); return solid(lay(g), material);
}
// the outline of the whole passage, a little fat so that no light gets past it
export function section(e = 0.02) { const o = [[-W - e, -0.02], [W + e, -0.02], [W + e, ROOM.spring]]; for (let i = 1; i <= 40; i++) { const a = i / 40 * Math.PI; o.push([(W + e) * Math.cos(a), ROOM.spring + (ROOM.h - ROOM.spring + e) * Math.sin(a)]); } return o; }
export const box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// Bare stone with no joints in it, for slabs and steps.
let bare = null;
export function slate() {
  if (bare) return bare; const n = 256, r = (() => { let s = 11; return () => { s = Math.imul(s, 48271) % 2147483647; return Math.abs(s) / 2147483647; }; })(), G = Array.from({ length: 5 }, () => Float32Array.from({ length: 4096 }, r)), H = new Float32Array(n * n), C = new Uint8Array(n * n * 4), N = new Uint8Array(n * n * 4);
  const v = (g, x, y, c) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), f = (i, j) => g[((Y + j) % c) * 64 + (X + i) % c]; return lerp(lerp(f(0, 0), f(1, 0), u), lerp(f(0, 1), f(1, 1), u), w); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = [4, 9, 20, 41, 64].reduce((s, c, i) => s + v(G[i], x / n * c, y / n * c, c) * [0.30, 0.26, 0.20, 0.14, 0.10][i], 0);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, t = 0.62 + 0.80 * H[k], dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * 7, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * 7, l = 1 / Math.hypot(dx, dy, 1); C.set([118 * t, 121 * t, 120 * t, 255], k * 4); N.set([(-dx * l * 0.5 + 0.5) * 255, (-dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255, 255], k * 4); }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.repeat.set(2.3, 2.3); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return bare = new THREE.MeshStandardMaterial({ map: tex(C, true), normalMap: tex(N), normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.94 });
}

// One rough stone by its edges; turn: lean in the plane of the wall.
let seeds = 300;
export function stone(x0, x1, y0, y1, z0, z1, turn = 0, material) { const o = block(x1 - x0, y1 - y0, z1 - z0, seeds++, material); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.rotation.z = turn; return o; }

// A wheel of cheese, lying flat.
const RIND = [0xb08a4a, 0x9c7a44, 0xc09a58, 0x8a7046];
let rinds = null;
export function wheel(x, y, z, r = 0.14, h = 0.10, kind = 0) { rinds = rinds || RIND.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })); const o = solid(new THREE.CylinderGeometry(r, r * 1.03, h, 24), rinds[kind % 4]); o.position.set(x, y + h / 2, z); return o; }

// ---------------------------------------------------------------- growth
// fn(u, v, L, out) puts one point of a skin. L is 0 when she first sees him and 1 at the end of the talk.
// The model rests in its last shape and is held back into the first one, so that its surface is never stretched.
export function grown(nu, nv, fn, material, { round = false, flip = false } = {}) {
  const q = sheet(nu, nv, (u, v, s, o) => fn(u, v, s.L, o), { round, flip }), g = q.geometry; q.update({ L: 0 });
  const P0 = g.attributes.position.array.slice(), N0 = g.attributes.normal.array.slice(); q.update({ L: 1 });
  const P1 = g.attributes.position.array, N1 = g.attributes.normal.array, dP = P0.map((x, i) => x - P1[i]), dN = N0.map((x, i) => x - N1[i]), moves = dP.some(x => Math.abs(x) > 1e-5);
  if (moves) { g.morphAttributes.position = [new THREE.BufferAttribute(dP, 3)]; g.morphAttributes.normal = [new THREE.BufferAttribute(dN, 3)]; g.morphTargetsRelative = true; }
  const o = solid(g, material); o.frustumCulled = false; o.userData.moves = moves; if (moves) o.morphTargetInfluences[0] = 1; return o;
}

// Growth in one corner of a stone opening: down the left side and along the bottom. It fills the corner like something
// poured into a box: level steps on top, and a flat face in front, set back inside the stone, so that the stone edge
// stays whole all round. Never a mound, and never an opening of its own.
// hole: { x0, x1, y0, y1 }. side and floor: how thick, [first, last]. lap: it spreads over the wall on the left instead,
// and by apron over the sill. steps: how uneven its top is.
export function corner(hole, z0, z1, { side, floor, lap = 0, apron = lap, steps = 1, seed = 1 }, material) {
  const { x0, x1, y0, y1 } = hole, F = 0.03, R = 0.016;
  return grown(110, 40, (u, v, L, o) => {
    const tj = lerp(...side, L), ts = lerp(...floor, L), n1 = noise(u * 4.3 + seed, v * 1.6, seed), n2 = noise(u * 15, v * 6 + seed, 3), ledge = 0.10 * steps * Math.sign(Math.sin(u * 13 + seed)) * smooth(0, 0.25, Math.abs(Math.sin(u * 13 + seed)));
    let ox, oy, ix, iy, nx, ny;                                                 // a point on the stone, one on the growth, and the way out of the stone
    if (u < 0.45) { const k = u / 0.45, f = lerp(0.35, 1, smooth(0, 0.6, k)) * (1 + ledge + 0.25 * n1); ox = x0; oy = lerp(y1 + 0.02, y0, k); ix = x0 + tj * f; iy = lerp(y1 + 0.02, y0 + ts + F, k); nx = 1; ny = 0; }
    else if (u < 0.55) { const a = (u - 0.45) / 0.10, c = Math.PI / 2 * a, f = lerp(1 + ledge + 0.25 * n1, 1, a), g = lerp(1, 1 + ledge + 0.2 * n1, a); ox = x0; oy = y0; ix = x0 + tj * f + F * (1 - Math.cos(c)); iy = y0 + ts * g + F * (1 - Math.sin(c)); nx = Math.cos(c); ny = Math.sin(c); }
    else { const k = (u - 0.55) / 0.45, g = lerp(1, 0.62, smooth(0.25, 0.9, k)) * (1 + ledge + 0.2 * n1); ox = lerp(x0, x1 + 0.02, k); oy = y0; ix = lerp(x0 + tj + F, x1 + 0.02, k); iy = y0 + ts * g; nx = 0; ny = 1; }
    let x = ix + 0.005 * n2 * nx, y = iy + 0.005 * n2 * ny, z, shade = 1;
    if (lap) { const over = smooth(0.80, 1, v); z = lerp(z0, z1, v) + over * 0.05 * (1 - over * 0.5); x -= over * (lap + ix - ox) * nx; y -= over * (apron + iy - oy) * ny; shade = lerp(0.6, 1, smooth(0.35, 0.9, v)); }
    else if (v < 0.55) { z = lerp(z0, z1 - R, v / 0.55); shade = lerp(0.55, 1, smooth(0.1, 0.5, v)); }
    else if (v < 0.65) { const a = (v - 0.55) / 0.10 * Math.PI / 2; z = z1 - R + R * Math.sin(a); x -= R * (1 - Math.cos(a)) * nx; y -= R * (1 - Math.cos(a)) * ny; }
    else { const k = (v - 0.65) / 0.35, m = noise(ix * 7 + seed, iy * 7, 2); z = z1 + 0.008 * m * Math.sin(Math.PI * k); x = lerp(ix - R * nx, ox - 0.012 * nx, k); y = lerp(iy - R * ny, oy - 0.012 * ny, k); shade = lerp(1, 0.6, smooth(0.6, 1, k)); }
    o.p[0] = x; o.p[1] = y; o.p[2] = z; o.edge = 0.85; o.ao = shade;
  }, material, { flip: true });
}

// A hole that is already full: a flat face, set back from the stone.
export function plug({ x0, x1, y0, y1 }, z, material, seed = 1) {
  return grown(26, 24, (u, v, L, o) => { const x = lerp(x0 - 0.01, x1 + 0.01, u), y = lerp(y0 - 0.01, y1 + 0.01, v), n = noise(x * 5 + seed, y * 5, seed), e = Math.min(u, 1 - u, v, 1 - v); o.p[0] = x; o.p[1] = y; o.p[2] = z + 0.022 * n + 0.012 * zigzag(y * 5 + n) - 0.03 * smooth(0.10, 0, e); o.ao = lerp(0.45, 1, smooth(0, 0.16, e)); o.edge = 0.8; }, material);
}

// Growth creeping along a level gap from the left. reach: where its front stands, [first, last].
export function creeper({ x0, y0, y1 }, z0, z1, reach, material, seed = 1) {
  return grown(70, 22, (u, v, L, o) => {
    const y = lerp(y0 - 0.01, y1 + 0.01, v), n = noise(y * 9, seed, 2), end = lerp(...reach, L) + 0.022 * n + 0.012 * zigzag(y * 7 + seed) - 0.03 * smooth(0.55, 1, v), r = 0.04;
    let x, z; if (u < 0.70) { x = lerp(x0, end - r, u / 0.70); z = z1; } else if (u < 0.82) { const a = (u - 0.70) / 0.12 * Math.PI / 2; x = end - r + r * Math.sin(a); z = z1 - r + r * Math.cos(a); } else { x = end - 0.02 * (u - 0.82) / 0.18; z = lerp(z1 - r, z0, (u - 0.82) / 0.18); }
    const m = noise(x * 6, y * 6, seed + 4), e = Math.min(v, 1 - v); o.p[0] = x; o.p[1] = y; o.p[2] = z + (u < 0.76 ? 0.016 * m - 0.02 * smooth(0.12, 0, e) : 0); o.edge = clamp(0.12 + (end - x) / 0.35); o.ao = lerp(0.5, 1, smooth(0, 0.14, e));
  }, material);
}

// Chalk strokes: where somebody marked its front, day by day, with a cross to keep it off. Drawn by hand, in a hurry.
let chalk = null;
export function strokes(list, y, h, z, lean = 0) {
  chalk = chalk || new THREE.MeshStandardMaterial({ color: 0xc9c2b2, roughness: 1, emissive: 0x24211c }); const g = new THREE.Group();
  const line = (x, y0, long, turn, w) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, long, 0.003), chalk); o.position.set(x, y0, z); o.rotation.z = turn; g.add(o); };
  list.forEach((x, i) => line(x, y + lean * x + 0.10 * h * Math.sin(i * 3.3), h * (0.74 + 0.30 * Math.sin(i * 2.1 + 1)), 0.20 * Math.sin(i * 1.9 + 1), 0.008 + 0.003 * Math.sin(i * 1.3)));
  return g;
}

// A rope through a list of points: old hemp, three strands laid round each other.
let hemp = null;
export function rope(points, r = 0.014) {
  if (!hemp) {
    const n = 48, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = (x + y) / n * 3 % 1, t = 0.22 + 0.78 * Math.sin(Math.PI * s) ** 0.7 - 0.14 * ((x * 7 + y * 13) % 5) / 5; d.set([128 * t, 106 * t, 74 * t, 255], (y * n + x) * 4); }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; hemp = new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'), g = new THREE.TubeGeometry(c, points.length * 7, r, 8), uv = g.attributes.uv, long = c.getLength() / (r * 9);
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * long); return solid(g, hemp);
}

// A square crawlway along a path of [y, z], seen from inside.
export function crawlway(path, x0, x1, h, material) {
  const P = [], U = [], I = []; let run = 0;
  path.forEach(([y, z], i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ny = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (i) run += Math.hypot(y - path[i - 1][0], z - path[i - 1][1]);
    const j = 0.02 * Math.sin(i * 2.7), ring = [[x0 + j, -1], [x1 + j, -1], [x1 - j, 1], [x0 - j, 1], [x0 + j, -1]]; let s = 0; ring.forEach(([x, k], q) => { P.push(x, y + ny * k * h / 2, z + nz * k * h / 2); if (q) s += q % 2 ? x1 - x0 : h; U.push(s / 2, run / 2); });
  });
  for (let i = 0; i < path.length - 1; i++) for (let q = 0; q < 4; q++) { const a = i * 5 + q, b = a + 1, c = a + 5, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const flat = g.toNonIndexed(); flat.computeVertexNormals(); return solid(flat, material, false);
}
