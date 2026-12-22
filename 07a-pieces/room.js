// The Flesh, 07A: the two rooms, kept plain, and the figures that give the scale.
// Walls are drawn from the inside only, so a view from outside or above looks straight in.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../07-shared/metrics.js';
import { ROOMS } from './layout.js';
import { ramp } from '../07-shared/field.js';

const CFG = { grid: 0.16, leaf: 0.05, rail: 1.2, stain: { reach: 0.65, dark: 0.55 }, px: 256 };
const H2 = Math.PI / 2;

function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function texture(seed, draw) {
  const s = CFG.px, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 1400; i++) { const v = r() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${r() * .06})`; g.fillRect(r() * s, r() * s, 2 + r() * 12, 2 + r() * 12); }
  draw(g, s, r); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const TEX = {
  planks: () => texture(1, (g, s, r) => { for (let i = 0; i < 5; i++) { const x = i * s / 5; g.fillStyle = `rgba(0,0,0,${r() * .22})`; g.fillRect(x, 0, s / 5, s); g.strokeStyle = 'rgba(60,40,20,.12)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(x + r() * s / 5, 0); g.lineTo(x + r() * s / 5, s); g.stroke(); } g.fillStyle = 'rgba(20,12,6,.8)'; g.fillRect(x, 0, 3, s); } }),
  daub: () => texture(3, (g, s, r) => { for (let k = 0; k < 50; k++) { const v = r() < .5 ? 70 : 255; g.fillStyle = `rgba(${v},${v},${v},${r() * .07})`; g.beginPath(); g.arc(r() * s, r() * s, 8 + r() * 30, 0, 7); g.fill(); } }),
  brick: () => texture(4, (g, s, r) => { const w = s / 4, h = s / 8; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * w + (j % 2) * w / 2; g.fillStyle = `rgba(${r() < .5 ? 0 : 90},30,10,${r() * .35})`; g.fillRect(x, j * h, w, h); g.strokeStyle = 'rgba(40,34,30,.55)'; g.lineWidth = 3; g.strokeRect(x, j * h, w, h); } }),
  flags: () => texture(5, (g, s, r) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(0,0,0,${r() * .22})`; g.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); g.strokeStyle = 'rgba(25,22,20,.7)'; g.lineWidth = 4; g.strokeRect(i * s / 2, j * s / 2, s / 2, s / 2); } }),
};
const cache = {}, tex = k => cache[k] ||= TEX[k]();
export const mat = (color, map, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...(map ? { map: tex(map), vertexColors: true } : {}), ...o });
const own = m => { m.castShadow = m.receiveShadow = true; return m; };
const box = (to, m, x0, x1, y0, y1, z0, z1) => { const b = own(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m)); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); to.add(b); return b; };

// One flat face of a room: a corner, two edges, seen from the side its normal points to. Finely divided so that damp can darken it.
function face(to, m, at, u, v) {
  const lu = Math.hypot(...u), lv = Math.hypot(...v), nu = Math.max(1, Math.round(lu / CFG.grid)), nv = Math.max(1, Math.round(lv / CFG.grid)), P = [], N = [], U = [], I = [];
  const n = new THREE.Vector3(...u).cross(new THREE.Vector3(...v)).normalize();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu, b = j / nv; P.push(at[0] + u[0] * a + v[0] * b, at[1] + u[1] * a + v[1] * b, at[2] + u[2] * a + v[2] * b); N.push(n.x, n.y, n.z); U.push(a * lu, b * lv); if (i < nu && j < nv) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(I);
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; to.add(o); return o;
}
export function lantern(to, x, y, z) {
  const iron = mat(0x2b2b2d), glow = new THREE.MeshBasicMaterial({ color: 0xffc27a }), g = new THREE.Group(), put = (geo, m, yy) => { const o = new THREE.Mesh(geo, m); o.position.y = yy; g.add(o); };
  put(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 8), iron, 0.015); put(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), glow, 0.10); put(new THREE.ConeGeometry(0.09, 0.07, 8), iron, 0.205); g.position.set(x, y, z); to.add(g);
}

