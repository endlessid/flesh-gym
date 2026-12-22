// The Flesh, 07B: small tools the three ideas are built with. Moving skins, timber, a boy who can bend.
import * as THREE from '../vendor/three.module.js';
import { clamp, lerp, smooth } from '../06a-looks/body.js';

// ---------------------------------------------------------------- a skin that moves
// A grid of nu by nv points. fn(u, v, state, out) puts one point: out.p[3], out.edge 0 at a thin margin .. 1 inside,
// out.ao 1 open .. 0 closed in, out.spot 0 .. 1 raw cut meat, out.pale 0 .. 1 scar. round: the first and last column are the same.
export function sheet(nu, nv, fn, { round = false, flip = false } = {}) {
  const n = nu * nv, P = new Float32Array(n * 3), N = new Float32Array(n * 3), one = () => new Float32Array(n), E = one(), O = one(), S = one(), L = one(), I = [];
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < (round ? nu : nu - 1); i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(), at = (name, arr, k) => { const b = new THREE.BufferAttribute(arr, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, b); return b; };
  const all = [at('position', P, 3), at('normal', N, 3), at('aEdge', E, 1), at('aAO', O, 1), at('aSpot', S, 1), at('aPale', L, 1)]; g.setIndex(I);
  const out = { p: [0, 0, 0], edge: 1, ao: 1, spot: 0, pale: 0 }, sg = flip ? -1 : 1;
  const update = state => {
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * nu + i; out.edge = out.ao = 1; out.spot = out.pale = 0; fn(round ? i / nu : i / (nu - 1), j / (nv - 1), state, out); P.set(out.p, k * 3); E[k] = out.edge; O[k] = out.ao; S[k] = out.spot; L[k] = out.pale; }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const l = (j * nu + (round ? (i + nu - 1) % nu : Math.max(0, i - 1))) * 3, r = (j * nu + (round ? (i + 1) % nu : Math.min(nu - 1, i + 1))) * 3, d = (Math.max(0, j - 1) * nu + i) * 3, u = (Math.min(nv - 1, j + 1) * nu + i) * 3, k = (j * nu + i) * 3;
      const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[u] - P[d], by = P[u + 1] - P[d + 1], bz = P[u + 2] - P[d + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = sg / (Math.hypot(x, y, z) || 1); N[k] = x * m; N[k + 1] = y * m; N[k + 2] = z * m;
    }
    for (const b of all) b.needsUpdate = true;
  };
  return { geometry: g, update };
}

