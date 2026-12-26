// The Flesh, round 09: what a cellar under such a house is made of. Heavy things only: field stone, a vault, piers, logs that
// touch each other, a boulder nobody could move, an old millstone. Every size in metres, texture laid on by position.
import * as THREE from '../vendor/three.module.js';
import { stones } from '../07b-boy/cellar.js';
import { bag, woods, stoneBox, layStone } from './house.js';
export { stoneBox, layStone, stones };

const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SEG = 40;

// A wall of field stone with openings of any shape. axis 'z': it stands across the passage, seen from +z, its outline in x and y;
// axis 'x': it stands along the passage, outline in z and y. from, to: where it begins and ends along that axis.
// outline: { a0, a1, y0, y1, vault }: with vault the top is a round arch that starts at y1 - vault. holes: lists of [a, y] points
export function stoneWall({ axis = 'z', from, to, outline, holes = [], mat = stones().wall, cast = true }) {
  const { a0, a1, y0, y1, vault = 0 } = outline, s = new THREE.Shape(); s.moveTo(a0, y0); s.lineTo(a1, y0); s.lineTo(a1, y1 - vault); if (vault) for (let i = 1; i < SEG; i++) { const t = i / SEG * Math.PI; s.lineTo((a0 + a1) / 2 + (a1 - a0) / 2 * Math.cos(t), y1 - vault + vault * Math.sin(t)); } s.lineTo(a0, y1 - vault); s.closePath();
  for (const h of holes) { const p = new THREE.Path(); h.forEach(([a, y], i) => i ? p.lineTo(a, y) : p.moveTo(a, y)); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: to - from, bevelEnabled: false, curveSegments: 1 }); if (axis === 'x') { g.rotateY(Math.PI / 2); g.scale(1, 1, -1); const i = g.index; if (i) for (let k = 0; k < i.count; k += 3) { const q = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, q); } else { const p = g.attributes.position; for (let k = 0; k < p.count; k += 3) for (const c of [0, 1, 2]) { const q = p.array[k * 3 + c]; p.array[k * 3 + c] = p.array[k * 3 + 3 + c]; p.array[k * 3 + 3 + c] = q; } } g.translate(from, 0, 0); } else g.translate(0, 0, from);
  return layStone(g, mat, cast);
}
export const rect = (a0, a1, y0, y1) => [[a0, y0], [a1, y0], [a1, y1], [a0, y1]];
// an opening with a round arch
export const arch = (a0, a1, y0, spring, rise, n = 18) => { const o = [[a0, y0], [a1, y0], [a1, spring]]; for (let i = 1; i < n; i++) { const t = i / n * Math.PI; o.push([(a0 + a1) / 2 + (a1 - a0) / 2 * Math.cos(t), spring + rise * Math.sin(t)]); } o.push([a0, spring]); return o; };