export function createRoom(kind) {
  const r = ROOMS[kind], H = r.height, group = new THREE.Group(), faces = [], add = (...a) => faces.push(face(group, ...a)), lights = new THREE.Group(); group.add(lights);
  const lamp = (x, y, z, power, reach) => { const l = new THREE.PointLight(0xffa860, power, reach, 2); l.position.set(x, y + 0.12, z + 0.05); lights.add(l); };
  if (kind === 'granary') {
    const w = r.half(0), a = r.z0, b = r.z1, daub = mat(0xb9ad90, 'daub'), wood = mat(0x5e4329), door = mat(0x4b3623), p = M.granary.post, s = M.granary.postSpacing, t = M.wall.thickness;
    add(mat(0x8a6c4a, 'planks'), [-w, 0, b], [2 * w, 0, 0], [0, 0, a - b]); add(mat(0x5a4835, 'planks'), [-w, H, a], [2 * w, 0, 0], [0, 0, b - a]);
    add(daub, [-w, 0, a], [2 * w, 0, 0], [0, H, 0]); add(daub, [w, 0, b], [-2 * w, 0, 0], [0, H, 0]); add(daub, [w, 0, a], [0, 0, b - a], [0, H, 0]); add(daub, [-w, 0, b], [0, 0, a - b], [0, H, 0]);
    for (const [z, d] of [[a, 1], [b, -1]]) { const n = M.door.width / 2, f = M.door.frame, h = M.door.height, q = (c, x0, x1, y0, y1, k) => { const o = box(group, c, x0, x1, y0, y1, Math.min(z, z + d * k), Math.max(z, z + d * k)); if (d < 0) o.name = 'way in'; return o; }; q(door, -n, n, 0, h, CFG.leaf).castShadow = false; q(wood, -n - f, -n, 0, h + f, 0.09); q(wood, n, n + f, 0, h + f, 0.09); q(wood, -n, n, h, h + f, 0.09); }
    for (const z of [-s, 0, s]) { box(group, wood, -w, w, H - p, H, z - p / 2, z + p / 2).castShadow = false; for (const x of [-1, 1]) box(group, wood, Math.min(x * w, x * (w - p / 2)), Math.max(x * w, x * (w - p / 2)), 0, H - p, z - p / 2, z + p / 2); }
    for (const x of [-s / 2, s / 2]) box(group, wood, x - p / 2, x + p / 2, 0, H - p, -p / 2, p / 2);
    for (const x of [-1, 1]) box(group, wood, Math.min(x * w, x * (w - 0.03)), Math.max(x * w, x * (w - 0.03)), CFG.rail, CFG.rail + p / 2, a, b);
    const sun = new THREE.DirectionalLight(0xdfe6f0, 2.7); sun.position.set(-4.5, 10, 5.5); sun.target.position.set(0, 0.8, -0.5); sun.castShadow = true; const c = sun.shadow.camera; c.left = -5.5; c.right = 5.5; c.top = 6; c.bottom = -6; c.near = 1; c.far = 20; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0005; sun.shadow.radius = 4;
    lights.add(sun, sun.target, new THREE.HemisphereLight(0xc9d6e6, 0x6b543c, 1.9)); lantern(group, 1.15, 1.9, a + 0.12); lamp(1.15, 1.9, a + 0.35, 5, 6);
    group.userData = { faces, sun };
  } else {
    const n = r.half(r.z1), w = r.half(r.z0), a = r.z0, k = r.step, b = r.z1, brick = mat(0x93796a, 'brick'), flag = mat(0x7e766b, 'flags'), vault = mat(0x5f544b, 'brick'), wood = mat(0x4b3623);
    for (const [hw, z0, z1] of [[n, k, b], [w, a, k]]) { add(flag, [-hw, 0, z1], [2 * hw, 0, 0], [0, 0, z0 - z1]); add(vault, [-hw, H, z0], [2 * hw, 0, 0], [0, 0, z1 - z0]); add(brick, [hw, 0, z0], [0, 0, z1 - z0], [0, H, 0]); add(brick, [-hw, 0, z1], [0, 0, z0 - z1], [0, H, 0]); }
    add(brick, [-w, 0, a], [2 * w, 0, 0], [0, H, 0]); add(brick, [n, 0, b], [-2 * n, 0, 0], [0, H, 0]); add(brick, [-n, 0, k], [n - w, 0, 0], [0, H, 0]); add(brick, [w, 0, k], [n - w, 0, 0], [0, H, 0]);
    box(group, wood, -M.door.width / 2, M.door.width / 2, 0, M.door.height, b - CFG.leaf, b).name = 'way in';
    const sky = new THREE.HemisphereLight(0xb9c6d8, 0x6b5647, 1.35); lights.add(sky); lantern(group, -n + 0.16, 0, 1.0); lamp(-n + 0.4, 0.4, 1.0, 2.6, 4.5); lantern(group, -w + 0.3, 0, k - 0.45); lamp(-w + 0.55, 0.5, k - 0.6, 3.2, 5);
    group.userData = { faces, sky, skyAt: sky.intensity };
  }
  return group;
}
// The damp dark round the body on floor, walls and ceiling: it ties the growth to the room.
export function stain(room, field) {
  const S = CFG.stain;
  for (const m of room.userData.faces) { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, c = m.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const k = 1 - S.dark * ramp(S.reach, 0, field(p.getX(i) + n.getX(i) * 0.03, p.getY(i) + n.getY(i) * 0.03, p.getZ(i) + n.getZ(i) * 0.03)); c.setXYZ(i, k, k * 0.985, k * 0.97); } c.needsUpdate = true; }
}

