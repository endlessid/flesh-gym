// The Flesh, 09A: the granary on three visits. Eight principles for how the growth takes the house, each in three states.
import { createStage, THREE, AUTO, PHONE, Q, clamp, lerp, smooth } from '../09-shared/stage.js';
import { METRICS as M } from '../09-shared/metrics.js';
import { createHouse, dayInside, HOUSE, bag, woods, bin, grain } from '../09-shared/house.js';
import { figure, stand, walk, kneel, blend, lantern } from '../09-shared/people.js';
import { grow, bodyMesh, roomPlanes, cutFace, ramp, smin, trunk, ball, cover, relief } from '../09-shared/body.js';
import { createSkin } from '../09-shared/skin.js';
import { sound } from '../09-shared/sound.js';
import * as props from '../09-shared/props.js';
import { PLANS, CART, LOFT, clipped, fromPath } from './plans.js';

const CFG = {
  cell: PHONE ? 0.09 : 0.075, cellarCell: 0.13,
  ring: 2.0,                         // the chalk ring people drew round it, and never moved
  walk: 1.15,                        // metres a second
  salve: 10,                         // what the salve left on the walls of the lane. 10: only the dried smears. 1 to 9: the answers of 09B
  light: { day: [1.0, 1.0, 0], dusk: [0.62, 0.55, 1], morning: [1.15, 1.25, 0.25] },   // sky, door, lantern
};
const VISITS = [
  { id: 'first', label: 'First sight', caption: '' },
  { id: 'after', label: 'After fire and cold', caption: 'She tries fire on it, then cold.\nBy the next evening…' },
  { id: 'morning', label: 'The morning after', caption: 'They smear the salve on it.\nThen the night.' },
];
const st = createStage({ title: '09A · The granary', exposure: 1.32, background: 0x15130f, env: 0.42 }), { scene, ui } = st;
const day = dayInside(scene), glow = new THREE.PointLight(0xffb87c, 0, 6, 2), torch = new THREE.PointLight(0xffc48a, 0, 5, 2); scene.add(glow, torch); glow.position.set(-2.9, 2.0, 2.1);
{ const l = lantern(); l.position.copy(glow.position).y += 0.15; scene.add(l); }
const skin = createSkin(), planes = roomPlanes(HOUSE), her = figure('her'); scene.add(her.group);
skin.salve(CFG.salve, { age: 60, morning: 1 }); skin.uniforms.uWet.value = 0.52;

