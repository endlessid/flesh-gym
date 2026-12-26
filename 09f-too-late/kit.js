// The Flesh, 09F: the stiff things. A door and its bar, a water skin's strap, grain, fallen stone, cracks. Each one only ever slides, turns or
// is swapped for another; nothing here is simulated.
import { THREE, clamp, lerp, smooth } from '../09-shared/stage.js';
import { stones } from '../09-shared/cellar.js';
import { block } from '../07b-boy/cellar.js';
import { slate } from '../08-boy/build.js';
import { bag, woods } from '../09-shared/house.js';
import { iron, rust } from '../09-shared/props.js';
import { hatchet } from '../09-shared/people.js';
import { random } from '../09-shared/fx.js';
import { P, vaultAt } from './room.js';
import { FILL } from './growth.js';

const { slot: O, beam: B, ledge: G, door: D, w: W } = P;
export const own = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
const std = (c, r = 0.9, m = 0, more = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...more });
const texture = (n, h, put, srgb = true) => { const d = new Uint8Array(n * h * 4); put(d); const t = new THREE.DataTexture(d, n, h); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
let bare = null; const cut = () => { if (!bare) { bare = slate().clone(); bare.color.set(0xd9cdb8); } return bare; };

// ---------------------------------------------------------------- grain
let wheatM = null;
export function wheat() {
  if (wheatM) return wheatM; const n = 256, r = random(31), H = new Float32Array(n * n), K = new Float32Array(n * n).fill(0.34);
  for (let i = 0; i < 5200; i++) { const x = r(0, n), y = r(0, n), a = r(0, 3.14), l = r(3.2, 5.2), w = r(1.5, 2.3), k = r(0.68, 1.12), c = Math.cos(a), s = Math.sin(a); for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) { const u = (p * c + q * s) / l, v = (-p * s + q * c) / w, e = u * u + v * v; if (e > 1) continue; const j = (((y | 0) + q + n) % n) * n + ((x | 0) + p + n) % n; H[j] = 1 - e; K[j] = k * (0.66 + 0.40 * (1 - e)) * (Math.abs(v) < 0.16 ? 0.86 : 1); } }
  const map = texture(n, n, d => { for (let i = 0; i < n * n; i++) d.set([206 * K[i], 163 * K[i], 92 * K[i], 255].map(v => Math.min(255, v)), i * 4); }), nm = texture(n, n, d => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * 1.1, b = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * 1.1, l = 1 / Math.hypot(a, b, 1); d.set([(-a * l * 0.5 + 0.5) * 255, (-b * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255, 255], (y * n + x) * 4); } }, false);
  return wheatM = new THREE.MeshStandardMaterial({ map, normalMap: nm, roughness: 0.95, side: THREE.DoubleSide });
}
const wave = (x, z) => 0.035 * Math.sin(2.1 * x + 0.7) * Math.cos(1.7 * z + 0.3) + 0.016 * Math.sin(5.3 * x - 2.9 * z) + 0.007 * Math.sin(17 * x + 11 * z);
// a sheet of grain over a rectangle; put(u, v) gives a point. Texture laid on by position, a quarter of a metre to a repeat
export function sheet(nu, nv, put, flip = false) { const A = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = put(i / nu, j / nv); A.push(...p); U.push(p[0] / 0.26, (p[2] + p[1] * 1.3) / 0.26); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return own(g, wheat()); }

