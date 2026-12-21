// The Flesh, 06A: the passage the growth has filled, and who stands in it.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../06-shared/metrics.js';
import { ROOM, reach, sectionRadius, smooth, clamp, lerp } from './body.js';

const TEX = 1024, SPAN = 2;               // one texture covers two metres: METRICS.prop.texelsPerMetre
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Brick or flagstones: colour, bumps and roughness from one drawing.
function masonry({ cols, rows, stagger, gap, base, vary, mortar, seed, depth }) {
  const n = TEX, r = rng(seed), H = new Float32Array(n * n), C = new Uint8ClampedArray(n * n * 4), R = new Uint8ClampedArray(n * n * 4);
  const cw = n / cols, ch = n / rows, cell = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cell.push({ k: r(), t: r(), h: r(), a: (r() - 0.5) * 0.05, dx: (r() - 0.5) * 3, dy: (r() - 0.5) * 2.4 });
  const g = 128, G = new Float32Array(g * g); for (let i = 0; i < G.length; i++) G[i] = r();
  const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, f = (a, b) => G[((Y + b) % g + g) % g * g + ((X + a) % g + g) % g]; const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(f(0, 0), f(1, 0), su), lerp(f(0, 1), f(1, 1), su), sv); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const j = Math.floor(y / ch), off = stagger * (j % 2) * cw / 2, xx = (x + off) % n, i = Math.floor(xx / cw), c = cell[j * cols + i];
    const wob = 2.2 * (vn(x / 9, y / 9) - 0.5) + 5 * (vn(x / 33, y / 33) - 0.5), u = xx - i * cw + c.dx, v = y - j * ch + c.dy, d = Math.min(u, cw - u, v, ch - v) + wob - gap;
    const face = smooth(-1.5, 5, d), grain = vn(x / 2, y / 2) * 0.5 + vn(x / 6, y / 6) * 0.3 + vn(x / 20, y / 20) * 0.2;
    const k = y * n + x; H[k] = face * (depth + 0.10 * c.h + c.a * (u / cw - 0.5) * 6) + 0.16 * grain;
    const stain = 0.72 + 0.5 * vn(x / 64, y / 64), t = 0.80 + 0.42 * c.k * vary + 0.35 * (grain - 0.5);
    for (let q = 0; q < 3; q++) C[k * 4 + q] = lerp(mortar[q] * (0.75 + 0.5 * grain), base[q] * t * (1 + (q === 0 ? 0.10 : -0.05) * (c.t - 0.5) * 2 * vary), face) * stain;
    C[k * 4 + 3] = 255; R[k * 4 + 1] = 255 * (0.86 + 0.14 * grain); R[k * 4 + 3] = 255;
  }
  const Nn = new Uint8ClampedArray(n * n * 4), s = 3.2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * s, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * s, l = 1 / Math.hypot(dx, dy, 1);
    Nn[k * 4] = (-dx * l * 0.5 + 0.5) * 255; Nn[k * 4 + 1] = (-dy * l * 0.5 + 0.5) * 255; Nn[k * 4 + 2] = (l * 0.5 + 0.5) * 255; Nn[k * 4 + 3] = 255; }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return new THREE.MeshStandardMaterial({ map: tex(C, true), normalMap: tex(Nn), roughnessMap: tex(R), roughness: 1, metalness: 0, vertexColors: true });
}

