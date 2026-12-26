// The Flesh, round 09: the granary. A log house with a plank floor, grain bins, a loft and a cellar of field stone under
// its back half. Plain building only; the growth is a page's own business.
//
// x runs across (-3.5 .. 3.5), z along the house (-4.5 back .. 4.5 front, where the door is), y up from the granary floor.
//   const h = createHouse({ holes: [{ x0, x1, z0, z1 }], bins: 'both' });  scene.add(h.group);
//   h.show({ roof: false, front: false, right: false })   for looking in from outside
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from './metrics.js';
import { timber } from '../07b-boy/shapes.js';
import { stones } from '../07b-boy/cellar.js';

export const HOUSE = { x0: -M.house.width / 2, x1: M.house.width / 2, z0: -M.house.depth / 2, z1: M.house.depth / 2, h: M.house.height, cellar: M.house.cellarFloor };
const H = M.house, { x0, x1, z0, z1 } = HOUSE, V = new THREE.Vector3();
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
for (const m of [stones().wall, stones().flags, stones().dressed]) for (const t of [m.map, m.normalMap]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }

// the same wood as before, with half the contrast in its grain: at a flat angle the full grain turns into rays
function calm(map, k) { const { data, width, height } = map.image, out = new Uint8ClampedArray(data.length), mean = [0, 0, 0]; for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) mean[c] += data[i + c] / (data.length / 4); for (let i = 0; i < data.length; i += 4) { for (let c = 0; c < 3; c++) out[i + c] = mean[c] + (data[i + c] - mean[c]) * k; out[i + 3] = 255; } const t = new THREE.DataTexture(out, width, height); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
let W = null;
// weathered wood in three tones, one straw, one lime wash
export const woods = () => { if (W) return W; const base = timber().clone(); base.map = calm(base.map, 0.52); base.normalScale = new THREE.Vector2(0.6, 0.6); const tone = (c, r = 0.92) => { const m = base.clone(); m.color.set(c); m.roughness = r; m.vertexColors = true; return m; };
  const grey = (r, g, b) => new THREE.Color().setRGB(r, g, b);
  return W = { log: tone(grey(1.15, 1.12, 1.06)), plank: tone(grey(1.55, 1.46, 1.32)), beam: tone(grey(1.05, 0.98, 0.88)), old: tone(grey(1.25, 1.20, 1.10)), straw: new THREE.MeshStandardMaterial({ color: 0xa98f58, roughness: 1, vertexColors: true }), iron: new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.6, metalness: 0.6 }) }; };

// ---------------------------------------------------------------- many boxes, one mesh
// A bag collects pieces of one material and makes a single mesh of them.
export function bag(material, seed = 1) {
  const P = [], N = [], U = [], C = [], I = [], r = rng(seed), m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), n3 = new THREE.Matrix3();
  const add = (g, m, shade) => { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; n3.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(m); P.push(V.x, V.y, V.z); V.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(V.x, V.y, V.z); U.push(u.getX(i), u.getY(i)); C.push(shade, shade, shade * 0.985); } for (let i = 0; i < g.index.count; i++) I.push(o + g.index.getX(i)); };
  const api = {
    // a timber from a to b, w wide and d deep; `face` is the way its deep side looks; rough: how crooked it is
    beam(a, b, w, d, { face = [0, 0, 1], rough = 0.006, shade } = {}) { A.set(...a); B.set(...b); Y.subVectors(B, A); const l = Y.length(); Y.normalize(); Z.set(...face); X.crossVectors(Y, Z); if (X.lengthSq() < 1e-6) { Z.set(1, 0, 0); X.crossVectors(Y, Z); } X.normalize(); Z.crossVectors(X, Y);
      const g = new THREE.BoxGeometry(w, l, d, 1, Math.max(1, Math.round(l / 1.2)), 1), p = g.attributes.position, uv = g.attributes.uv, key = new Map(), k = i => { const q = `${p.getX(i) > 0}${p.getZ(i) > 0}${p.getY(i).toFixed(2)}`; if (!key.has(q)) key.set(q, [(r() - 0.5) * 2 * rough, (r() - 0.5) * 2 * rough]); return key.get(q); }, off = r() * 5, scale = Math.max(w, d) * 2.2;
      for (let i = 0; i < p.count; i++) { const e = k(i); p.setX(i, p.getX(i) + e[0]); p.setZ(i, p.getZ(i) + e[1]); uv.setXY(i, uv.getX(i) * scale + off, uv.getY(i) * l * 0.8 + off); } g.computeVertexNormals();
      m4.makeBasis(X, Y, Z).setPosition(V.addVectors(A, B).multiplyScalar(0.5)); add(g, m4, shade ?? 0.78 + 0.34 * r()); return api; },
    box(a, b, o = {}) { return api.beam([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], [(a[0] + b[0]) / 2, b[1], (a[2] + b[2]) / 2], b[0] - a[0], b[2] - a[2], o); },
    any(g, m, shade = 1) { add(g.index ? g : g.toNonIndexed(), m, shade); return api; },
    mesh(cast = true) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const o = new THREE.Mesh(g, material); o.castShadow = cast; o.receiveShadow = true; return o; },
    get empty() { return !P.length; },
  };
  return api;
}
// stone, with its texture laid on by position
export function stoneBox(a, b, mat = stones().wall, cast = true) { const g = new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return layStone(g, mat, cast); }
export function layStone(g, mat = stones().wall, cast = true) { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i), [u, v] = b > a && b > c ? [x, z] : a > c ? [z, y] : [x, y]; uv[i * 2] = u / 2; uv[i * 2 + 1] = v / 2; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const o = new THREE.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = true; return o; }