export function createGrain() {
  const group = new THREE.Group(), z0 = P.cell.z0 + 0.03;
  // the flat heap in his cell: it rises, and that is all it does. Origin at its level
  const heap = new THREE.Group(); heap.add(sheet(40, 34, (u, v) => { const x = lerp(-W + 0.02, W - 0.02, u), z = lerp(z0, -0.012, v), m = 0.16 * Math.exp(-((x - 0.1) ** 2 / 0.7 + (z + 1.9) ** 2 / 0.6)); return [x, m + wave(x, z) * smooth(0, -0.3, z), z]; }, false)); heap.add(sheet(40, 5, (u, v) => { const x = lerp(-W + 0.02, W - 0.02, u); return [x, -0.40 * (1 - v), -0.012]; }, true));
  // what runs out over the shelf, and what lies under it. Origin on the shelf, and on her floor
  const spill = sheet(44, 14, (u, v) => { const x = lerp(O.x0 - 0.03, O.x1 + 0.03, u), k = 0.86 + 0.14 * Math.sin(5 * x + 1) + 0.06 * Math.sin(13 * x), z = lerp(-0.02, 0.37, v), e = smooth(0, 0.07, Math.min(x - O.x0 + 0.03, O.x1 + 0.03 - x)); return [x, 0.002 + 0.235 * k * (1 - v) ** 0.9 * (0.5 + 0.5 * e) + 0.02 * wave(x * 4, z * 4), z]; }); spill.position.y = O.y0;
  const foot = sheet(44, 24, (u, v) => { const a = lerp(0.02, Math.PI - 0.02, u), r = v * (0.92 + 0.10 * Math.sin(3 * a + 1) + 0.05 * Math.sin(7 * a)), x = 0.08 + r * 1.15 * Math.cos(a), z = 0.02 + r * 0.98 * Math.sin(a); return [x, 0.62 * Math.max(0, 1 - r) ** 1.15 + 0.004 + 0.25 * wave(x * 3, z * 3) * smooth(1, 0.7, v), z]; }, true);
  // the bin over his cell: boards that hold the grain up, and three of them that go
  const top = P.h - 0.10, frame = bag(woods().plank, 91), drop = bag(woods().plank, 92), rim = bag(woods().old, 93), n = 10, w = (2 * W) / n; for (let i = 0; i < n; i++) { const x = -W + (i + 0.5) * w, bagOf = i > 3 && i < 7 ? drop : frame; bagOf === drop ? drop.beam([x, 0, 0], [x, 0, 1.9], w * 0.97, 0.06, { face: [0, 1, 0] }) : frame.beam([x, top, P.cell.z0], [x, top, P.wall.back], w * 0.97, 0.06, { face: [0, 1, 0] }); }
  for (let y = 0; y < 5; y++) { const a = top + 0.03 + y * 0.24, b = a + 0.23; rim.box([-W, a, P.cell.z0 - 0.03], [W, b, P.cell.z0 + 0.03]); rim.box([-W - 0.03, a, P.cell.z0], [-W + 0.03, b, P.wall.back]); rim.box([-W, a, P.wall.back - 0.03], [W, b, P.wall.back + 0.03]); }
  const bin = new THREE.Group(), trap = drop.mesh(); trap.position.set(0, top, P.cell.z0 + 0.15); const store = sheet(30, 24, (u, v) => { const x = lerp(-W + 0.04, W - 0.04, u), z = lerp(P.cell.z0 + 0.03, P.wall.back - 0.03, v); return [x, wave(x, z) * 1.4, z]; }); bin.add(frame.mesh(), rim.mesh(), trap, store);
  // the falling mass: streaks on two cards, so that a few thousand points look like a ton
  const streaks = texture(256, 256, d => { const r = random(8), L = new Float32Array(256 * 256); for (let k = 0; k < 900; k++) { const x = r(0, 256) | 0, y0 = r(0, 256) | 0, l = r(20, 110), a = r(0.25, 1), wd = r() < 0.3 ? 2 : 1; for (let q = 0; q < l; q++) for (let e = 0; e < wd; e++) { const i = ((y0 + q) % 256 | 0) * 256 + (x + e) % 256; L[i] = Math.max(L[i], a * Math.sin(Math.PI * q / l) ** 0.6); } } for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x, k = 0.72 + 0.45 * L[i], side = smooth(0, 34, Math.min(x, 255 - x)); d.set([204 * k, 160 * k, 94 * k, 255 * Math.min(1, 0.22 + 0.95 * L[i]) * side].map(v => Math.min(255, v)), i * 4); } });
  const cards = new THREE.Group(), cardM = new THREE.MeshStandardMaterial({ map: streaks, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1 }); for (const [x, z, wd, t] of [[0.15, -1.45, 1.5, 0], [0.45, -1.15, 1.1, 0.3], [-0.35, -1.75, 1.2, -0.3]]) { const c = own(new THREE.PlaneGeometry(wd, 2.6), cardM, false); { const uv = c.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 1.6 + x); } c.position.set(x, 1.45, z); c.rotation.y = t; c.renderOrder = 4; cards.add(c); }
  // a long flat wedge that slides along the passage behind her. Its foot is at z 0
  const flood = sheet(34, 60, (u, v) => { const x = lerp(-W + 0.01, W - 0.01, u), z = lerp(-7.5, 0, v), lip = 0.35 * Math.sin(1.9 * x + 0.6) + 0.14 * Math.sin(5.1 * x); return [x, Math.max(0.003, Math.min(1.42, 0.52 * -(z + 0.25 + lip * smooth(-3, 0, z)))) + wave(x * 1.6, z * 1.6) * smooth(0, -1, z), z]; });
  // the end of it, seen from the yard: a slope that runs out of the arch
  const mouth = sheet(26, 34, (u, v) => { const z = lerp(-1.6, 1.15, v), x = lerp(-1, 1, u) * lerp(W - 0.02, 0.78 - 0.05 * Math.sin(3 * v), smooth(-0.3, 0.05, z)), c = Math.abs(lerp(-1, 1, u)); return [x, Math.max(0.004, 0.92 - 0.42 * (z + 1.0) - 0.16 * c * c - 0.07 * Math.sin(3 * x)) + wave(x * 2, z * 2), z]; }); mouth.position.z = P.out;
  const thread = own(new THREE.CylinderGeometry(0.005, 0.010, 1, 6), new THREE.MeshStandardMaterial({ color: 0xd8ab5c, roughness: 1, emissive: 0x3a2a10 }), false); thread.geometry.translate(0, 0.5, 0); group.add(heap, spill, foot, bin, cards, flood, mouth, thread);
  // weeks later it has sprouted
  const blade = new THREE.ConeGeometry(0.0045, 0.12, 4, 3); blade.translate(0, 0.06, 0); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / 0.12; p.setZ(i, p.getZ(i) * 0.4 + 0.035 * k * k); } blade.computeVertexNormals(); }
  const many = 1500, green = new THREE.InstancedMesh(blade, std(0xffffff, 0.8), many), r = random(5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); green.castShadow = false; green.receiveShadow = true;
  for (let i = 0; i < many; i++) { let x, y, z; if (i % 5 < 3) { const a = r(0.05, 3.09), k = Math.sqrt(r(0.02, 0.95)); x = 0.08 + k * 1.15 * Math.cos(a); z = 0.03 + k * 0.98 * Math.sin(a); y = 0.62 * Math.max(0, 1 - k) ** 1.15; } else { const v = r(0, 0.92); x = r(O.x0, O.x1); z = lerp(-0.02, 0.36, v); y = O.y0 + 0.235 * 0.86 * (1 - v) ** 0.9; } const s = r(0.55, 1.35); e.set(r(-0.25, 0.45), r(-0.9, 0.9), r(-0.3, 0.3)); m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), new THREE.Vector3(s, s, s)); green.setMatrixAt(i, m4); c.setRGB(0.20 + r(0, 0.16), 0.40 + r(0, 0.20), 0.10 + r(0, 0.06)); green.setColorAt(i, c); } group.add(green);
  // level: where the heap stands. out: 0 .. 1, how much has run over the shelf. pour: how thick it falls. store: 1 full .. 0 as low as it gets
  return { group, thread, heap, spill, foot, bin, trap, store, cards, flood, mouth, green, top,
    set({ level = 0, out = 0, pour = 0, sink = 0, open = 0, time = 0, sprout = false }) { thread.visible = false; heap.visible = level > P.cell.floor + 0.02; heap.position.y = level; spill.visible = out > 0.01; spill.scale.y = clamp(out); spill.scale.z = 0.35 + 0.65 * clamp(out); foot.visible = out > 0.25; const f = smooth(0.25, 1.05, out); foot.scale.set(0.35 + 0.65 * f, Math.max(0.02, f), 0.35 + 0.65 * f); store.position.y = top + 1.12 - 0.62 * sink; trap.rotation.x = 1.25 * open; cards.visible = pour > 0.01; cardM.opacity = 0.85 * pour; streaks.offset.y = time * 2.7; green.visible = sprout; } };
}