// ---------------------------------------------------------------- what stands in the room besides the growth
const houses = {}, bodies = new Map();
function houseOf(P) {
  if (houses[P.id]) return houses[P.id]; const b = P.breaks, holes = [], k = P.hole, w = M.hole.wide / 2, l = M.hole.long / 2;
  if (b) holes.push({ x0: b.x - b.rx, x1: b.x + b.rx, z0: b.z - b.rz, z1: b.z + b.rz, broken: true });
  if (P.id !== 'push' && P.id !== 'lift') holes.push({ x0: k.x - w, x1: k.x + w, z0: k.z - l, z1: k.z + l, joists: false });
  const bins = P.house.rows ? [] : P.house.bins, h = createHouse({ holes, bins, posts: P.house.posts, loft: P.id !== 'shove', cellar: P.id === 'shove' ? 3.3 : 0.6 }); scene.add(h.group); h.extra = [];
  const only = (visits, ...o) => { for (const x of o) { x.userData.visits = visits; h.group.add(x); h.extra.push(x); } };
  // chalk ring, stakes and a pitchfork: the same in every house, so that the growth can be read against them
  const c = b ? [b.x, b.z] : [1.7, -3.2]; const chalk = new THREE.Mesh(new THREE.RingGeometry(CFG.ring - 0.022, CFG.ring + 0.022, 96, 1), new THREE.MeshStandardMaterial({ color: 0xd8d2c2, roughness: 1, transparent: true, opacity: 0.75, polygonOffset: true, polygonOffsetFactor: -4 })); chalk.rotation.x = -Math.PI / 2; chalk.position.set(c[0], 0.006, c[1]); chalk.receiveShadow = true; if (!P.house.rows && P.id !== 'lining' && P.id !== 'shove') only([0, 1, 2], chalk);
  const sticks = bag(woods().old, 71), at = (a, r) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; for (const [a, r, tall] of [[1.05, 1.62, 0.95], [1.75, 1.55, 1.05], [0.35, 1.70, 0.85]]) { const [x, z] = at(a, r); if (Math.abs(x) < 3.2 && fromPath(x, z, P.route) > 0.78) sticks.beam([x, -0.02, z], [x - Math.cos(a) * 0.35, tall, z - Math.sin(a) * 0.35], 0.055, 0.055); }
  { const [x, z] = P.fork || at(1.35, 2.15); sticks.beam([x, 0.25, z], [x + 0.30, 1.62, z + 0.75], 0.034, 0.034); for (const s of [-1, 0, 1]) sticks.beam([x + s * 0.07, 0.25, z], [x + s * 0.09 - 0.05, -0.02 + 0.05, z - 0.16], 0.016, 0.016); } if (P.id !== 'lining' && P.id !== 'shove' && P.id !== 'lift') only([0, 1, 2], sticks.mesh());
  if (P.id === 'push') {
    // boards it has lifted, before it broke through
    const up = bag(woods().plank, 73); for (let i = 0; i < 9; i++) { const x = b.x - b.rx + 0.14 + i * 0.28, k = Math.sin((i + 0.5) / 9 * Math.PI); if (i !== 5) up.beam([x, 0.0, b.z + b.rz + 0.60], [x + 0.03 * Math.sin(i * 3), 0.08 + 0.24 * k, b.z + 0.62 + 0.16 * Math.sin(i * 5)], 0.265, 0.05, { face: [0, 1, 0] }); up.beam([x, 0.0, b.z - b.rz - 0.5], [x, 0.08 + 0.30 * k, b.z - 0.12 + 0.1 * Math.sin(i * 7)], 0.265, 0.05, { face: [0, 1, 0] }); } only([0], up.mesh());
    const flung = bag(woods().plank, 74); for (let i = 0; i < 6; i++) { const a = 0.4 + i * 0.5; flung.beam([b.x + Math.cos(a) * 2.0, 0.05, b.z + Math.sin(a) * 1.7], [b.x + Math.cos(a) * 1.35, 0.55 + 0.2 * Math.sin(i * 3), b.z + Math.sin(a) * 1.05], 0.26, 0.05, { face: [0, 1, 0] }); } only([1, 2], flung.mesh());
  }
  h.move = null;
  if (P.id !== 'lift') { const r = P.route.slice(-3).map(p => [p[0] + 0.12, p[1]]); r.push([lerp(P.look[0], r[2][0], 0.12), lerp(P.look[2], r[2][1], P.end === 'cart' ? 0.35 : 0.30)]); only([2], props.footprints(r, { colour: 0x3a2c20, fade: 0.8 })); }
  if (P.doors) {                                                            // the farmer's path: three old doors, lying on it whatever its height
    const D = [0, 1, 2].map(i => props.leaf({ seed: 14 + i })), cask = new THREE.Group(), under = new THREE.Group(); for (const [g, q] of [[cask, 4], [under, 5]]) { const b = bag(woods().old, q); for (let y = 0; y < 0.93; y += 0.235) for (const s of [-1, 1]) { b.box([-0.27, y, s * 0.255 - 0.015], [0.27, y + 0.226, s * 0.255 + 0.015], { rough: 0.003 }); b.box([s * 0.255 - 0.015, y, -0.24], [s * 0.255 + 0.015, y + 0.226, 0.24], { rough: 0.003 }); } g.add(b.mesh()); } only([0, 1, 2], ...D, cask); only([2], under);
    const lay = (o, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); o.position.copy(A).add(B).multiplyScalar(0.5); o.rotation.set(-Math.asin(d.y / l), Math.atan2(d.x, d.z), 0, 'YXZ'); o.scale.z = l / 1.95; };
    h.move = v => { const y = P.lift[v]; lay(D[1], [-0.80, v ? y : 0.18, 0.52], [-0.10, y, -1.36]); lay(D[0], [-1.22, v ? y : 0.0, 2.42], [-0.82, v ? y : 0.14, 0.54]); if (v) lay(D[2], [-1.40, 0.0, v > 1 ? 4.12 : 3.62], [-1.24, y + 0.03, v > 1 ? 2.46 : 2.30]); else { D[2].position.set(-3.30, 0.98, -1.4); D[2].rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.10, 'YXZ'); D[2].scale.z = 1; } if (v === 2) { cask.position.set(0.30, 0.50, -2.35); under.position.set(0.30, -0.44, -2.35); } else cask.position.set(3.05, 0, 0.98); };
  }
  // small things that say who went down there: his shoes and his feet on the last door, his hands on the edge of the crack
  if (P.doors) { const y = P.lift[2] + 0.044, f = props.footprints([[-0.70, 0.30], [-0.42, -0.45], [-0.16, -1.18]], { colour: 0x33261b, fade: 0.85, y }), a = props.shoe(), b2 = props.shoe(); a.position.set(0.10, y - 0.01, -1.02); b2.position.set(0.24, y - 0.01, -1.10); a.rotation.y = 2.6; b2.rotation.y = 2.95; for (const o of [a, b2]) o.scale.setScalar(1.25); only([2], f, a, b2); }
  if (P.id === 'push') { const g = new THREE.Group(); for (const [z, t] of [[-1.98, 1.35], [-2.30, 1.75]]) { const q = props.handprint(0x201812, 1.25), o = new THREE.Group(); q.rotation.z = t; o.add(q); o.rotation.x = -Math.PI / 2; o.position.set(3.30, 0.014, z); g.add(o); } only([2], g); }
  if (P.row) {                                                              // what it shoves along: always the same things in the same order
    const cart = props.cart(6, false), row = [[props.chest({ lid: 0 }), -2.75, 0.06, 0.05], [props.plough(), -1.35, -0.10, 0.20], [props.quern(), -0.38, 0.05, 0.2], [props.barrel({ seed: 6 }), 0.28, 0.0, 0.4], [props.barrel({ seed: 8, r: 0.30, tall: 0.86 }), 0.92, 0.12, 1.1]]; only([0, 1, 2], ...row.map(q => q[0]), cart);
    const drag = bag(woods().straw, 87); for (const x of [-2.75, -1.6, 0.25, 0.6, 1.0, 1.75, 2.25, 2.95]) drag.box([x, 0.002, -3.4 + 0.3 * Math.sin(x * 5)], [x + 0.035, 0.005, 1.7]); only([2], drag.mesh(false));
    // the cart rests on its front end, as carts do, its tail up toward the room
    cart.rotation.set(0, Math.PI / 2, -CART.lean, 'YXZ');
    h.move = v => { const z = P.row[v]; row.forEach(([o, x, dz, a], i) => { o.position.set(x + (v ? 0.06 * Math.sin(i * 3 + v) : 0), 0, z + dz + (v ? 0.10 * Math.sin(i * 5 + v * 2) : 0)); o.rotation.set(v === 2 && i === 3 ? 0.16 : 0, a + 0.10 * v * Math.sin(i * 4 + v), 0); }); cart.position.set(CART.x, 0.5 * (1 - Math.cos(CART.lean)), CART.z[v] + 0.5 * Math.sin(CART.lean)); };
  }
  if (P.drag) {                                                             // three bins that it takes along when it draws in, and the clean strip they leave
    const g = new THREE.Group(); for (const [i, z] of [-3.18, -1.12, 0.94].entries()) { g.add(bin({ x: -2.72, z, w: 1.44, d: 1.98, h: 1.38, seed: 70 + i })); g.add(grain(-2.72, z, 1.32, 1.86, 0.95 - 0.2 * i, 0.05, 71 + i)); } only([0, 1, 2], g);
    // where the bins stood: their outline in old dust and spilt grain, and the scrapes that lead away from it
    const s = bag(woods().straw, 88), d = bag(woods().beam, 89); for (const z of [-3.18, -1.12, 0.94]) for (const [a, c] of [[[-3.44, z - 0.98], [-3.40, z + 0.98]], [[-2.03, z - 0.98], [-1.99, z + 0.98]], [[-3.44, z - 1.00], [-1.99, z - 0.96]], [[-3.44, z + 0.96], [-1.99, z + 1.00]]]) if (Math.abs(a[1] + 3.92) > 0.3 || a[0] < -3.2) s.box([a[0], 0.002, a[1]], [c[0], 0.005, c[1]], { rough: 0.004 });
    for (let i = 0; i < 26; i++) { const z = -4.12 + i * 0.235 + 0.07 * Math.sin(i * 5), a = -3.30 + 0.5 * Math.abs(Math.sin(i * 3.7)); d.box([a, 0.003, z], [Math.min(-2.02, a + 0.5 + 0.7 * Math.abs(Math.sin(i * 1.9))), 0.005, z + 0.006 + 0.006 * Math.abs(Math.sin(i * 7))]); } only([2], s.mesh(false), d.mesh(false)); h.move = v => { g.position.x = P.drag[v]; };
  }
  if (P.loft) {                                                             // the hay loft along the left wall: on its posts, and hanging by one side
    const g = new THREE.Group(), b = bag(woods().plank, 90), j = bag(woods().beam, 91), W = LOFT.wide; for (let z = LOFT.z0; z < LOFT.z1 - 0.1; z += 0.30) b.box([0, 0, z], [W + 0.05 * Math.sin(z * 9), 0.05, z + 0.29], { rough: 0.006 }); for (const z of [LOFT.z0 + 0.2, -2.6, -0.75, LOFT.z1 - 0.2]) j.box([0, -0.18, z - 0.08], [W - 0.05, 0, z + 0.08]); g.add(b.mesh(), j.mesh()); g.position.set(-3.5, LOFT.y, 0); const posts = bag(woods().beam, 92); for (const z of [LOFT.z0 + 0.2, -2.6, -0.75, LOFT.z1 - 0.2]) posts.box([-3.5 + W - 0.24, 0, z - 0.09], [-3.5 + W - 0.06, LOFT.y - 0.16, z + 0.09]); const props2 = bag(woods().old, 93); props2.beam([-1.30, 0.06, 2.0], [-0.95, 0.06, 0.2], 0.18, 0.18); props2.beam([-1.9, 0.09, 2.3], [-1.05, 0.10, 1.6], 0.17, 0.17); only([0, 1, 2], g); only([0, 1], posts.mesh()); only([2], props2.mesh()); h.move = v => { g.rotation.z = v === 2 ? -Math.atan(LOFT.fall) : v === 1 ? -0.035 : 0; };
  }
  if (P.id === 'lining') { const q = bag(woods().beam, 86); q.box([-0.68, 0, -0.12], [-0.43, HOUSE.h, 0.13]); for (const x of [-0.42, 1.18]) q.box([x - 0.11, 0, 1.24], [x + 0.11, HOUSE.h, 1.46]); q.box([-1.05, 2.24, 1.22], [3.5, 2.46, 1.48]); only([0, 1, 2], q.mesh()); const e = bag(woods().beam, 95); e.box([-1.44, 0, -2.10], [-1.18, HOUSE.h, -1.85]); e.box([-0.06, 0, -2.12], [0.20, HOUSE.h, -1.86]); e.box([-1.9, 2.16, -2.11], [0.7, 2.38, -1.86]); only([0, 1, 2], e.mesh()); }
  if (P.house.rows) {
    const W = 2.5, X = 0.92 + W / 2, tall = 1.38; for (const s of [-1, 1]) for (const [i, z] of [-3.42, -1.42, 0.58].entries()) { const mine = s > 0 && i === 0, o = bin({ x: s * X, z, w: W, d: 1.98, h: tall, seed: 80 + i + s, skip: mine ? 'l' : '' }); only([0, 1, 2], o); if (!(s > 0 && i === 0)) only([0], grain(s * X, z, W - 0.14, 1.84, 0.62 - 0.12 * i, 0.05, 90 + i)); if (mine) { const f = bag(woods().old, 84); for (let y = 0.24; y < tall - 0.05; y += 0.228) f.box([0.90, y, -4.35], [0.94, y + 0.216, -2.5]); f.box([0.90, 0.01, -4.35], [0.94, 0.225, -3.32]); f.box([0.90, 0.01, -2.78], [0.94, 0.225, -2.5]); only([0, 1, 2], f.mesh()); } }
    const p = bag(woods().beam, 85); for (const s of [-1, 1]) for (const z of [-4.41, -2.42, -0.42, 1.57]) p.box([s * 0.92 - 0.08, 0, z - 0.08], [s * 0.92 + 0.08, HOUSE.h, z + 0.08]); for (const z of [-4.41, -2.42, -0.42, 1.57]) p.box([-1.0, 2.12, z - 0.09], [1.0, 2.30, z + 0.09]); only([0, 1, 2], p.mesh());
  }
  return houses[P.id] = h;
}
// how far from the middle of an old wound, bent and frayed: fire licked upward, cold splashed sideways and ran down
const burst = (x, y, z, c, s) => { const a = x - c[0], b = y - c[1], d = z - c[2], w = 0.20 * Math.sin(5.1 * a + 3.3 * d + 1.7 * b) + 0.13 * Math.sin(9.7 * a - 7.1 * b + 4.0 * d) + 0.08 * Math.sin(17 * a + 13 * b); return s > 0 ? Math.hypot(a * (1.15 + 0.35 * b), d * 1.1, b * (b > 0 ? 0.62 : 1.35)) + w * (0.7 + 0.5 * Math.max(0, b)) : Math.hypot(a * 0.72, d * 0.8, b * (b > 0 ? 1.7 : 0.85)) + w * 0.9; };
// she smeared as high as her own arm. Further in, where she could not go, the strokes go on, but no higher than a child can reach
const childhigh = P => { if (P.lift || P.id === 'roof') return P.salve; const r = P.route, L = [0]; for (let i = 1; i < r.length; i++) L.push(L[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); const total = L[L.length - 1]; return (x, y, z) => { const v = P.salve(x, y, z); if (v <= 0) return 0; let d = 99, s = 0; for (let i = 0; i < r.length - 1; i++) { const ux = r[i + 1][0] - r[i][0], uz = r[i + 1][1] - r[i][1], t = clamp(((x - r[i][0]) * ux + (z - r[i][1]) * uz) / (ux * ux + uz * uz)), q = Math.hypot(x - r[i][0] - ux * t, z - r[i][1] - uz * t); if (q < d) { d = q; s = (L[i] + t * (L[i + 1] - L[i])) / total; } } const top = lerp(2.0, 1.22, smooth(0.56, 0.70, s)); return v * ramp(top + 0.07, top - 0.05, y); }; };
function bodyOf(P, visit) {
  const key = `${P.id} ${visit}`; if (bodies.has(key)) return bodies.get(key);
  const f = clipped(P.states[visit]), marks = P.marks?.[visit], g = grow({ f, box: { x0: HOUSE.x0 - 0.75, x1: HOUSE.x1 + 0.75, y0: -0.32, y1: HOUSE.h + 0.45, z0: HOUSE.z0 - 0.35, z1: 4.2 }, cell: CFG.cell, planes, salve: visit === 2 ? childhigh(P) : null, mark: marks ? (x, y, z) => { let m = 0; for (const [c, r, s] of marks) { const k = s * ramp(r, r * 0.2, burst(x, y, z, c, s)); if (Math.abs(k) > Math.abs(m)) m = k; } return m; } : null });
  if (P.breaks) { const b = P.breaks, q = g.attributes.position, e = g.attributes.aEdge; for (let i = 0; i < q.count; i++) if (q.getY(i) < 0.6) e.setX(i, Math.max(e.getX(i), Math.max(ramp(1.25, 0.90, Math.hypot((q.getX(i) - b.x) / b.rx, (q.getZ(i) - b.z) / b.rz)) * ramp(0.6, 0.3, q.getY(i)), q.getY(i) < 0.06 ? ramp(1.7, 1.35, Math.max(Math.abs(q.getX(i) - b.x) / b.rx, Math.abs(q.getZ(i) - b.z) / b.rz)) : 0))); }
  // how much of the floor it stands on
  let n = 0, all = 0, up = 0; for (let x = HOUSE.x0 + 0.1; x < HOUSE.x1; x += 0.2) for (let z = HOUSE.z0 + 0.1; z < HOUSE.z1; z += 0.2) { all++; if (f(x, 0.12, z) < 0) n++; if (f(x, 2.75, z) < 0) up++; } let top = 0; const p = g.attributes.position; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
  const o = { mesh: bodyMesh(g, skin.material), share: n / all, over: up / all, top: Math.min(top, HOUSE.h), f, faces: {} }; o.mesh.visible = false; scene.add(o.mesh); bodies.set(key, o); return o;
}
// to look inside on the third visit the body is cut open: from above at chest height, in the cutaway wherever the lane shows best
const knife = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99), ROOMBOX = { x0: HOUSE.x0 - 0.05, x1: HOUSE.x1 + 0.05, y0: 0, y1: HOUSE.h + 0.3, z0: HOUSE.z0 - 0.05, z1: 4.2 };
function cutOpen(view) { const P = S.plan, b = S.body, c = view === 'above' ? (P.lift ? null : ['y', 1.25]) : view === 'cut' && S.visit === 2 ? P.cut || ['y', 1.75] : null; for (const o of Object.values(b.faces)) o.visible = false; if (!c) { skin.material.clippingPlanes = null; return; } const [axis, at] = c, key = axis + at; if (!b.faces[key]) { b.faces[key] = cutFace(b.f, axis, at, ROOMBOX); scene.add(b.faces[key]); } b.faces[key].visible = true; knife.normal.set(axis === 'x' ? -1 : 0, axis === 'y' ? -1 : 0, axis === 'z' ? -1 : 0); knife.constant = at; skin.material.clippingPlanes = [knife]; }
// the same body below: one coarse piece for the cutaway
const roots = {}; function rootOf(P) { if (roots[P.id]) return roots[P.id]; const b = P.breaks || { x: 2.0, z: -3.3 }, C = HOUSE.cellar, f = (x, y, z) => Math.max(smin(smin(trunk(x, y, z, [b.x, 0.3, b.z], [b.x * 0.8, C, b.z - 0.2], 0.85, 1.15), ball(x, y, z, [b.x * 0.6, C, b.z - 0.5], [2.6, 1.15, 1.5]), 0.7), cover(y - C, Math.hypot(x - b.x, z - b.z) - 2.9, 0.16), 0.5) - relief(x, y, z) * 0.7, C - y, -4.6 - z, Math.abs(x) - 3.5, y + 0.36 - 0.36 * (Math.hypot(x - b.x, z - b.z) < 0.9 ? 1 : 0)); const g = grow({ f, box: { x0: -3.6, x1: 3.6, y0: C - 0.1, y1: 0.05, z0: -4.8, z1: 0.6 }, cell: CFG.cellarCell, planes: [{ n: [0, 1, 0], d: C }, { n: [0, 0, 1], d: -4.6 }] }); const o = bodyMesh(g, skin.material); o.visible = false; scene.add(o); return roots[P.id] = o; }