// A plain figure. Every length is a share of its height. sunk: leaves out the legs.
export function person(spec, colour) {
  const H = spec.height, g = new THREE.Group(), m = mat(colour), dark = mat(new THREE.Color(colour).multiplyScalar(0.55)), put = (geo, mm, x, y, z, sx = 1, sz = 1, rz = 0, rx = 0) => { const o = own(new THREE.Mesh(geo, mm)); o.position.set(x * H, y * H, z * H); o.scale.set(sx, 1, sz); o.rotation.set(rx, 0, rz); g.add(o); };
  for (const s of [-1, 1]) { put(new THREE.CapsuleGeometry(0.045 * H, 0.40 * H, 4, 10), dark, s * 0.06, 0.245, 0); put(new THREE.CapsuleGeometry(0.030 * H, 0.30 * H, 4, 8), m, s * 0.150, 0.63, 0.01, 1, 1, s * 0.12, -0.08); }
  put(new THREE.CapsuleGeometry(0.088 * H, 0.20 * H, 6, 14), m, 0, 0.655, 0, 1.2, 0.8); put(new THREE.CapsuleGeometry(0.033 * H, 0.03 * H, 4, 8), m, 0, 0.84, 0); put(new THREE.SphereGeometry(0.068 * H, 18, 14), m, 0, 0.932, 0.008, 0.9, 1.02);
  return g;
}
// What the wet skin mirrors: a dim room with one warm opening and one cold one.
export function surroundings(renderer) {
  const s = new THREE.Scene(), put = (geo, c, i, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); return m; };
  put(new THREE.BoxGeometry(8, 6, 8), 0x2a1c15, 0.55, 0, 0, 0); put(new THREE.SphereGeometry(0.42, 20, 14), 0xffb877, 7, -1.2, 1.6, 3.6); put(new THREE.SphereGeometry(1, 24, 16), 0xa9c4e6, 1.6, 1.3, 0.2, 3.9).scale.set(0.7, 1.2, 0.1); put(new THREE.SphereGeometry(0.2, 16, 12), 0xff9a4a, 4, 1.8, -1.6, -0.6); put(new THREE.BoxGeometry(7.9, 0.1, 7.9), 0x140c0a, 1, 0, 2.95, 0);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.035).texture; g.dispose(); return t;
}