export function createRoom(scene) {
  const brick = masonry({ cols: 8, rows: 24, stagger: 1, gap: 3.4, base: [128, 84, 66], vary: 1, mortar: [120, 110, 98], seed: 3, depth: 0.62 });
  const flags = masonry({ cols: 4, rows: 5, stagger: 1, gap: 4.5, base: [112, 104, 94], vary: 0.6, mortar: [52, 46, 40], seed: 8, depth: 0.6 });
  const stone = masonry({ cols: 4, rows: 6, stagger: 1, gap: 3.2, base: [138, 128, 112], vary: 0.5, mortar: [100, 92, 82], seed: 12, depth: 0.7 });
  const add = (geo, mat, cast = false) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = cast; scene.add(m); return m; };
  // walls and vault: the section swept along the passage. `off` pulls it inward.
  const pts = []; const A0 = Math.atan2(-ROOM.axis, ROOM.w / 2), A1 = Math.PI - A0, NS = 110;
  let len = 0;
  for (let i = 0; i <= NS; i++) { const a = lerp(A0, A1, i / NS), r = sectionRadius(a), p = { x: Math.cos(a) * r, y: Math.max(0, ROOM.axis + Math.sin(a) * r) }; if (i) len += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y); p.s = len; pts.push(p); }
  for (let i = 0; i <= NS; i++) { const p = pts[Math.min(NS, i + 1)], q = pts[Math.max(0, i - 1)], l = Math.hypot(p.x - q.x, p.y - q.y); pts[i].nx = -(p.y - q.y) / l; pts[i].ny = (p.x - q.x) / l; }
  const damp = (x, y, z, ny) => { const floor = clamp((ny - 0.35) / 0.5), vault = clamp((-ny - 0.25) / 0.5), e = reach(x, y, z, floor, vault, 0) - z; return 1 - 0.62 * smooth(-0.55, 0.0, e) * (0.75 + 0.25 * Math.sin(x * 9 + y * 7 + z * 5)); };
  function sweep(z0, z1, dz, off, mat, uvAt) {
    const P = [], Nn = [], U = [], C = [], I = [], nz = Math.max(1, Math.round((z1 - z0) / dz));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= NS; i++) { const p = pts[i], z = lerp(z0, z1, j / nz), x = p.x + p.nx * off, y = Math.max(0, p.y + p.ny * off); P.push(x, y, z); Nn.push(p.nx, p.ny, 0); U.push(z / SPAN, p.s / SPAN); const d = damp(p.x, p.y, z, p.ny); C.push(d, d, d); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < NS; i++) { const a = j * (NS + 1) + i, b = a + 1, c = a + NS + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    return add(g, mat);
  }
  sweep(0, ROOM.l, 0.08, 0, brick);
  const rb = ROOM.rib; sweep(rb.z - rb.d / 2, rb.z + rb.d / 2, 0.09, rb.t, stone);
  for (const s of [-1, 1]) {                                                 // the rib's two sides
    const P = [], Nn = [], U = [], C = [], I = [], z = rb.z + s * rb.d / 2;
    for (let i = 0; i <= NS; i++) { const p = pts[i]; for (const o of [0, rb.t]) { P.push(p.x + p.nx * o, Math.max(0, p.y + p.ny * o), z); Nn.push(0, 0, s); U.push(o / SPAN, p.s / SPAN); const d = damp(p.x, p.y, z, p.ny); C.push(d, d, d); } }
    for (let i = 0; i < NS; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; s > 0 ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); add(g, stone);
  }
  { const nx = 44, nz = 80, g = new THREE.PlaneGeometry(ROOM.w, ROOM.l, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, ROOM.l / 2);
    const p = g.attributes.position, uv = g.attributes.uv, C = []; for (let i = 0; i < p.count; i++) { uv.setXY(i, p.getX(i) / SPAN, p.getZ(i) / SPAN); const x = p.getX(i), z = p.getZ(i), c = smooth(ROOM.w / 2 - 0.45, ROOM.w / 2, Math.abs(x)), e = reach(x, 0, z, 1, 0, c) - z, d = 1 - 0.6 * smooth(-0.6, 0.05, e); C.push(d, d, d); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); add(g, flags); }

  // ---- things people left, which the growth has closed round
  const plain = (color, rough = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const wood = plain(0x5a4029), iron = plain(0x35373a, 0.55, 0.7), cask = new THREE.Group();
  { const pro = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1; pro.push(new THREE.Vector2(0.33 - 0.075 * t * t, t * 0.45)); } const b = new THREE.Mesh(new THREE.LatheGeometry(pro, 28), wood); cask.add(b);
    for (const y of [-0.34, -0.16, 0.16, 0.34]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.334 - 0.075 * (y / 0.45) ** 2, 0.334 - 0.075 * (y / 0.45) ** 2, 0.045, 28, 1, true), iron); h.position.y = y; cask.add(h); }
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.25, 28), wood); c.position.y = s * 0.43; c.rotation.x = -s * Math.PI / 2; cask.add(c); }
    cask.rotation.set(0.12, 0, -0.10); cask.position.set(1.12, 0.40, 1.95); cask.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(cask); }

  // ---- light. A torch behind the viewer, a lantern on the floor beside the boy, a little cold air from the way in.
  const torch = new THREE.SpotLight(0xffdcb8, 58, 0, 0.66, 0.65, 2); torch.position.set(-0.55, 2.1, 5.3); torch.target.position.set(0.15, 0.95, 0.4); torch.castShadow = true;
  torch.shadow.mapSize.set(1024, 1024); torch.shadow.camera.near = 0.8; torch.shadow.camera.far = 8; torch.shadow.bias = -0.0004; torch.shadow.normalBias = 0.02; torch.shadow.radius = 3; scene.add(torch, torch.target);
  const lamp = new THREE.PointLight(0xffa860, 3.6, 5.5, 2); lamp.position.set(0.98, 0.42, 1.30); scene.add(lamp);
  const cold = new THREE.HemisphereLight(0xaebfd4, 0x4a3a30, 0.62); scene.add(cold);
  const lantern = new THREE.Group(), glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffa04a, emissiveIntensity: 3.2 });
  { const put = (g, m, y) => { const o = new THREE.Mesh(g, m); o.position.y = y; lantern.add(o); return o; }; put(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 8), iron, 0.015); put(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 8), glow, 0.10); put(new THREE.ConeGeometry(0.09, 0.07, 8), iron, 0.205); const ring = put(new THREE.TorusGeometry(0.045, 0.006, 6, 16), iron, 0.27); ring.rotation.y = 0.6; for (let i = 0; i < 4; i++) { const b = put(new THREE.BoxGeometry(0.01, 0.15, 0.01), iron, 0.1); b.position.x = 0.07 * Math.cos(i * Math.PI / 2 + 0.7); b.position.z = 0.07 * Math.sin(i * Math.PI / 2 + 0.7); } lantern.position.set(0.98, 0.09, 1.30); scene.add(lantern); }
  return { torch, lamp, cold, coldAt: cold.intensity, glow, cask, lantern };
}