// A room of stone, seen from inside: floor, walls, and a vault or a flat ceiling. Every side is its own part, so that a cutaway
// can leave some out: .part.left right back front floor top. open: sides that are not there at all
export function stoneRoom({ x0, x1, z0, z1, y = 0, h = 2.6, vault = 0.8, thick = 0.45, open = '', flags = true, top = true } = {}) {
  const group = new THREE.Group(), part = {}, put = (k, o) => { part[k] = part[k] || new THREE.Group(); part[k].add(o); group.add(part[k]); }, w = stones().wall, side = h - vault + (vault ? 0.02 : 0);
  if (!open.includes('l')) put('left', stoneBox([x0 - thick, y - 0.1, z0 - thick], [x0, y + side, z1 + thick], w)); if (!open.includes('r')) put('right', stoneBox([x1, y - 0.1, z0 - thick], [x1 + thick, y + side, z1 + thick], w));
  if (!open.includes('b')) put('back', stoneBox([x0 - thick, y - 0.1, z0 - thick], [x1 + thick, y + h, z0], w)); if (!open.includes('f')) put('front', stoneBox([x0 - thick, y - 0.1, z1], [x1 + thick, y + h, z1 + thick], w));
  const f = new THREE.PlaneGeometry(x1 - x0 + 0.02, z1 - z0 + 0.02); f.rotateX(-Math.PI / 2); f.translate((x0 + x1) / 2, y, (z0 + z1) / 2); put('floor', layStone(f, flags ? stones().flags : stones().wall, false));
  if (top) { if (vault) { const P = [], N = [], U = [], I = [], n = 30, m = Math.max(1, Math.round((z1 - z0) / 0.5)), cx = (x0 + x1) / 2, r = (x1 - x0) / 2; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = Math.PI * i / n, c = Math.cos(t), s = Math.sin(t), z = z0 + (z1 - z0) * j / m, l = Math.hypot(c / r, s / vault); P.push(cx + r * c, y + h - vault + vault * s, z); N.push(-c / r / l, -s / vault / l, 0); U.push(z / 2, t * (r + vault) / 2 / 2); if (j < m && i < n) { const a = j * (n + 1) + i, b = a + 1, d = a + n + 1; I.push(a, d, b, b, d, d + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const v = new THREE.Mesh(g, w.clone()); v.material.side = THREE.DoubleSide; v.receiveShadow = true; put('top', v); } else { const c = new THREE.PlaneGeometry(x1 - x0, z1 - z0); c.rotateX(Math.PI / 2); c.translate((x0 + x1) / 2, y + h, (z0 + z1) / 2); put('top', layStone(c, w, false)); } }
  const show = (o = {}) => { for (const [k, p] of Object.entries(part)) p.visible = o[k] ?? o.all ?? true; }; return { group, part, show };
}

// A floor or ceiling of squared logs that touch. They lie along x or along z, side by side. y: their upper side.
// skip: which ones are missing. tilt: [{ i, a, b }] lifts the two ends of log i by a and b. shift: [{ i, d, turn }]
export function logRow({ x0, x1, z0, z1, y, along = 'x', thick = 0.26, skip = [], tilt = [], shift = [], seed = 5, round = false } = {}) {
  const b = bag(woods().beam, seed), across = along === 'x' ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(across / thick)), w = across / n, g = new THREE.Group(); g.at = [];
  for (let i = 0; i < n; i++) { const c = (along === 'x' ? z0 : x0) + (i + 0.5) * w; g.at.push(c); if (skip.includes(i)) continue; const t = tilt.find(q => q.i === i) || { a: 0, b: 0 }, s = shift.find(q => q.i === i) || { d: 0, turn: 0 }, h = y - thick / 2, k = s.turn || 0, A = along === 'x' ? [x0, h + t.a, c + s.d - k] : [c + s.d - k, h + t.a, z0], B = along === 'x' ? [x1, h + t.b, c + s.d + k] : [c + s.d + k, h + t.b, z1]; b.beam(A, B, w * 0.985, thick, { face: [0, 1, 0], rough: 0.012 }); }
  g.add(b.mesh()); g.width = w; return g;
}
export const post = (a, b, w = 0.35, d = w, seed = 6) => { const g = bag(woods().beam, seed); g.beam(a, b, w, d, { rough: 0.014 }); return g.mesh(); };

// A boulder: a ball knocked flat in a dozen places, so that it has faces and edges
export function boulder([x, y, z], [rx, ry, rz], seed = 3, faces = 13) {
  const g = new THREE.IcosahedronGeometry(1, 24), p = g.attributes.position, r = rng(seed), cuts = []; for (let i = 0; i < faces; i++) { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); cuts.push([s * Math.cos(a), u, s * Math.sin(a), 0.74 + 0.16 * r()]); }
  for (let i = 0; i < p.count; i++) { let a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1; for (const q of cuts) { const d = a * q[0] + b * q[1] + c * q[2]; if (d > 0.05) k = Math.min(k, q[3] / d); } k = Math.min(k, 1) * (1 + 0.012 * Math.sin(a * 23 + b * 17) * Math.sin(c * 19)); p.setXYZ(i, x + a * k * rx, y + b * k * ry, z + c * k * rz); }
  return layStone(g, granite());
}
let gran = null; export const granite = () => { if (gran) return gran; const n = 256, d = new Uint8Array(n * n * 4), r = rng(77), G = new Float32Array(4096).map(() => r()), f = (a, b) => G[((b % 64 + 64) % 64) * 64 + (a % 64 + 64) % 64], vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (f(X, Y) * (1 - s) + f(X + 1, Y) * s) * (1 - t) + (f(X, Y + 1) * (1 - s) + f(X + 1, Y + 1) * s) * t; }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = 0.62 + 0.26 * vn(x / 32, y / 32) + 0.16 * vn(x / 8, y / 8) + 0.22 * (r() - 0.5), q = r() < 0.07 ? 0.55 : 1; d.set([128 * k * q, 124 * k * q, 117 * k * q, 255], (y * n + x) * 4); } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return gran = new THREE.MeshStandardMaterial({ map: t, roughness: 0.93 }); };
// An old millstone standing on its edge: r across the middle, t thick, a square eye unless it is left out. Faces +z, origin at its middle
export function millstone({ r = 0.6, t = 0.28, eye = 0.09, seed = 4 } = {}) { const s = new THREE.Shape(), q = rng(seed), n = 48; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, k = r * (1 - 0.018 * q() - (i > 7 && i < 11 ? 0.03 : 0)); i ? s.lineTo(k * Math.cos(a), k * Math.sin(a)) : s.moveTo(k, 0); } if (eye) { const p = new THREE.Path(); p.moveTo(-eye, -eye); p.lineTo(eye, -eye); p.lineTo(eye, eye); p.lineTo(-eye, eye); p.closePath(); s.holes.push(p); } const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }); g.translate(0, 0, -t / 2); return layStone(g, granite()); }

// Light for a cellar: a torch that comes with her, the boy's lantern, and what little cold air has of its own
export function cellarLight(scene, { torch = 20, lantern = 9, cold = 0.55, from = [1.2, 2.2, 5.5], to = [0, 0.9, 1.5], at = [0.8, 1.3, 1.2], reach = 4.5 } = {}) {
  const t = new THREE.SpotLight(0xffdcb8, torch, 0, 0.95, 0.9, 2); t.position.set(...from); t.target.position.set(...to); t.castShadow = true; t.shadow.mapSize.set(1024, 1024); t.shadow.camera.near = 0.5; t.shadow.camera.far = 11; t.shadow.bias = -0.0004; t.shadow.normalBias = 0.02; t.shadow.radius = 3; scene.add(t, t.target);
  const l = new THREE.PointLight(0xffa860, lantern, reach, 2); l.position.set(...at); scene.add(l); const c = new THREE.HemisphereLight(0xaebfd4, 0x4a3a30, cold); scene.add(c); return { torch: t, lantern: l, cold: c };
}