// ---------------------------------------------------------------- the last scene: stones wedged in the doorway, the door, the bar
export function createDoor() {
  const group = new THREE.Group(), wedge = new THREE.Group(), stone = (y0, y1, z0, z1, turn, seed) => { const o = block(D.x1 - D.x0 - 0.03, y1 - y0, z1 - z0, seed, cut()); o.position.set((D.x0 + D.x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.rotation.z = turn; return o; };
  wedge.add(stone(FILL.sill[0], FILL.sill[1], -0.70, -0.09, 0.008, 71), stone(FILL.head[0], FILL.head[1], -0.70, -0.12, -0.020, 72)); { const o = block(0.62, 0.34, 0.40, 73, cut()); o.position.set(-0.24, 0.30, -0.33); o.rotation.set(0.05, 0.12, 0.13); wedge.add(o); const p = block(0.50, 0.30, 0.42, 74, cut()); p.position.set(0.42, 0.78, -0.34); p.rotation.set(0, -0.10, -0.16); wedge.add(p); }
  const w = D.x1 - D.x0 + 0.10, h = D.y + 0.03, leaf = new THREE.Group(), b = bag(woods().old, 95), n = 6; for (let i = 0; i < n; i++) b.box([i * w / n + 0.003, 0.02, 0], [(i + 1) * w / n - 0.003, h, 0.065], { rough: 0.005 }); for (const y of [0.34, 1.06, 1.78]) b.box([0.05, y - 0.08, -0.045], [w - 0.05, y + 0.08, 0], { rough: 0.004 }); leaf.add(b.mesh());
  for (const y of [0.42, 1.70]) { const s = own(new THREE.BoxGeometry(w * 0.86, 0.07, 0.012), iron()); s.position.set(w * 0.43, y, 0.071); leaf.add(s); for (let i = 0; i < 6; i++) { const q = own(new THREE.SphereGeometry(0.014, 8, 6), iron(), false); q.position.set(0.08 + i * w * 0.15, y, 0.078); leaf.add(q); } const k = own(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 10), iron()); k.position.set(-0.01, y, 0.06); leaf.add(k); }
  { const r = own(new THREE.TorusGeometry(0.055, 0.009, 6, 18), iron()); r.position.set(w - 0.16, 1.24, 0.085); leaf.add(r); }
  leaf.position.set(D.x0 - 0.05, 0, 0.065);
  // damp that comes through along its foot, and runs out on the floor
  const damp = texture(128, 128, d => { const r = random(12), G = Array.from({ length: 80 }, () => r(0, 1)), n1 = (x, k) => { const a = x / k, i = Math.floor(a), f = a - i, u = f * f * (3 - 2 * f); return lerp(G[(i + 40) % 80], G[(i + 41) % 80], u); }; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const t = y / 127, e = 0.52 + 0.26 * n1(x, 17) + 0.16 * n1(x + 400, 6) + 0.05 * n1(x + 90, 2.2), speck = 0.88 + 0.12 * r(0, 1); d.set([255, 255, 255, 255 * speck * (0.35 * smooth(e + 0.12, e - 0.45, t) + 0.65 * smooth(e, e - 0.10, t))], (y * 128 + x) * 4); } }, false); damp.wrapS = damp.wrapT = THREE.ClampToEdgeWrapping;
  const wetM = new THREE.MeshStandardMaterial({ color: 0x1d120c, map: damp, transparent: true, roughness: 0.18, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), wet = own(new THREE.PlaneGeometry(w - 0.02, 1), wetM, false); wet.geometry.translate(0, 0.5, 0); wet.position.set(w / 2, 0.02, 0.068); leaf.add(wet);
  const pool = own(new THREE.PlaneGeometry(1.75, 1), wetM, false); pool.geometry.translate(0, 0.5, 0); pool.geometry.rotateX(-Math.PI / 2); pool.geometry.scale(1, 1, -1); { const i = pool.geometry.index; for (let k = 0; k < i.count; k += 3) { const q = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, q); } pool.geometry.computeVertexNormals(); } pool.position.set((D.x0 + D.x1) / 2, 0.006, 0.05);
  // the bar turns on one bolt and drops into an iron hook
  const L = 1.60, bar = new THREE.Group(), t = bag(woods().beam, 96); t.beam([-0.10, 0, 0], [L, 0, 0], 0.13, 0.10, { face: [0, 0, 1], rough: 0.006 }); bar.add(t.mesh()); bar.position.set(D.x1 + 0.15, 1.02, 0.225); const bolt = own(new THREE.CylinderGeometry(0.03, 0.03, 0.30, 10), iron()); bolt.rotation.x = Math.PI / 2; bolt.position.set(bar.position.x, 1.02, 0.17);
  const hook = new THREE.Group(); for (const [x, y, z, a, c, e] of [[0, -0.085, 0.06, 0.07, 0.02, 0.22], [0, 0.0, 0.165, 0.07, 0.19, 0.018], [0, 0.03, -0.045, 0.09, 0.30, 0.018]]) { const q = own(new THREE.BoxGeometry(a, c, e), iron()); q.position.set(x, y, z); hook.add(q); } hook.position.set(D.x0 - 0.14, 1.02, 0.115);
  group.add(wedge, leaf, bar, bolt, hook, pool);
  // open: 0 shut .. 1 against the wall. bar: 0 upright .. 1 in its hook. wet: 0 .. 1
  return { group, wedge, leaf, bar, wet, pool, set({ open = 1, down = 0, damp: k = 0, push = 0 }) { leaf.rotation.y = -lerp(0, 1.96, open); bar.rotation.z = lerp(Math.PI / 2 - 0.02, Math.PI - 0.004, down); wedge.position.z = push; wet.visible = pool.visible = k > 0.01; wet.scale.y = 0.12 + 0.62 * k; pool.scale.z = 0.05 + 0.62 * smooth(0.25, 1, k); wetM.opacity = 0.80 * smooth(0, 0.3, k); } };
}