// ---------------------------------------------------------------- state
const below = new THREE.PointLight(0xffa24e, 0, 2.75, 1.6); scene.add(below);
const S = { plain: false, plan: null, visit: 0, s: 0, going: false, show: false, t: 0, house: null, body: null, sizes: false };
const cutShow = { roof: false, front: false, right: false, loft: false, cellarRight: false, cellarFront: false }, cutLeft = { roof: false, front: false, left: false, loft: false, cellarLeft: false, cellarFront: false }, planShow = { roof: false, ties: false, loft: false };
const ground = P => P.lift ? P.lift[2] + 0.05 : 0;
// her way in. Where the path has risen, the way goes up the first door
const routeOf = P => P.route.map(([x, z]) => [x, P.lift ? ground(P) * smooth(4.2, 2.45, z) : 0, z]);
function viewsOf(P, v) {
  const r = P.route, a = P.look, y = ground(P), mouth = r[r.length - 4] || r[2], hole = [P.hole.x, y ? y - 0.2 : P.end === 'cart' ? 0.36 : 0.05, P.end === 'cart' ? 2.5 : P.hole.z];
  return {
    door: { label: 'From the door', from: v === 2 && !S.plain && P.door?.from || [-1.40, 1.95, 6.0], at: v === 2 && !S.plain && P.door?.at || [-0.15, 1.02, -1.2], fov: 52, wide: 4.4, show: { front: !!(v === 2 && !S.plain && P.door?.front) } },
    ...(v === 2 ? { walk: { label: 'Walk in', route: routeOf(P), eye: P.eye || (y ? 1.45 : 1.72), back: 1.85, fov: 62, start: 0 }, end: { label: 'What she finds', from: P.endFrom || [r[r.length - 1][0] - 0.1, 1.62 + 0.92 * y, r[r.length - 1][1] + 0.9], at: hole, fov: 54, wide: 1.5 } } : {}),
    cut: { label: 'Cutaway', from: P.fromLeft ? [-9.4, 6.2, 11.0] : [9.8, 6.4, 10.6], at: [0.1, -0.75, -0.9], fov: 36, wide: 10.4, off: true, show: P.fromLeft ? cutLeft : cutShow, free: 3 },
    above: { label: 'From above', from: [0.01, 16.5, -0.1], at: [0, 0, -0.6], fov: 36, wide: 9.3, off: true, show: planShow, free: 3 },
  };
}
function apply() {
  const P = S.plan, h = houseOf(P); if (S.house && S.house !== h) S.house.group.visible = false; if (S.body) { S.body.mesh.visible = false; for (const o of Object.values(S.body.faces)) o.visible = false; } for (const r of Object.values(roots)) r.visible = false;
  S.house = h; h.group.visible = true; for (const o of h.extra) o.visible = o.userData.visits.includes(S.visit); S.body = bodyOf(P, S.visit); S.body.mesh.visible = true; moveHouse(P, h);
  const [sky, door, warm] = Object.values(CFG.light)[S.visit]; day.hemi.intensity = 1.25 * sky; day.top.intensity = 1.1 * sky; day.door.intensity = 260 * door; day.door.color.set(S.visit === 1 ? 0xf0d2b0 : 0xdfe8f5); glow.intensity = 6.5 * warm; S.s = 0; S.going = false;
  st.setViews(viewsOf(P, S.visit), 'door'); say(); person(); sizes(); st.fresh();
}
// in one of the plans the house itself gives way
function moveHouse(P, h) { const out = (h.move?.(S.visit), P.id === 'push') ? [[0, 0, 0], [0.045, 0.02, 0.01], [0.06, 0.16, 0.34]][S.visit] : [0, 0, 0], { right, back, bins } = h.part; if (back) { back.rotation.x = -out[0]; back.position.z = -out[0] * 1.2; } if (right) { right.rotation.z = -out[1]; right.position.x = out[2] + out[1] * 0.2; right.position.y = out[1] * HOUSE.x1 * 0.98; } if (bins && P.id === 'push') { bins.position.set(S.visit ? 0.10 : 0, 0, S.visit ? -0.12 : 0); bins.rotation.y = S.visit ? 0.05 : 0; } }
function person() {
  const P = S.plan, view = st.look.name; her.group.visible = true; torch.intensity = 0; below.position.set(P.hole.x + 0.25, -2.55, P.hole.z + 0.2); below.intensity = S.visit === 2 ? 9 : 0; if (P.lift && S.visit === 2) { below.position.set(P.hole.x, 0.62, P.hole.z); below.intensity = 2.6; }
  if (S.visit === 2 && (view === 'walk' || view === 'end' || view === 'cut' || view === 'above')) {
    const r = routeOf(P), L = st.length(r), s = view === 'walk' ? S.s : L * 0.985, p = st.spot(r, Math.min(s, L)), q = st.spot(r, Math.min(L, s) + 0.12), yaw = Math.atan2(q.x - p.x, q.z - p.z), at = [p.x, p.y, p.z], done = smooth(L - 0.55, L - 0.02, s), face = Math.atan2(P.look[0] - p.x, P.look[2] - p.z), low = P.id === 'roof' ? 0.12 : P.lift ? 0.25 * smooth(3.0, 1.0, p.z) : 0, w = walk(her.H, at, yaw, s / 0.62, { low }), k = kneel(her.H, at, face, { hands: [null, [lerp(p.x, P.look[0], 0.55), p.y + 0.42, lerp(p.z, P.look[2], 0.55)]] });
    her.pose(done > 0 ? blend(w, k, done) : w); torch.position.set(p.x + 0.1, p.y + 1.55, p.z + 0.15); torch.intensity = view === 'above' ? 0 : 3.2; her.group.visible = view !== 'end';
    if (view === 'end') torch.position.set(...(P.torch || [P.look[0] + (P.hole.x > 3 ? -0.4 : 0.2), 1.4 + ground(P), P.look[2] + 0.7]));
  } else { const last = S.visit === 2 && !S.plain, { from, at: to, side = -1 } = last ? P.door : { from: [-1.40, 1.95, 6.0], at: [-0.15, 1.02, -1.2] };
    // she stands to one side of the picture, in front of the camera, and looks where it looks
    const a = Math.atan2(to[0] - from[0], to[2] - from[2]) - side * (last && P.row ? 0.26 : 0.37), at = [from[0] + 2.45 * Math.sin(a), 0, from[2] + 2.45 * Math.cos(a)]; if (last && P.lift) at[1] = ground(P) * smooth(4.2, 2.45, at[2]); her.pose(stand(her.H, at, Math.atan2(to[0] - at[0], to[2] - at[2]), { breathe: 0 }));
    if (last) { const r = P.route, i = Math.max(0, r.length - 4); torch.position.set(lerp(r[i][0], r[i + 1][0], 0.5), 1.9 + ground(P), lerp(r[i][1], r[i + 1][1], 0.5)); torch.intensity = P.row ? 13 : P.id === 'roof' ? 5 : 2.4; if (P.row) torch.position.set(1.0, 2.25, 3.62); if (P.id === 'roof') torch.position.y = 1.05; } }
}
function sizes() {
  const P = S.plan, words = [], list = [], v = st.look.name, r = P.route, m = x => `${x.toFixed(2)} m`;
  if (S.visit === 2 && (v === 'cut' || v === 'above')) words.push([[P.hole.x, 0.5 + ground(P), P.hole.z], 'He went down here']);
  if (v === 'above') { words.push([[-1.55, 0.2, 5.2], 'door']); if (S.sizes) { list.push([[-3.5, 0.1, 4.95], [3.5, 0.1, 4.95], m(7)], [[3.95, 0.1, -4.5], [3.95, 0.1, 4.5], m(9)]); if (S.visit === 2) { const i = r.length - 3, a = r[i], b = r[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, w = P.wide || M.lane.wide; list.push([[a[0] - nx * w / 2, 2.4, a[1] - nz * w / 2], [a[0] + nx * w / 2, 2.4, a[1] + nz * w / 2], m(w)]); } } }
  if (v === 'cut' && S.sizes) list.push([[3.6, 0, 4.4], [3.6, HOUSE.h, 4.4], m(HOUSE.h)], [[3.6, HOUSE.cellar, 0.5], [3.6, -0.36, 0.5], `cellar ${m(-0.36 - HOUSE.cellar)}`], [[-3.4, 0.03, 4.7], [3.4, 0.03, 4.7], m(7)]);
  st.label({ sizes: list, words });
}
st.onView((n, v) => { if (!S.house) return; S.house.show(v.show || {}); rootOf(S.plan).visible = n === 'cut'; cutOpen(n); if (n === 'walk') { S.s = 0; S.going = !AUTO; } else S.going = false; day.door.castShadow = !v.off; day.door.intensity = 260 * Object.values(CFG.light)[S.visit][1] * (n === 'walk' || n === 'end' ? 0.5 : 1); walkSlider?.el.closest('label').toggleAttribute('hidden', n !== 'walk'); person(); sizes(); st.fresh(); });

// ---------------------------------------------------------------- panel
const pickPlan = ui.pick({ name: 'plan', label: 'How it takes the house', columns: 2, small: true, options: PLANS.map(p => ({ id: p.id, label: p.name })), onPick: id => { S.plan = PLANS.find(p => p.id === id); stopShow(); apply(); } });
const pickVisit = ui.pick({ name: 'visit', label: 'Which visit', options: VISITS, value: 'first', onPick: id => { stopShow(); const v = VISITS.findIndex(x => x.id === id), forward = v > S.visit; const go = () => { S.visit = v; apply(); }; if (forward) st.between(VISITS[v].caption, go); else go(); } });
let walkSlider = null; walkSlider = ui.slider({ name: 'walk', left: 'Door', right: 'End of the lane', value: 0, title: 'How far she has walked', onInput: v => { S.going = false; S.s = v / 100 * laneLength(); st.look.s = S.s; person(); } });
const acts = ui.buttons([{ name: 'play', label: 'Play all three visits', strong: true, onClick: () => { sound.wake(); startShow(); } }, { name: 'sizes', label: 'Sizes', onClick: b => { S.sizes = !S.sizes; b.setAttribute('aria-pressed', String(S.sizes)); sizes(); } }]);
const status = ui.status(), idea = ui.text(''), now = ui.text('This visit'), lane = ui.text('The lane'), good = ui.text('What speaks for it'), bad = ui.text('What speaks against it'), cost = ui.text('What it costs');
const laneLength = () => st.length(routeOf(S.plan));
function say() {
  const P = S.plan, b = S.body, pc = Math.round(b.share * 100); status(P.id === 'roof' && S.visit ? `It hangs over ${Math.round(b.over * 100)}% of the room.` : `It covers ${pc}% of the floor and stands ${b.top.toFixed(1)} m high.`); idea(P.idea); now(P.text[S.visit]);
  lane(`${P.lane}. ${P.wide.toFixed(2)} m wide, ${P.high}.` + (S.visit < 2 ? '' : ' Every few seconds a shiver runs along it toward her, with a knock from below: he is at it already.' + (P.lift || P.id === 'roof' || P.id === 'drag' || P.id === 'loft' ? '' : ' Near the end the smears are no higher than a child can reach.'))); good(P.good || ''); bad(P.bad || ''); cost(P.cost || '');
}
// first sight, the evening, the morning, and in along the lane
const SHOW = [[0, 'door', 3.2], [1, 'door', 3.6], [2, 'door', 3.0], [2, 'walk', 99]];
function startShow() { S.show = true; S.step = -1; S.t = 0; next(); acts.play.setAttribute('aria-pressed', 'true'); }
function stopShow() { S.show = false; acts?.play.setAttribute('aria-pressed', 'false'); }
function next() { S.step++; const s = SHOW[S.step]; if (!s) return stopShow(); const go = () => { if (S.visit !== s[0] || S.step === 0) { S.visit = s[0]; pickVisit.set(VISITS[S.visit].id, true); apply(); } st.view(s[1]); }; S.t = s[2]; if (S.step && s[0] !== SHOW[S.step - 1][0]) { S.t += 2.6; st.between(VISITS[s[0]].caption, go); } else go(); }
st.onTick((dt, t) => {
  skin.update(t); skin.setAgitation(0.12 + 0.06 * S.visit); glow.intensity = 6.5 * Object.values(CFG.light)[S.visit][2] * (1 + 0.05 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 14.7));
  // his blows can be felt up here
  if (S.visit === 2) { const T = 5.2, u = t % T, was = (t - dt) % T; if (u < was && (st.look.name === 'walk' || st.look.name === 'end' || st.look.name === 'door')) { sound.tone?.({ f: 78, to: 42, d: 0.32, g: 0.30, pure: true }); sound.tone?.({ f: 300, to: 120, d: 0.10, g: 0.05, q: 2 }); } skin.uniforms.uWound.value.set(S.plan.hole.x, -0.2, S.plan.hole.z); skin.uniforms.uWave.value = u * 3.2; skin.uniforms.uWaveAmt.value = 0.85 * smooth(0, 0.15, u) * (1 - smooth(1.6, 2.6, u)); } else skin.uniforms.uWaveAmt.value = 0;
  if (S.show && (S.t -= dt) <= 0) next();
  if (S.going && st.look.name === 'walk') { const L = laneLength(); S.s = Math.min(L, S.s + CFG.walk * dt * (S.s > L - 0.5 ? 0.5 : 1)); st.look.s = S.s; if (!walkSlider.held()) walkSlider.set(S.s / L * 100, true); if (S.s >= L) { S.going = false; if (S.show) { S.t = 2.2; S.show = 'end'; } else st.view('end'); } person(); }
  if (S.show === 'end' && S.t <= 0.05) { stopShow(); st.view('end'); }
});
document.body.addEventListener('pointerdown', () => sound.wake(), { once: true });
pickPlan.set(PLANS.some(p => p.id === Q.get('plan')) ? Q.get('plan') : PLANS[0].id); if (Q.get('visit')) pickVisit.set(Q.get('visit'));
st.start();
Object.assign(window.__page, { P: PLANS, S2: S, walk(d) { S.s = st.look.s = d < 1 ? d * laneLength() : d; person(); __page.step(0.05); }, go(plan, visit, view) { S.visit = visit; S.plan = PLANS.find(p => p.id === plan); pickPlan.set(plan, true); pickVisit.set(VISITS[visit].id, true); apply(); if (view) st.view(view); __page.step(0.05); return st.look.name; } });
