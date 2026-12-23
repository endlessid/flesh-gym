// The Flesh, 08: the end of the cheese cellar, behind whatever stands between them, and the granary over it.
//
// In here: the boy, the stem he is chopping at, and the gap in the end wall that he came down through. The stem is
// where all of it goes up into the granary, so it looks like the one place to cut it off.
import { METRICS as M } from './metrics.js';
import { noise, grown, corner, plug, crawlway, rope, stone, pierced, box, solid, lay, beam, floorAt, stones, bell, zigzag, clamp, lerp, smooth, vaultAt, ROOM, W, THREE } from './build.js';
import { shell } from '../07b-boy/cellar.js';

const O = M.opening, UP = M.step;
export const PLACE = {
  between: { z0: 2.62, z1: 2.98 },                                              // what stands between them
  near: { x0: 0.50, x1: 0.50 + O.wide, y0: 0.39, y1: 0.39 + O.high },           // the opening toward her
  far: { x0: 0.62, x1: 0.62 + O.wide, y0: 1.25, y1: 1.25 + O.high },            // the gap he came down through, at the height of his chest
  back: -0.42,                                                                  // the end wall's outer face
  up: { floor: 3.05, x0: 0.62, x1: 0.62 + O.wide, z0: -1.82, z1: -1.38 },                // where that gap starts, in the granary floor
  stem: { z0: 0.55, z1: 2.06, out: 1.12, lean: 0.10 },
  // the cut: wedges at different angles, one over the other, as a hatchet leaves them. [y, z, slope, length, mouth, depth].
  // It fills in again while he chops, but by less than his way out loses.
  chops: [[UP + 0.84, 1.48, -0.30, 0.92, 0.21, 0.32], [UP + 1.02, 1.30, 0.34, 0.60, 0.17, 0.25], [UP + 1.02, 1.72, -0.95, 0.46, 0.14, 0.18], [UP + 0.72, 1.28, 0.10, 0.44, 0.12, 0.15]], heals: 0.16,
  boy: [0.17, UP, 1.42], her: [-0.95, 0, 3.62], lamp: [1.04, 1.28, 1.34],
};
export const HIT = new THREE.Vector3(-W + PLACE.stem.out - 0.12, UP + 0.90, 1.40);   // where the hatchet lands

// Flat plates with corners and cracks between them, like a dry crust: how far a point is from the nearest crack, and a number for its plate.
const dice = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
function plates(a, b, size) {
  const x = a / size, y = b / size, X = Math.floor(x), Y = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const d = Math.hypot(X + i + 0.15 + 0.7 * dice(X + i, Y + j, 1) - x, Y + j + 0.15 + 0.7 * dice(X + i, Y + j, 2) - y); if (d < d1) { d2 = d1; d1 = d; id = dice(X + i, Y + j, 3); } else if (d < d2) d2 = d; }
  return [(d2 - d1) * size / 2, id];
}

// how far the growth stands off the left wall
function stem(y, z, L) {
  const S = PLACE.stem, q = z - S.lean * (y - 1), b = Math.pow(smooth(S.z0 - 0.10, S.z0 + 0.16, q) * smooth(S.z1 + 0.06, S.z1 - 0.15, q), 0.8), n = noise(y * 1.3 + 3, z * 1.3, 5);
  const base = 0.12 + 0.10 * noise(y * 1.1, z * 1.1 + 4, 2) + 0.16 * smooth(UP + 0.40, UP, y);
  let k = lerp(base, S.out + 0.06 * n + 0.03 * zigzag(y * 1.7 + 0.5 * noise(z * 2, y, 1)) + 0.10 * smooth(UP + 0.45, UP, y), b), raw = 0, pale = 0;
  let d = 0, away = 9;
  for (const [y0, z0, slope, long, high, deep] of PLACE.chops) {
    const c = 1 / Math.hypot(1, slope), e = slope * c, a = (z - z0) * c + (y - y0) * e, w = (y - y0) * c - (z - z0) * e, f = clamp(w / high + 0.35), end = Math.abs(a) - long / 2, side = Math.abs(w - 0.15 * high) - high / 2;
    away = Math.min(away, Math.hypot(Math.max(0, end), Math.max(0, side)));
    d = Math.max(d, deep * (1 - PLACE.heals * L) * (1 - 0.72 * f) * smooth(0.012, -0.022, side) * smooth(0.012, -0.022, end) * b);     // a flat foot and a slanting back
  }
  if (d > 0.004) { raw = 0.42 * smooth(0.01, 0.05, d); k -= d * (1 + 0.10 * noise(y * 11, z * 9, 2)); }
  // what he has cut before has healed thicker than it was: a dry, pale crust, broken into plates, all round the notch
  const near = smooth(0.05, 0.09, away) * smooth(0.50, 0.24, away) * b, [crack, id] = near > 0.001 ? plates(y + 0.35 * z + 0.07 * noise(y * 5, z * 5, 1), z - 0.25 * y + 0.07 * noise(y * 5, z * 5, 8), 0.30) : [0, 0], plate = id > 0.42 ? smooth(0.004, 0.016, crack) * near : 0;
  // (none on the edges of the notch itself: there it is a clean cut)
  k += plate * (0.013 + 0.010 * L + 0.022 * (id - 0.7)); pale = 0.50 * plate * (1 - raw);
  return { k, b, raw, pale };
}