// What the wet skin mirrors: a dim room with one warm opening and one cold one.
export function surroundings(renderer) {
  const s = new THREE.Scene(), put = (geo, c, i, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); return m; };
  put(new THREE.BoxGeometry(8, 6, 8), 0x2a1c15, 0.55, 0, 0, 0); put(new THREE.SphereGeometry(0.42, 20, 14), 0xffb877, 7, -1.2, 1.6, 3.6); put(new THREE.SphereGeometry(1, 24, 16), 0xa9c4e6, 1.6, 1.3, 0.2, 3.9).scale.set(0.7, 1.2, 0.1); put(new THREE.SphereGeometry(0.2, 16, 12), 0xff9a4a, 4, 1.8, -1.6, -0.6); put(new THREE.BoxGeometry(7.9, 0.1, 7.9), 0x140c0a, 1, 0, 2.95, 0);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.035).texture; g.dispose(); return t;
}

// A plain figure with arms that move. Every length is a share of its height.
export function makePerson(spec, colour) {
  const H = spec.height, g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(colour).multiplyScalar(0.55), roughness: 0.95 });
  const part = (geo, m, x, y, z, parent, sx = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, 1, sz); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  for (const s of [-1, 1]) part(new THREE.CapsuleGeometry(0.045 * H, 0.40 * H, 4, 10), dark, s * 0.06 * H, 0.245 * H, s * 0.03 * H, g);
  const top = new THREE.Group(); top.position.y = 0.48 * H; g.add(top);
  part(new THREE.CapsuleGeometry(0.088 * H, 0.20 * H, 6, 14), mat, 0, 0.175 * H, 0, top, 1.2, 0.8);
  part(new THREE.CapsuleGeometry(0.033 * H, 0.03 * H, 4, 8), mat, 0, 0.36 * H, 0, top); part(new THREE.SphereGeometry(0.066 * H, 18, 14), mat, 0, 0.452 * H, 0.008 * H, top, 0.9, 1.02);
  const arm = s => { const up = new THREE.Group(); up.position.set(s * 0.128 * H, 0.31 * H, 0); top.add(up); part(new THREE.CapsuleGeometry(0.031 * H, 0.135 * H, 4, 8), mat, 0, -0.085 * H, 0, up); const lo = new THREE.Group(); lo.position.y = -0.18 * H; up.add(lo); part(new THREE.CapsuleGeometry(0.027 * H, 0.13 * H, 4, 8), mat, 0, -0.08 * H, 0, lo); part(new THREE.SphereGeometry(0.032 * H, 10, 8), mat, 0, -0.175 * H, 0, lo); return { up, lo }; };
  return { group: g, top, left: arm(-1), right: arm(1), H };
}
export function makeHatchet(long = 0.42) {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x56402a, roughness: 0.85 }), iron = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.42, metalness: 0.75 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, long, 8), wood); h.position.y = 0.37 - long / 2; const s = new THREE.Shape(); s.moveTo(-0.018, -0.03); s.lineTo(0.05, -0.034); s.quadraticCurveTo(0.09, -0.05, 0.115, -0.075); s.quadraticCurveTo(0.13, 0, 0.115, 0.075); s.quadraticCurveTo(0.09, 0.045, 0.05, 0.034); s.lineTo(-0.018, 0.03);
  const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), iron); b.position.set(0, 0.33, -0.008); g.add(h, b); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