// ---------------------------------------------------------------- the pieces of the house
// A wall of squared logs along x or z, with openings [{ a, b, y0, y1 }] along its length.
function logWall(axis, at, from, to, openings = [], { top = H.height, lean = 0, seed = 3 } = {}) {
  const b = bag(woods().log, seed), t = H.log, rows = Math.round(top / t), over = 0.32, put = (p, q, y, k) => { const x = at + lean * (y / top); axis === 'x' ? b.beam([p, y, x], [q, y, x], t * 0.97, t * 0.94, { face: [0, 0, 1], rough: 0.012 }) : b.beam([x, y, p], [x, y, q], t * 0.97, t * 0.94, { face: [1, 0, 0], rough: 0.012 }); };
  for (let i = -1; i < rows; i++) { const y = (i + 0.5) * t + (axis === 'z' ? t / 2 : 0) - 0.02, e = i % 2 ? over : over - 0.06; if (y > top + t) continue; let runs = [[from - e, to + e]]; for (const o of openings) if (y > o.y0 - t * 0.3 && y < o.y1 + t * 0.1) runs = runs.flatMap(([p, q]) => o.b <= p || o.a >= q ? [[p, q]] : [[p, o.a], [o.b, q]].filter(([m, n]) => n - m > 0.05)); for (const [p, q] of runs) put(p, q, y, i); }
  return b.mesh();
}
// The floor: planks along x on joists along z... holes: rectangles left open. Planks are cut back raggedly round a hole when it is `broken`.
export function floor({ holes = [], from = z0, to = z1, seed = 11, joists = true, y = 0 } = {}) {
  const g = new THREE.Group(), b = bag(woods().plank, seed), j = bag(woods().beam, seed + 1), r = rng(seed * 7), w = H.plank, n = Math.ceil((x1 - x0 + 0.02) / w);
  // planks run along the house (z), side by side in x
  for (let i = 0; i < n; i++) { const a = x0 + i * w, c = Math.min(x1, a + w) - 0.008, mid = (a + c) / 2; let cuts = [from, from + (0.3 + 0.4 * r()) * (to - from), to], runs = [[cuts[0], cuts[1] - 0.004], [cuts[1] + 0.004, cuts[2]]];
    for (const o of holes) { if (mid < o.x0 || mid > o.x1) continue; const k = o.broken ? 0.16 : 0, h0 = o.z0 - k * r() * 1.4, h1 = o.z1 + k * r() * 1.4; runs = runs.flatMap(([p, q]) => h1 <= p || h0 >= q ? [[p, q]] : [[p, h0], [h1, q]].filter(([m, s]) => s - m > 0.04)); }
    for (const [p, q] of runs) b.beam([mid, y - H.plankThick / 2, p], [mid, y - H.plankThick / 2, q], c - a, H.plankThick, { face: [0, 1, 0], rough: 0.004 }); }
  if (joists) for (let z = from + 0.1; z <= to - 0.05; z += H.joistEvery) { let runs = [[x0 - 0.2, x1 + 0.2]]; for (const o of holes) if (o.joists !== false && z > o.z0 - 0.05 && z < o.z1 + 0.05) runs = runs.flatMap(([p, q]) => o.x1 <= p || o.x0 >= q ? [[p, q]] : [[p, o.x0 - 0.12 * r()], [o.x1 + 0.12 * r(), q]]); for (const [p, q] of runs) j.beam([p, y - H.plankThick - H.joistDeep / 2, z], [q, y - H.plankThick - H.joistDeep / 2, z], H.joist, H.joistDeep, { face: [0, 1, 0], rough: 0.010 }); }
  g.add(b.mesh()); if (!j.empty) g.add(j.mesh()); return g;
}
// One grain bin: grooved posts with boards let in between them, open on top. list of sides to leave out: 'l' 'r' 'f' 'b'
export function bin({ x, z, w = 1.5, d = 1.7, h = 1.15, skip = '', seed = 5, missing = 0 }) {
  const b = bag(woods().old, seed), p = 0.13, a = [x - w / 2, x + w / 2], c = [z - d / 2, z + d / 2], bh = 0.23, n = Math.round(h / bh), r = rng(seed * 13);
  for (const X of a) for (const Z of c) b.box([X - p / 2, 0, Z - p / 2], [X + p / 2, h + 0.10, Z + p / 2], { rough: 0.008 });
  for (let i = 0; i < n; i++) { const y0 = 0.01 + i * bh, y1 = y0 + bh - 0.012; if (!skip.includes('l') && !(missing && r() < missing)) b.box([a[0] - 0.02, y0, c[0] + p / 2], [a[0] + 0.02, y1, c[1] - p / 2]); if (!skip.includes('r') && !(missing && r() < missing)) b.box([a[1] - 0.02, y0, c[0] + p / 2], [a[1] + 0.02, y1, c[1] - p / 2]); if (!skip.includes('b')) b.box([a[0] + p / 2, y0, c[0] - 0.02], [a[1] - p / 2, y1, c[0] + 0.02]); if (!skip.includes('f') && !(missing && r() < missing)) b.box([a[0] + p / 2, y0, c[1] - 0.02], [a[1] - p / 2, y1, c[1] + 0.02]); }
  return b.mesh();
}
// a heap of grain, w by d, h high in the middle
export function grain(x, z, w, d, h, y = 0, seed = 4) { const g = new THREE.PlaneGeometry(w, d, 24, 24), p = g.attributes.position, c = new Float32Array(p.count * 3).fill(1), r = rng(seed); g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getZ(i) / d * 2; p.setY(i, h * (0.55 + 0.45 * Math.cos(u * 1.4) * Math.cos(v * 1.5)) + 0.02 * r()); const k = 0.85 + 0.3 * r(); c.set([k, k, k], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, woods().straw); o.position.set(x, y, z); o.receiveShadow = true; return o; }
export function sack(x, y, z, { fat = 0.24, tall = 0.62, lie = 0, turn = 0 } = {}) { const g = new THREE.CylinderGeometry(fat * 0.55, fat, tall, 14, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / tall + 0.5, k = 1 + 0.28 * Math.sin(t * 3.0) - 0.45 * Math.max(0, t - 0.82) * 3; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); const o = new THREE.Mesh(g, sack.m ||= new THREE.MeshStandardMaterial({ color: 0x9d8a68, roughness: 1 })); o.castShadow = o.receiveShadow = true; o.position.set(x, y + (lie ? fat * 0.9 : tall / 2), z); o.rotation.set(lie ? Math.PI / 2 : 0, turn, 0, 'YXZ'); return o; }
// A log with steps cut into it, as they were made: leans from a (foot) to b (top)
export function notchedLog(a, b, { thick = 0.24, step = 0.27, seed = 8 } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), n = Math.floor(l / step), s = new THREE.Shape(), d = thick / 2; s.moveTo(-d, 0); s.lineTo(-d, l); s.lineTo(d * 0.7, l); for (let i = n; i > 0; i--) { const y = i * step; s.lineTo(d, y - 0.02); s.lineTo(d, y - step * 0.42); s.lineTo(d * 0.15, y - step * 0.5); s.lineTo(d * 0.15, y - step + 0.004); } s.lineTo(d, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick * 0.95, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }); g.translate(0, 0, -thick * 0.475); const p = g.attributes.position, uv = g.attributes.uv, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { uv.setXY(i, p.getX(i) * 1.6 + p.getZ(i) * 1.3 + seed, p.getY(i) * 0.8); c.set([0.95, 0.95, 0.93], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  const o = new THREE.Mesh(g, woods().beam); o.castShadow = o.receiveShadow = true; o.position.copy(A); const dir = B.clone().sub(A).normalize(), out = new THREE.Vector3(dir.x, 0, dir.z); if (out.lengthSq() < 1e-6) out.set(0, 0, 1); out.normalize().multiplyScalar(-1); const Xx = out.clone().addScaledVector(dir, -out.dot(dir)).normalize(), Zz = new THREE.Vector3().crossVectors(Xx, dir); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xx, dir, Zz)); return o;
}