export function chamber(skins) {
  const group = new THREE.Group(), add = (...l) => { group.add(...l); return l[0]; }, F = PLACE.far, U = PLACE.up;
  // ---- the building
  const walls = shell(0, ROOM.l); add(walls.children[0]); add(floorAt(UP, -0.02, PLACE.between.z0 + 0.05), floorAt(0, PLACE.between.z0 + 0.05, ROOM.l));
  const broken = [[F.x0 - 0.01, F.y0 + 0.01], [F.x0 + 0.17, F.y0 - 0.02], [F.x1, F.y0 + 0.01], [F.x1 + 0.03, F.y0 + 0.17], [F.x1 - 0.01, F.y1 + 0.01], [F.x0 + 0.19, F.y1 - 0.02], [F.x0, F.y1 + 0.02]];
  const end = add(pierced(PLACE.back, 0, box(-W - 0.25, W + 0.25, -0.05, ROOM.h + 0.10), [broken])); end.castShadow = false;
  { const s = new THREE.Shape(box(0, 1.6, 0.5, 2.3).map(p => new THREE.Vector2(...p))); s.holes = [new THREE.Path(broken.map(p => new THREE.Vector2(...p)))]; const mask = add(new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))); mask.position.z = -0.01; mask.castShadow = true; }
  // the stones that came out of it, which make a step up to it
  for (const [x, y, z, w, h, d, ry, rz] of [[0.66, UP + 0.12, 0.32, 0.42, 0.25, 0.38, 0.2, 0.03], [1.10, UP + 0.10, 0.30, 0.42, 0.21, 0.40, -0.25, -0.04], [1.30, UP + 0.09, 0.78, 0.30, 0.19, 0.28, 0.7, 0.02], [0.66, UP + 0.07, 0.80, 0.24, 0.15, 0.22, -0.5, 0.06], [1.02, UP + 0.05, 0.96, 0.17, 0.11, 0.16, 0.9, 0.1]]) { const o = add(stone(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2)); o.position.set(x, y, z); o.rotation.set(0, ry, rz); }
  for (const [x0, x1, y0, y1, out, rz] of [[F.x1 + 0.01, F.x1 + 0.33, F.y0 - 0.03, F.y0 + 0.14, 0.05, 0.02], [F.x0 + 0.05, F.x1 + 0.12, F.y1 + 0.015, F.y1 + 0.18, 0.04, -0.015], [F.x0 + 0.02, F.x0 + 0.34, F.y0 - 0.19, F.y0 - 0.02, 0.045, -0.02]]) add(stone(x0, x1, y0, y1, -0.30, out, rz));

  // ---- the way down from the granary
  const H = 0.37; add(crawlway([[F.y0 + 0.155, -0.36], [F.y0 + 0.19, -0.62], [F.y0 + 0.42, -0.86], [2.62, -1.52], [U.floor - 0.03, -1.60]], F.x0 - 0.01, F.x1 + 0.01, H, stones().wall));
  const over = new THREE.Group(); add(over);
  { const step = 0.225, z0 = -3.4, n = 19, edge = i => z0 + i * step; let k = 0;
    for (let i = 0; i < n; i++) { const a = edge(i) + 0.006, b = edge(i + 1) - 0.006, zm = (a + b) / 2, hit = b > U.z0 && a < U.z1, y = U.floor - 0.025 + 0.004 * Math.sin(i * 2.4);
      for (const [x0, x1] of hit ? [[-2.4, U.x0 - 0.03 - 0.09 * (k % 2)], [U.x1 + 0.02 + 0.10 * ((k + 1) % 2), 2.4]] : [[-2.4, 2.4]]) { const o = beam(b - a, 0.05, x1 - x0, 0.004, 500 + i * 3 + (x0 > 0)); o.span([x0, y, zm], [x1, y, zm], [0, 1, 0]); o.castShadow = false; over.add(o); } if (hit) k++; }
    for (const [x, y, z, l, a, b] of [[1.12, 3.08, -1.30, 0.42, 0.35, 0.10], [1.10, 3.08, -1.94, 0.36, -0.5, 0.12]]) { const o = beam(0.19, 0.045, l, 0.006, 560 + l * 50); o.span([x, y, z], [x + l * Math.cos(a), y + l * b, z + l * Math.sin(a)], [0, 1, 0]); over.add(o); }
    // the ground the crawlway runs through, for the cutaway
    const soil = solid(new THREE.PlaneGeometry(2.98, U.floor), new THREE.MeshBasicMaterial({ color: 0x2b1f17 }), false); soil.rotation.y = Math.PI / 2; soil.position.set(0.50, U.floor / 2 - 0.02, PLACE.back - 1.49); over.add(soil); over.userData.soil = soil;
    const plank = (w, h) => lay(new THREE.PlaneGeometry(w, h)), wood = new THREE.MeshStandardMaterial({ color: 0x57442f, roughness: 0.95 });
    const bw = solid(plank(4.8, 2.5), wood, false); bw.position.set(0, U.floor + 1.25, z0); const lw = solid(plank(4.3, 2.5), wood, false); lw.rotation.y = Math.PI / 2; lw.position.set(-2.4, U.floor + 1.25, z0 + 2.15); over.add(bw, lw);
    for (let i = 0; i < 6; i++) over.add(beam(0.16, 0.14, 2.5, 0.006, 580 + i).span([-2.2 + i * 0.88, U.floor, z0 + 0.06], [-2.2 + i * 0.88, U.floor + 2.5, z0 + 0.06])); }
  // the same body, where it stands across the granary: a broad wall of it that ends flat against a post of the building
  over.add(grown(150, 60, (u, v, L, o) => {
    const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e), r = v < 0.80 ? 1 : Math.cos((v - 0.80) / 0.20 * Math.PI / 2), h = v < 0.80 ? 0.93 * v / 0.80 : 0.93 + 0.07 * Math.sin((v - 0.80) / 0.20 * Math.PI / 2);
    const x = -1.15 + 1.52 * sq(c, 0.10) * r, z = -1.78 + 0.64 * sq(s, 0.16) * r, n = noise(x * 1.4, h * 2.2, z * 1.4 + 6), top = 2.5 + 0.16 * noise(x * 0.9, 3, 1) - 0.12 * smooth(-1.6, 0.4, x), flat = smooth(0.15, 0.36, x);
    o.p[0] = x + (0.10 * n * c + 0.04 * zigzag(h * 3.1 + 0.4 * z) * c) * (1 - flat); o.p[1] = U.floor - 0.03 + h * top; o.p[2] = z + (0.14 * n + 0.05 * zigzag(h * 2.3 + x * 0.7)) * s; o.edge = 0.8; o.ao = 0.6 + 0.4 * smooth(-0.3, 0.2, n);
  }, skins.body, { round: true, flip: true }));
  for (const z of [-1.06, -2.46]) over.add(beam(0.24, 0.24, 2.5, 0.006, 590 + z).span([0.44, U.floor, z], [0.44, U.floor + 2.5, z]));
  over.add(beam(0.20, 0.20, 1.6, 0.006, 597).span([0.44, U.floor + 1.52, -2.50], [0.44, U.floor + 1.52, -1.02], [1, 0, 0]));

  // ---- the growth down here: over part of the end wall, round the corner, and out from the left wall as the stem
  const c = 0.42, arc = c * Math.PI / 2, L1 = F.x0 + W, LEN = L1 - c + arc + PLACE.between.z0 + 0.08 - c;
  const path = d => { if (d < L1 - c) return [F.x0 - d, 0, 0, 1]; const a = clamp((d - L1 + c) / arc) * Math.PI / 2, b = Math.max(0, d - L1 + c - arc); return [-W + c - c * Math.sin(a), c - c * Math.cos(a) + b, Math.sin(a), Math.cos(a)]; };
  const mass = add(grown(216, 104, (u, v, L, o) => {
    const d = u * LEN, [x, z, nx, nz] = path(d), side = smooth(0.55, 0.98, nx), rise = K => lerp(vaultAt(clamp(x, -W, W)), vaultAt(-W + K), side) + 0.03;
    let y = lerp(UP - 0.06, rise(stem(1.7, z, L).k), v); const s = stem(y, z, L), n = noise(x * 1.2 + 5, y * 1.2, z * 1.2 + 2), here = smooth(F.y0 - 0.22, F.y0 - 0.02, y) * smooth(F.y1 + 0.26, F.y1 + 0.02, y);
    const e = d + 0.03 - (1 - here) * (0.22 + 0.30 * smooth(1.2, 2.4, y)) - 0.12 * (1 - here) * noise(y * 2.1, 3, 8) - 0.03 * noise(y * 7, 1, 4), flat = e < 0 ? -0.04 : 0.045 * smooth(0, 0.08, e) + smooth(0, 0.7, e) * (0.12 + 0.14 * n + 0.035 * noise(x * 4, y * 4, z * 4) + 0.15 * smooth(UP + 0.5, UP, y));
    const k = lerp(flat, s.k, side); o.p[0] = x + nx * k; o.p[1] = y - 0.05 * k * (1 - side); o.p[2] = z + nz * k; o.edge = clamp(0.30 + e / 0.8); o.ao = 0.70 + 0.30 * smooth(-0.25, 0.2, n); o.spot = s.raw * side; o.pale = s.pale * side; if (s.raw > 0.3) o.ao *= 0.8;
  }, skins.meat, { flip: true })); mass.userData.stem = true;

  // a brace of the roof that came down across it, long since grown in
  add(beam(0.17, 0.15, 1.9, 0.006, 610).span([-0.54, 1.74, 0.26], [-0.60, 2.32, 2.10], [1, 0, 0]));

  // ---- the rope he let himself down by. It is tied to the post up there and hangs out of the gap down here
  const knot = [[0.44, U.floor + 0.30, -0.92], [0.60, U.floor + 0.27, -1.00], [0.66, U.floor + 0.22, -1.16], [0.80, U.floor + 0.08, -1.36], [0.88, U.floor - 0.04, -1.50], [0.92, 2.62, -1.50], [0.93, F.y0 + 0.46, -0.90]];
  for (const y of [0.26, 0.29, 0.32]) over.add(rope([[0.30, U.floor + y, -1.20], [0.58, U.floor + y, -1.20], [0.58, U.floor + y, -0.92], [0.30, U.floor + y, -0.92], [0.30, U.floor + y, -1.20]]));

  // ---- the gap itself. Open, it closes from its left and its foot. Shut, it was the first thing to go.
  const hang = [[0.95, F.y0 - 0.30, 0.10], [0.94, UP + 0.42, 0.17], [0.96, UP + 0.24, 0.42], [0.82, UP + 0.17, 0.62], [0.68, UP + 0.02, 0.98], [0.88, UP + 0.02, 1.14]];
  const t = O.high - O.first, open = new THREE.Group(), shut = new THREE.Group(); add(open, shut);
  open.add(rope([...knot, [0.94, F.y0 + 0.13, -0.40], [0.945, F.y0 + 0.09, -0.05], [0.945, F.y0 + 0.01, 0.075], ...hang]));
  open.add(corner(F, -0.30, 0.03, { side: [0.030, 0.085], floor: [t, O.high - O.last], lap: 0.16, apron: 0.015, seed: 3 }, skins.edge));
  // shut: the body on the end wall has simply gone on across it, under the stone that lies on top, with a rough front
  shut.add(plug(F, -0.02, skins.edge, 5), grown(110, 70, (u, v, L, o) => {
    const x = lerp(0.20, 1.22, u), y = lerp(F.y0 - 0.62, F.y1 + 0.03, v), n = noise(x * 2.0 + 3, y * 2.2, 7), front = 1.08 + 0.07 * noise(y * 3.1, 2, 9) + 0.030 * zigzag(y * 4.3), foot = F.y0 - 0.06 - 0.85 * (F.x1 - x) + 0.10 * noise(x * 3.3, 4, 2) + 0.030 * zigzag(x * 3.7), e = Math.min(front - x, F.y1 + 0.012 - y, y - foot);
    o.p[0] = x; o.p[1] = y; o.p[2] = e < 0 ? -0.05 : 0.030 * smooth(0, 0.025, e) + 0.10 * bell(x - 0.76, 0.34) * smooth(0, 0.20, e) * (1 + 0.45 * n) - 0.05 * smooth(0.42, 0.24, x); o.edge = clamp(0.30 + e * 2.2); o.ao = 0.72 + 0.28 * smooth(-0.3, 0.2, n);
  }, skins.body));
  shut.add(rope(knot), rope([[0.95, F.y0 + 0.12, 0.02], [0.955, F.y0 + 0.10, 0.12], [0.95, F.y0 - 0.02, 0.15], ...hang]));
  return { group, over, open, shut, end, mass };
}