// ---------------------------------------------------------------- timber
let woodMat = null;
export function timber() {
  if (woodMat) return woodMat;
  const n = 256, d = new Uint8ClampedArray(n * n * 4), h = new Float32Array(n * n), nm = new Uint8ClampedArray(n * n * 4);
  const s = (x, k) => Math.sin(x * k + 1.7 * Math.sin(x * k * 0.37 + k));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * 6.2832, w = 0.05 * Math.sin(y / n * 6.2832), g = 0.5 + 0.2 * s(u + w, 9) + 0.16 * s(u + w * 2, 23) + 0.10 * s(u, 57) + 0.05 * Math.sin(y / n * 6.2832 * 3 + u * 5), k = y * n + x; h[k] = g; const t = 0.62 + 0.55 * g; d[k * 4] = 122 * t; d[k * 4 + 1] = 92 * t; d[k * 4 + 2] = 66 * t; d[k * 4 + 3] = 255; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * 2.4, l = 1 / Math.hypot(dx, 1); nm[k * 4] = (-dx * l * 0.5 + 0.5) * 255; nm[k * 4 + 1] = 128; nm[k * 4 + 2] = (l * 0.5 + 0.5) * 255; nm[k * 4 + 3] = 255; }
  const tex = (a, srgb) => { const t = new THREE.DataTexture(a, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return woodMat = new THREE.MeshStandardMaterial({ map: tex(d, true), normalMap: tex(nm), roughness: 0.9 });
}
// A beam between two points, w wide and d deep. Grain runs along it. rough: how crooked its corners are.
export function beam(w, d, length = 1, rough = 0.006, seed = 1) {
  const g = new THREE.BoxGeometry(w, 1, d, 1, 5, 1), p = g.attributes.position, uv = g.attributes.uv; let s = seed * 977;
  const key = new Map(), r = k => { if (!key.has(k)) { s = Math.imul(s, 48271) % 2147483647; key.set(k, (Math.abs(s) / 2147483647 - 0.5) * 2); } return key.get(k); };
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i) > 0}${p.getZ(i) > 0}${p.getY(i).toFixed(2)}`; p.setX(i, p.getX(i) + rough * r(k + 'x')); p.setZ(i, p.getZ(i) + rough * r(k + 'z')); uv.setXY(i, uv.getX(i) * Math.max(w, d) * 2.2 + seed * 0.37, uv.getY(i) * length * 0.8); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, timber()); m.castShadow = m.receiveShadow = true;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), M4 = new THREE.Matrix4();
  // lay it from a to b; `face` is the way its deep side looks
  m.span = (a, b, face = [0, 0, 1]) => { A.set(...a); B.set(...b); Y.subVectors(B, A); const l = Y.length(); Y.normalize(); Z.set(...face); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); m.quaternion.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); m.position.addVectors(A, B).multiplyScalar(0.5); m.scale.set(1, l, 1); return m; };
  return m;
}

// ---------------------------------------------------------------- the boy
// Plain, but he can stoop, kneel and swing. Every length is a share of his height.
export function makeBoy(spec, axe) {
  const H = spec.height, g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: 0xb39b78, roughness: 0.95 }), skinM = new THREE.MeshStandardMaterial({ color: 0xc79a78, roughness: 0.7 }), dark = new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.95 }), hair = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 });
  const cap = (r, l, m, parent) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r * H, l * H, 4, 10), m); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const limb = (r, l, m, parent) => { const o = cap(r, l - 2 * r > 0 ? l - 2 * r : 0.01, m, parent); o.userData.l = l * H; return o; }, up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const lay = (o, a, b) => { v.subVectors(b, a); o.position.addVectors(a, b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(up, v.clone().normalize()); };
  const thigh = 0.245, shin = 0.245, legs = [-1, 1].map(s => ({ s, a: limb(0.046, thigh + 0.05, dark, g), b: limb(0.038, shin + 0.05, dark, g) }));
  const top = new THREE.Group(); g.add(top);
  const chest = cap(0.086, 0.20, cloth, top); chest.position.y = 0.17 * H; chest.scale.set(1.18, 1, 0.8);
  const neck = cap(0.032, 0.03, skinM, top); neck.position.y = 0.355 * H;
  const head = new THREE.Group(); head.position.set(0, 0.375 * H, 0); top.add(head);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.066 * H, 20, 16), skinM); ball.position.set(0, 0.072 * H, 0.008 * H); ball.scale.set(0.9, 1.06, 1); ball.castShadow = true; head.add(ball);
  const cut = new THREE.Mesh(new THREE.SphereGeometry(0.071 * H, 20, 12, 0, 6.3, 0, 1.75), hair); cut.position.set(0, 0.078 * H, -0.004 * H); cut.rotation.x = -0.35; head.add(cut);
  const arm = s => { const u = new THREE.Group(); u.position.set(s * 0.125 * H, 0.305 * H, 0); top.add(u); const a = limb(0.031, 0.19, cloth, u); a.position.y = -0.09 * H; const lo = new THREE.Group(); lo.position.y = -0.18 * H; u.add(lo); const b = limb(0.026, 0.17, skinM, lo); b.position.y = -0.08 * H; const hand = new THREE.Mesh(new THREE.SphereGeometry(0.031 * H, 12, 10), skinM); hand.position.y = -0.178 * H; hand.castShadow = true; lo.add(hand); return { up: u, lo }; };
  const left = arm(-1), right = arm(1);
  if (axe) { right.lo.add(axe); axe.position.y = -0.178 * H; axe.rotation.set(Math.PI / 2 + 0.2, Math.PI / 2, 0); }
  const hip = new THREE.Vector3(), foot = new THREE.Vector3(), knee = new THREE.Vector3();
  // hips: height of the hips, as a share of standing. lean: how far the back is bent. swing 0 rest, up: raised, down: landed
  const pose = ({ hips = 1, lean = 0.1, up: u = 0, down = 0, raise = 0, spread = 0.07, look = 0 }) => {
    const y = 0.49 * H * hips; top.position.set(0, y, 0); top.rotation.x = lean - 0.16 * u + 0.22 * down; head.rotation.x = -0.6 * lean + look;
    for (const { s, a, b } of legs) { hip.set(s * 0.05 * H, y, 0); foot.set(s * spread * H, 0.035 * H, (s * 0.05 - 0.10 * (1 - hips)) * H); const d = Math.min(hip.distanceTo(foot), (thigh + shin) * H * 0.999), k = Math.sqrt(Math.max(0, (thigh * H) ** 2 - (d / 2) ** 2)); knee.addVectors(hip, foot).multiplyScalar(0.5); knee.z += k; lay(a, hip, knee); lay(b, knee, foot); }
    right.up.rotation.set(-(0.55 + 1.9 * u + 0.72 * down + 1.1 * raise), 0, 0.12 - 0.1 * down); right.lo.rotation.x = -(0.7 + 0.7 * u - 0.55 * down); left.up.rotation.set(-(0.35 + 0.4 * down + 1.5 * raise), 0, -0.2 - 0.25 * raise); left.lo.rotation.x = -0.8;
  };
  return { group: g, top, left, right, H, pose };
}
export { clamp, lerp, smooth, THREE };