// ---------------------------------------------------------------- the whole house
// bins: 'both' | 'left' | 'right' | 'none', or a list for bin(). holes: see floor(). loft: true for a floor over the front third.
// cellar: true, false, or how far forward it reaches (z)
export function createHouse({ holes = [], bins = 'both', loft = true, cellar = true, posts = true, lean = {}, planks = true } = {}) {
  const group = new THREE.Group(), part = {}, put = (name, ...o) => { if (!part[name]) { part[name] = new THREE.Group(); group.add(part[name]); } part[name].add(...o); }, t = H.log, D = H.door;
  put('back', logWall('x', z0 - t / 2, x0, x1, [], { lean: -(lean.back || 0), seed: 21 })); put('left', logWall('z', x0 - t / 2, z0, z1, [], { lean: -(lean.left || 0), seed: 22 })); put('right', logWall('z', x1 + t / 2, z0, z1, [], { lean: lean.right || 0, seed: 23 }));
  put('front', logWall('x', z1 + t / 2, x0, x1, [{ a: D.x - D.width / 2, b: D.x + D.width / 2, y0: 0, y1: D.height }], { seed: 24 }));
  { const f = bag(woods().beam, 31), a = D.x - D.width / 2, b = D.x + D.width / 2, z = z1 + t / 2; f.box([a - 0.14, -0.1, z - 0.19], [a, D.height + 0.12, z + 0.19]); f.box([b, -0.1, z - 0.19], [b + 0.14, D.height + 0.12, z + 0.19]); f.beam([a - 0.2, D.height + 0.12, z], [b + 0.2, D.height + 0.12, z], 0.2, 0.38, { face: [0, 0, 1] }); f.beam([a - 0.1, -0.02, z], [b + 0.1, -0.02, z], 0.12, 0.4, { face: [0, 0, 1] }); put('front', f.mesh());
    const leaf = new THREE.Group(), l = bag(woods().old, 33); for (let i = 0; i < 5; i++) l.box([i * D.width / 5 + 0.004, 0.03, -0.025], [(i + 1) * D.width / 5 - 0.004, D.height - 0.02, 0.025]); for (const y of [0.4, 1.75]) l.beam([0.04, y, 0.045], [D.width - 0.04, y, 0.045], 0.15, 0.04, { face: [0, 0, 1] }); leaf.add(l.mesh()); leaf.position.set(a, 0, z1 + t); leaf.rotation.y = -2.0; put('front', leaf); }
  if (planks) put('floor', floor({ holes }));
  // tie beams, posts, loft, ladder
  const f = bag(woods().beam, 41); for (const z of [-3, 0, 3]) f.beam([x0 - 0.2, H.height + 0.02, z], [x1 + 0.2, H.height + 0.02, z], 0.24, 0.26, { face: [0, 1, 0], rough: 0.012 }); put('ties', f.mesh());
  if (posts) { const p = bag(woods().beam, 42); for (const z of [-3, 0, 3]) p.box([-H.post / 2, 0, z - H.post / 2], [H.post / 2, H.height - 0.08, z + H.post / 2], { rough: 0.012 }); put('posts', p.mesh()); }
  if (loft) { const l = bag(woods().plank, 43); for (let x = x0; x < x1 - 0.95; x += 0.34) l.beam([x + 0.17, H.height + 0.18, 2.86], [x + 0.17, H.height + 0.18, z1], 0.325, 0.05, { face: [0, 1, 0] }); put('loft', l.mesh()); put('loft', notchedLog([3.05, 0, 2.55], [3.05, H.height + 0.75, 3.95])); }
  const list = Array.isArray(bins) ? bins : [...(bins === 'both' || bins === 'left' ? [[-1, 2.55], [-1, 0.75]] : []), ...(bins === 'both' || bins === 'right' ? [[1, -0.35], [1, -2.15]] : [])].map(([s, z], i) => ({ x: s * 2.66, z, seed: 50 + i })); for (const b of list) { put('bins', bin(b)); if (b.fill !== 0) put('bins', grain(b.x, b.z, (b.w || 1.5) - 0.12, (b.d || 1.7) - 0.12, b.fill ?? 0.45, 0.05, 60 + b.z)); }
  // rafters and thatch
  { const r = bag(woods().beam, 44), top = H.height + H.roof, eave = H.height - 0.25; for (let z = z0; z <= z1 + 0.01; z += 1.5) for (const s of [-1, 1]) r.beam([s * (x1 + 0.75), eave, z], [0, top, z], 0.14, 0.16, { face: [0, 0, 1], rough: 0.01 }); put('roof', r.mesh()); const g = new THREE.BufferGeometry(), a = x1 + 1.02, e = eave + 0.02, p = []; for (const s of [-1, 1]) { const q = [[s * a, e, z0 - 0.7], [s * a, e, z1 + 0.9], [0, top + 0.34, z1 + 0.9], [0, top + 0.34, z0 - 0.7]]; p.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.length).fill(0.8), 3)); g.computeVertexNormals(); const m = woods().straw.clone(); m.side = THREE.DoubleSide; const o = new THREE.Mesh(g, m); o.castShadow = true; put('roof', o);
    for (const [z, k] of [[z0 - t / 2, 'gable back'], [z1 + t / 2, 'front']]) { const b = bag(woods().old, 45); for (let x = x0; x < x1; x += 0.3) { const h = (1 - Math.abs(x + 0.15) / (x1 + 0.6)) * H.roof - 0.1; if (h > 0.1) b.box([x + 0.005, H.height + 0.1, z - 0.02], [x + 0.295, H.height + 0.1 + h, z + 0.02]); } put(k === 'front' ? 'front' : 'roof', b.mesh()); } }
  if (cellar) { const c = HOUSE.cellar, w = H.cellarWall, back = z0 - 0.1, front = typeof cellar === 'number' ? cellar : 0.6; put('cellarBack', stoneBox([x0 - w, c, back - w], [x1 + w, -0.36, back])); put('cellarLeft', stoneBox([x0 - w, c, back], [x0, -0.36, front])); put('cellarRight', stoneBox([x1, c, back], [x1 + w, -0.36, front])); put('cellarFront', stoneBox([x0 - w, c, front], [x1 + w, -0.36, front + w])); const g = new THREE.PlaneGeometry(x1 - x0, front - back); g.rotateX(-Math.PI / 2); g.translate(0, c, (front + back) / 2); put('cellarFloor', layStone(g, stones().flags, false)); }
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x0, 0], [x1, 0]]) put('corners', stoneBox([x - 0.42, -0.62, z - 0.42], [x + 0.42, -0.17, z + 0.42], stones().dressed));
  const show = (o = {}) => { for (const [k, p] of Object.entries(part)) p.visible = o[k] ?? o.all ?? true; };
  return { group, part, show };
}
// daylight for the inside: a grey sky through the door, gaps between the boards, and what bounces about
export function dayInside(scene, { sky = 1.0, door = 1.0, warm = 0.0 } = {}) {
  const g = new THREE.Group(), hemi = new THREE.HemisphereLight(0xc9d4e2, 0x5c4a38, 1.25 * sky); g.add(hemi); const D = H.door, d = new THREE.SpotLight(0xdfe8f5, 260 * door, 0, 0.62, 0.7, 2); d.position.set(D.x + 0.9, 3.4, z1 + 5.2); d.target.position.set(D.x + 0.5, 0.1, 0.4); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.camera.near = 1; d.shadow.camera.far = 16; d.shadow.bias = -0.0005; d.shadow.normalBias = 0.03; d.shadow.radius = 4; g.add(d, d.target);
  const top = new THREE.DirectionalLight(0xe6edf7, 1.1 * sky); top.position.set(3, 9, 4); top.target.position.set(0, 0, -1); g.add(top, top.target); if (warm) { const w = new THREE.PointLight(0xffa860, 9 * warm, 7, 2); w.position.set(1.6, 1.9, 0.6); g.add(w); }
  scene.add(g); return { group: g, hemi, door: d, top };
}