// ---------------------------------------------------------------- daylight from the granary, through the gap
// It falls on the heap under the gap, right behind him. As the gap closes the shaft gets narrower and weaker: two thirds
// of the opening are left at the end, but less than half of the light.
export function daylight(scene) {
  const F = PLACE.far, mid = new THREE.Vector3((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, 0), dir = new THREE.Vector3(-0.10, -1.45, 1).normalize(), light = new THREE.SpotLight(0xcfe2ff, 420, 0, 0.082, 0.2, 2);
  light.position.copy(mid).addScaledVector(dir, -4.0); light.target.position.copy(mid).addScaledVector(dir, 1.4); light.castShadow = true; light.shadow.mapSize.set(512, 512); light.shadow.camera.near = 3.0; light.shadow.camera.far = 7.0; light.shadow.bias = -0.0006; light.shadow.radius = 2; light.shadow.autoUpdate = false; scene.add(light, light.target);
  // the shaft you see: one soft card that turns to the camera round its own axis, as in a game
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0.3 }, time: { value: 0 }, a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() }, wide: { value: 0.33 } },
    vertexShader: 'uniform vec3 a, b; uniform float wide; varying vec2 q; varying vec3 at; void main() { q = position.xy; vec3 p = mix(a, b, q.y), s = normalize(cross(normalize(b - a), normalize(cameraPosition - p))); p += s * q.x * wide * .62; at = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float k, time; varying vec2 q; varying vec3 at; void main() { float side = 1. - smoothstep(.25, 1., abs(q.x)), run = smoothstep(0., .14, q.y) * pow(1. - q.y, .8), d = .78 + .22 * sin(at.x * 31. + at.y * 13. + time * .6) * sin(at.y * 23. - at.z * 9. - time * .45); gl_FragColor = vec4(vec3(.72, .84, 1.) * k * side * run * d, 1.); }' });
  const beam = new THREE.Mesh(g, mat); beam.frustumCulled = false; beam.renderOrder = 5; scene.add(beam);
  const reach = L => { const O = M.opening, x0 = F.x0 + lerp(0.030, 0.085, L), y0 = F.y0 + lerp(O.high - O.first, O.high - O.last, L), a = mat.uniforms.a.value.set((x0 + F.x1) / 2, (y0 + F.y1) / 2, 0.0); mat.uniforms.b.value.copy(a).addScaledVector(dir, (a.y - UP - 0.08) / -dir.y); mat.uniforms.wide.value = F.x1 - x0; };
  return { light, beam, mat, reach, full: light.intensity };
}