// ---------------------------------------------------------------- the strap of the water skin
const leather = () => leather.m ||= std(0xbf9058, 0.8);
function ribbon(points, wide = 0.036, thick = 0.007) { const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'), g = new THREE.TubeGeometry(c, points.length * 10, wide / 2, 8), p = g.attributes.position, n = points.length * 10, v = new THREE.Vector3(), q = new THREE.Vector3(); for (let j = 0; j <= n; j++) { c.getPointAt(j / n, q); for (let i = 0; i <= 8; i++) { const k = j * 9 + i; v.fromBufferAttribute(p, k).sub(q); v.y *= 1; const f = c.getTangentAt(j / n), side = new THREE.Vector3(-f.z, 0, f.x).normalize(), d = v.dot(side); v.addScaledVector(side, -d * (1 - thick / wide)); p.setXYZ(k, q.x + v.x, q.y + v.y, q.z + v.z); } } g.computeVertexNormals(); return own(g, leather()); }
export const RING = [P.rib.x0 + 0.045, 1.44, P.rib.z0 + 0.12];
export function createStrap(end) {
  const group = new THREE.Group(), ring = own(new THREE.TorusGeometry(0.052, 0.010, 7, 20), iron()), pin = own(new THREE.CylinderGeometry(0.016, 0.022, 0.12, 8), iron()); ring.position.set(...RING); ring.rotation.y = 1.0; pin.rotation.z = Math.PI / 2; pin.position.set(P.rib.x0 + 0.01, RING[1] + 0.055, RING[2]); group.add(ring, pin);
  const slack = ribbon([[RING[0], RING[1] - 0.05, RING[2]], [RING[0] + 0.03, 1.10, RING[2] - 0.22], [-0.60, 0.94, 1.18], [-0.50, 1.06, 0.72], [-0.42, O.y0 + 0.018, 0.40], [-0.36, O.y0 + 0.012, 0.05], [-0.28, O.y0 - 0.03, -0.32], [-0.06, 1.08, -0.95], [0.18, 0.90, -1.50]]); group.add(slack);
  const taut = own(new THREE.BoxGeometry(1, 0.046, 0.007), leather()); taut.geometry.translate(0.5, 0, 0); group.add(taut); const A = new THREE.Vector3(...RING).add(new THREE.Vector3(0.01, -0.048, -0.02)), E = new THREE.Vector3(), V = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  // sag: how much she has pressed it down, in metres. pull: how far it is drawn in
  return { group, ring, slack, taut, set({ tight = false, sag = 0, pull = 0, shiver = 0 }) { slack.visible = !tight; taut.visible = tight; if (!tight) return; E.set(end[0], end[1] - sag + shiver, end[2]); V.subVectors(E, A); taut.position.copy(A); taut.scale.x = V.length() + 0.06; taut.quaternion.setFromUnitVectors(X, V.normalize()); const p = clamp(pull); ring.rotation.y = 1.0 + 0.3 * p; ring.position.set(RING[0] + 0.012 * p, RING[1] + 0.004 * p, RING[2] - 0.030 * p); } };
}

// ---------------------------------------------------------------- what comes down from the vault
// stones: { from: [x, z], to: [x, z], at, size, spin }: let go at `at` (seconds), one bounce, then still. A plain function of time
const GRAV = 9.8;
export function createFall(list, seed = 120) {
  const group = new THREE.Group(), all = list.map((s, i) => { const [a, b, c] = s.size, o = block(a, b, c, seed + i, i % 3 ? cut() : stones().dressed); group.add(o); const y0 = vaultAt(s.from[0]) - 0.02, rest = b * 0.46, t1 = Math.sqrt(2 * (y0 - rest) / GRAV); return { ...s, o, y0, rest, t1, b: 0.16 + 0.05 * (i % 3) }; });
  const set = t => { for (const s of all) { const u = t - s.at; s.o.visible = u >= 0; if (u < 0) continue; const k = clamp(u / (s.t1 + 0.42)); let y = s.y0 - GRAV * u * u / 2; if (u > s.t1) { const w = clamp((u - s.t1) / 0.36); y = s.rest + 4 * s.b * w * (1 - w); } s.o.position.set(lerp(s.from[0], s.to[0], smooth(0.2, 1, k)), Math.max(y, s.rest), lerp(s.from[1], s.to[1], smooth(0.2, 1, k))); const e = smooth(0, 1, k); s.o.rotation.set(s.spin[0] * e, s.spin[1] * e, s.spin[2] * e); } };
  return { group, all, set, lands: all.map(s => s.at + s.t1) };
}
// many stones, one mesh for each material
function fuse(group) { const by = new Map(), v = new THREE.Vector3(), n3 = new THREE.Matrix3(), out = new THREE.Group(); group.updateMatrixWorld(true); group.traverse(o => { if (!o.isMesh) return; if (!by.has(o.material)) by.set(o.material, { p: [], n: [], u: [] }); const b = by.get(o.material), g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; n3.getNormalMatrix(o.matrixWorld); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(U.getX(i), U.getY(i)); } }); for (const [m, b] of by) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); out.add(own(g, m)); } return out; }
// a heap of broken stone, x and z of its middle, about `r` across and `h` high
export function rubble(x, z, r, h, seed = 9, many = 16) { const g = new THREE.Group(), q = random(seed); for (let i = 0; i < many; i++) { const a = q(0, 6.283), k = Math.sqrt(q(0, 1)), s = q(0.16, 0.40) * (1.1 - 0.4 * k), o = block(s * q(1, 1.6), s * q(0.7, 1), s * q(0.9, 1.4), seed * 30 + i, i % 2 ? cut() : stones().dressed); o.position.set(x + Math.cos(a) * k * r, Math.max(s * 0.3, h * (1 - k) * q(0.35, 1)), z + Math.sin(a) * k * r * 0.8); o.rotation.set(q(-0.6, 0.6), q(0, 3), q(-0.6, 0.6)); g.add(o); } return fuse(g); }
// where the stones are missing: dark, square-cut gaps in the vault, and a crack that joins them
export function createCracks() {
  const group = new THREE.Group(), black = new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.DoubleSide }), on = (x, z, e = 0.012) => [x, vaultAt(x) - e, z]; const quad = (a, b, c, d, m = black) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); group.add(o); return o; };
  const gap = (x0, x1, z0, z1) => { const n = 4; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); quad(on(a, z0), on(b, z0), on(b, z1), on(a, z1)); } };
  gap(-0.18, 0.20, 0.42, 0.92); gap(0.20, 0.52, 0.55, 1.10); gap(-0.42, -0.10, 0.95, 1.36); gap(-0.05, 0.34, 1.10, 1.52); gap(0.40, 0.66, 0.30, 0.55);
  const path = [[0.62, 0.02], [0.48, 0.30], [0.30, 0.44], [0.10, 1.00], [0.24, 1.45], [0.05, 1.75], [0.12, 2.3], [-0.12, 2.8], [0.10, 3.4], [-0.05, 4.1], [0.14, 4.8], [-0.10, 5.6], [0.08, 6.4], [-0.06, 7.2], [0.12, 8.0], [0.0, 8.8], [0.10, 9.5]]; const far = []; for (let i = 0; i < path.length - 1; i++) { const [a, b] = path[i], [c, d] = path[i + 1], w = 0.012 + 0.016 * Math.abs(Math.sin(i * 2.7)) + (i < 4 ? 0.02 : 0); const o = quad(on(a - w, b), on(a + w, b), on(c + w * 0.8, d), on(c - w * 0.8, d)); if (b > 1.7) far.push([o, b]); }
  return { group, reach(z) { for (const [o, b] of far) o.visible = b < z; } };
}
export { hatchet, rust };
