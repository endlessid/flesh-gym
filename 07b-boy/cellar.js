// The Flesh, 07B: a cheese cellar. A low stone vault, cross walls with arches, steps, timber, racks of cheese.
// Everything here is ordinary building; the growth only ever works through it.
import { METRICS as M } from '../07-shared/metrics.js';
import { beam, timber, clamp, lerp, smooth, THREE } from './shapes.js';

export const ROOM = { w: M.corridor.faceWall, h: M.ceiling.cellar, l: M.passageEnd.length, spring: M.passageEnd.spring };
const TEX = 512, SPAN = 2, W = ROOM.w / 2;
export const vaultAt = x => ROOM.spring + (ROOM.h - ROOM.spring) * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Stonework: colour and bumps from one drawing. cols and rows: blocks to every two metres.
function masonry({ cols, rows, gap, base, vary, mortar, seed, depth }) {
  const n = TEX, r = rng(seed), H = new Float32Array(n * n), C = new Uint8ClampedArray(n * n * 4), cw = n / cols, ch = n / rows, cell = [];
  for (let i = 0; i < cols * rows; i++) cell.push({ k: r(), t: r(), h: r(), dx: (r() - 0.5) * 6, dy: (r() - 0.5) * 3 });
  const g = 128, G = new Float32Array(g * g).map(() => r()), f = (a, b) => G[((b % g + g) % g) * g + (a % g + g) % g];
  const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(f(X, Y), f(X + 1, Y), su), lerp(f(X, Y + 1), f(X + 1, Y + 1), su), sv); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const j = Math.floor(y / ch), off = (j % 2) * cw / 2, xx = (x + off) % n, i = Math.floor(xx / cw), c = cell[j * cols + i], wob = 3 * (vn(x / 7, y / 7) - 0.5) + 6 * (vn(x / 26, y / 26) - 0.5);
    const u = xx - i * cw + c.dx, v = y - j * ch + c.dy, d = Math.min(u, cw - u, v, ch - v) + wob - gap, face = smooth(-1.5, 5, d), grain = vn(x / 1.6, y / 1.6) * 0.5 + vn(x / 5, y / 5) * 0.3 + vn(x / 16, y / 16) * 0.2, k = y * n + x;
    H[k] = face * (depth + 0.10 * c.h) + 0.18 * grain; const stain = 0.74 + 0.46 * vn(x / 50, y / 50), t = 0.80 + 0.42 * c.k * vary + 0.35 * (grain - 0.5);
    for (let q = 0; q < 3; q++) C[k * 4 + q] = lerp(mortar[q] * (0.75 + 0.5 * grain), base[q] * t * (1 + (q === 0 ? 0.07 : -0.03) * (c.t - 0.5) * 2 * vary), face) * stain; C[k * 4 + 3] = 255;
  }
  const N = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * 2.4, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * 2.4, l = 1 / Math.hypot(dx, dy, 1); N[k * 4] = (-dx * l * 0.5 + 0.5) * 255; N[k * 4 + 1] = (-dy * l * 0.5 + 0.5) * 255; N[k * 4 + 2] = (l * 0.5 + 0.5) * 255; N[k * 4 + 3] = 255; }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return new THREE.MeshStandardMaterial({ map: tex(C, true), normalMap: tex(N), roughness: 0.95 });
}
let mats = null;
export const stones = () => mats = mats || {
  wall: masonry({ cols: 4, rows: 8, gap: 4, base: [126, 118, 104], vary: 0.8, mortar: [92, 84, 74], seed: 3, depth: 0.62 }),
  dressed: masonry({ cols: 3, rows: 5, gap: 3, base: [150, 141, 124], vary: 0.5, mortar: [96, 88, 78], seed: 12, depth: 0.7 }),
  flags: masonry({ cols: 4, rows: 4, gap: 4.5, base: [104, 98, 90], vary: 0.6, mortar: [46, 41, 36], seed: 8, depth: 0.6 }),
  block: new THREE.MeshStandardMaterial({ color: 0x8d8474, roughness: 0.95 }),
};
const own = (g, mat, cast = true) => { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = cast; return m; };
// texture by position, whatever the shape: each face takes the two axes it lies along
function lay(g, dx = 0, dy = 0) {
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); const [u, v] = b > a && b > c ? [x, z] : a > c ? [z, y] : [x, y]; uv[i * 2] = u / SPAN + dx; uv[i * 2 + 1] = v / SPAN + dy; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
// One dressed stone, its corners knocked about. Origin in its middle.
export function block(w, h, d, seed = 1, mat = stones().dressed) {
  const g = new THREE.BoxGeometry(w, h, d, 3, 2, 3), p = g.attributes.position, r = new Map(), q = rng(seed * 71), k3 = i => `${p.getX(i).toFixed(3)} ${p.getY(i).toFixed(3)} ${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) { const k = k3(i); if (!r.has(k)) { const edge = (Math.abs(p.getX(i)) > w / 2 - 1e-3) + (Math.abs(p.getY(i)) > h / 2 - 1e-3) + (Math.abs(p.getZ(i)) > d / 2 - 1e-3), e = edge > 1 ? 0.022 : 0.008; r.set(k, [1, 1, 1].map(() => (q() - 0.5) * e)); } const o = r.get(k), t = 1 - 0.03 * (r.get(k)[0] * 40); p.setXYZ(i, p.getX(i) * t + o[0], p.getY(i) + o[1], p.getZ(i) * t + o[2]); }
  return own(lay(g, seed * 0.37, seed * 0.61), mat);
}
// The shell: two walls and a vault, seen from inside, down to `low`.
export function shell(low = 0, z1 = ROOM.l) {
  const pts = [], P = [], U = [], I = [], N = [], NS = 64, nz = 14; let len = 0;
  pts.push([W, low], [W, ROOM.spring]); for (let i = 1; i < NS; i++) { const a = i / NS * Math.PI; pts.push([W * Math.cos(a), ROOM.spring + (ROOM.h - ROOM.spring) * Math.sin(a)]); } pts.push([-W, ROOM.spring], [-W, low]);
  pts.forEach((p, i) => { if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); p[2] = len; });
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p[3] = -(b[1] - a[1]) / l; p[4] = (b[0] - a[0]) / l; });
  for (let j = 0; j <= nz; j++) for (const p of pts) { P.push(p[0], p[1], j / nz * z1); N.push(p[3], p[4], 0); U.push(j / nz * z1 / SPAN, p[2] / SPAN); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < pts.length - 1; i++) { const a = j * pts.length + i, b = a + 1, c = a + pts.length, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const o = new THREE.Group(); o.add(own(g, stones().wall, false));
  const end = lay(new THREE.PlaneGeometry(ROOM.w, ROOM.h - low)); end.translate(0, (ROOM.h + low) / 2, 0); o.add(own(end, stones().wall, false)); return o;
}
export function floorAt(y, z0, z1) { const g = new THREE.PlaneGeometry(ROOM.w, z1 - z0); g.rotateX(-Math.PI / 2); g.translate(0, y, (z0 + z1) / 2); return own(lay(g), stones().flags, false); }
export function slab(x0, x1, y0, y1, z0, z1, mat = stones().dressed) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return own(lay(g), mat); }
// A wall across the passage with arched openings. openings: { x0, x1, spring, rise }, all down to `low`.
export function crossWall(z0, z1, openings, low = 0) {
  const s = new THREE.Shape(), e = 0.02; s.moveTo(-W - e, low); for (const o of openings) { const c = (o.x0 + o.x1) / 2, h = (o.x1 - o.x0) / 2; s.lineTo(o.x0, low); s.lineTo(o.x0, o.spring); for (let i = 1; i < 20; i++) { const a = Math.PI * (1 - i / 20); s.lineTo(c + h * Math.cos(a), o.spring + o.rise * Math.sin(a)); } s.lineTo(o.x1, o.spring); s.lineTo(o.x1, low); }
  s.lineTo(W + e, low); s.lineTo(W + e, ROOM.spring); for (let i = 1; i <= 40; i++) { const a = i / 40 * Math.PI; s.lineTo((W + e) * Math.cos(a), ROOM.spring + (ROOM.h - ROOM.spring + e) * Math.sin(a)); }
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, z0); return own(lay(g), stones().wall);
}
// The ring of cut stones round an arch, each one its own mesh, so that some of them can come down.
export function archStones(o, z0, z1, n = 9, thick = 0.24) {
  const c = (o.x0 + o.x1) / 2, h = (o.x1 - o.x0) / 2, out = [];
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI * (1 - i / n) - 0.012, a1 = Math.PI * (1 - (i + 1) / n) + 0.012, at = (a, k) => [c + (h + k) * Math.cos(a), o.spring + (o.rise + k) * Math.sin(a)], q = [at(a0, 0), at(a1, 0), at(a1, thick), at(a0, thick)], m = [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4);
    const s = new THREE.Shape(); s.moveTo(q[0][0] - m[0], q[0][1] - m[1]); for (const p of [q[1], q[2], q[3]]) s.lineTo(p[0] - m[0], p[1] - m[1]); const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }); g.translate(0, 0, -(z1 - z0) / 2);
    const mesh = own(lay(g, i * 0.31, i * 0.17), stones().dressed); mesh.position.set(m[0], m[1], (z0 + z1) / 2); mesh.userData.home = mesh.position.clone(); out.push(mesh);
  }
  return out;
}
// Cheese on boards along a wall, so that it is plain what this cellar is for.
export function rack(x, z0, z1) {
  const g = new THREE.Group(), side = Math.sign(x), rind = [0xb08a4a, 0x9c7a44, 0xc09a58, 0x8a7046].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })), r = rng(9);
  for (const y of [0.42, 0.86, 1.30]) { const o = beam(0.36, 0.045, z1 - z0, 0.005, 200 + y * 9); o.span([x, y, z0], [x, y, z1], [0, 1, 0]); g.add(o); for (let z = z0 + 0.24; z < z1 - 0.18; z += 0.40) { if (r() < 0.18) continue; const w = own(new THREE.CylinderGeometry(0.155, 0.16, 0.10, 22), rind[Math.floor(r() * 4)]); w.position.set(x - side * 0.01, y + 0.075, z + 0.03 * r()); w.rotation.y = r() * 6; g.add(w); if (r() < 0.45) { const u = w.clone(); u.position.y += 0.105; u.position.x += 0.02 * r(); u.material = rind[Math.floor(r() * 4)]; g.add(u); } } }
  for (const z of [z0 + 0.05, z1 - 0.05]) for (const o of [-0.15, 0.15]) g.add(beam(0.06, 0.06, 1.6, 0.004, 220 + z).span([x + o, 0, z], [x + o, 1.62, z]));
  return g;
}
// Light: a torch behind the viewer, a lantern beside the boy, a little cold air from the way in.
export function lights(scene) {
  const torch = new THREE.SpotLight(0xffdcb8, 62, 0, 0.92, 0.95, 2); torch.position.set(-0.55, 2.1, 5.6); torch.target.position.set(0.15, 0.9, 1.6); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.camera.near = 0.8; torch.shadow.camera.far = 8; torch.shadow.bias = -0.0004; torch.shadow.normalBias = 0.02; torch.shadow.radius = 3; scene.add(torch, torch.target);
  const lamp = new THREE.PointLight(0xffa860, 4.4, 5.5, 2); scene.add(lamp); const cold = new THREE.HemisphereLight(0xaebfd4, 0x4a3a30, 0.62); scene.add(cold);
  const iron = new THREE.MeshStandardMaterial({ color: 0x35373a, roughness: 0.55, metalness: 0.7 }), glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffa04a, emissiveIntensity: 2.6 }), lantern = new THREE.Group();
  const put = (g, m, y) => { const o = new THREE.Mesh(g, m); o.position.y = y; lantern.add(o); return o; }; put(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 8), iron, 0.015); put(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 8), glow, 0.10); put(new THREE.ConeGeometry(0.09, 0.07, 8), iron, 0.205); put(new THREE.TorusGeometry(0.045, 0.006, 6, 16), iron, 0.27); scene.add(lantern);
  return { torch, lamp, cold, coldAt: cold.intensity, lantern };
}
