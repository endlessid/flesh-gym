// The Flesh, 09C, way 3: the root chute. A plank slide beside the wall, by which the farm tips its turnips into the cellar.
import { THREE, M, CELLAR, createSite } from './build.js';
import { foot, smeared, smin, smax, ramp, sin, len2 } from './growth.js';
import { ash, paint, scrape, rgba } from './paint.js';
import { turnips, drape, shine } from './things.js';
import { bucket } from '../09-shared/props.js';
import { OPENING } from './sizes.js';
import { sequence, go, waits, strikes, kneel, smooth, lerp, mix3, HER, RIGHT, LEFT } from './poses.js';

const WALL = -0.62, WIDE = OPENING.chute.w, HIGH = OPENING.chute.d, LONG = OPENING.chute.long, SLOPE = 48 * Math.PI / 180, T = 0.04;   // inside, and how it lies
const D = [Math.cos(SLOPE), -Math.sin(SLOPE)], N = [Math.sin(SLOPE), Math.cos(SLOPE)], P0 = [0.20, 0.40], Z = WALL + 0.02 + T + WIDE / 2;
const on = (s, n = 0, z = Z) => [P0[0] + D[0] * s + N[0] * n, P0[1] + D[1] * s + N[1] * n, z];     // a place on the slide: s metres down it, n above it
const HOLE = { x0: 0.46, x1: 1.24, z0: WALL, z1: Z + WIDE / 2 + T }, ROOM = { x0: -2.5, x1: 2.5, z0: WALL, z1: 2.0 };
const roomy = (x, y, z, k) => { const yy = Math.max(0, y); return Math.max(Math.min(Math.max(z - 0.46 - k, x - 0.2), len2(x + 0.02, z - 0.10) - M.lane.end / 2 - k * 0.6, Math.max(z - (HOLE.z1 + 0.02) - k, x - 0.98 - k)) - 0.12 * yy, -0.15 - y); };

const GROWTH = {
  night: { room: ROOM, shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.35 - 0.15 * sin(1.5 * z), smin(1.98 + 0.12 * y - x, 1.35 + 0.10 * y - z, 0.5), 0.4), y) : foot(smin(smax(x + 0.95 + 0.10 * sin(2 * y), z - 1.4, 0.4), 9, 0.1), y - CELLAR) },
  morning: { room: ROOM, breaks: [{ x0: -1.9, x1: 0.2, z0: 1.15, z1: 9 }], free: (x, y, z) => roomy(x, y, z, 0), shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.72 - 0.15 * sin(1.3 * z), -roomy(x, y, z, 0.08), 0.45), y, 0.14) : foot(x + 0.30 + 0.12 * sin(2.1 * y + z) + 0.10 * (y + 2), y - CELLAR, 0.3), salve: (x, y, z) => y < 0 ? 0 : 0.85 * smeared(y) * ramp(2.0, 1.2, x) * ramp(-0.4, 0.2, sin(1.9 * x + 1.7 * z + y)) },
};
// the heap under its end. How high the turnips lie at x, z
const heap = (x, z) => CELLAR + Math.max(0, Math.min(1.12, 1.16 - 0.80 * Math.max(0, len2((x - 2.25) * 1.0, (z + 0.35) * 0.75) - 0.15)) - 0.05);

function build() {
  const s = createSite({ seed: 9, cut: 0.30 }), when = (m, ...o) => s.put(m, ...o);
  s.floor({ z: [WALL, 2.0], joints: [WALL, HOLE.z1], holes: [HOLE], bay: [HOLE.x0 - 0.02, HOLE.x1 + 0.02], joists: [-2.3, -1.4, -0.5, 0.34, 1.36, 2.25] }).cellar({ back: WALL, z: [WALL, 2.0] }).logs({ axis: 'x', at: WALL, from: -2.5, to: 2.8 }).logs({ axis: 'z', at: 2.5, from: WALL, to: 2 }).ties([-1.75, 0.75], { z: [WALL, 2.0] });
  const plank = (where, a, b, n, z0, z1, thick, shade) => s.beam('old', on(a, n, (z0 + z1) / 2), on(b, n, (z0 + z1) / 2), z1 - z0 - 0.004, thick, { face: [N[0], N[1], 0], rough: 0.003, shade }, where), z0 = Z - WIDE / 2, z1 = Z + WIDE / 2;
  plank('both', 0, LONG, -T / 2, z0 - T, Z, T, 1.10); plank('whole', 0, LONG, -T / 2, Z, z1 + T, T, 1.05);                      // what one slides on
  plank('both', 0.02, 1.25, HIGH + T / 2, z0 - T, Z, T, 0.92); plank('whole', 0.02, 1.25, HIGH + T / 2, Z, z1 + T, T, 0.86);     // a cover, until it is through the floor
  for (const [n, k] of [[HIGH * 0.25, 0.95], [HIGH * 0.75, 0.84]]) { const side = (where, z, sh) => s.beam('old', on(0.01, n, z), on(LONG - 0.02, n, z), T, HIGH / 2 - 0.004, { face: [N[0], N[1], 0], rough: 0.003, shade: sh }, where); side('both', z0 - T / 2, k); side('whole', z1 + T / 2, k); }
  for (let a = 0.42; a < LONG - 0.1; a += 0.30) for (const [where, z] of [['both', z0 + 0.016], ['whole', z1 - 0.016]]) s.beam('beam', on(a, 0.01, z), on(a, 0.13, z), 0.032, 0.035, { face: [D[0], D[1], 0], rough: 0.002, shade: 1.2 }, where);     // cleats
  for (const [w, za, zb] of [['both', z0 - T, Z], ['whole', Z, z1 + T]]) for (const [a, b] of [[0.0, 0.19], [0.195, 0.375]]) s.wood('old', 'z', [P0[0] - 0.055, P0[0] - 0.015], [a, b], [za, zb], { front: w === 'whole', at: 9 });                     // the boards under its lip
  for (const z of [z0 - T / 2, z1 + T / 2]) { const e = on(LONG - 0.22, -T); s.beam('beam', [e[0], CELLAR, z], [e[0], e[1], z], 0.09, 0.09, {}, z > Z ? 'whole' : 'both'); } { const e = on(LONG - 0.22, -T - 0.045); s.beam('beam', [e[0], e[1], z0 - 0.10], [e[0], e[1], Z], 0.09, 0.09, {}, 'both'); s.beam('beam', [e[0], e[1], Z], [e[0], e[1], z1 + 0.10], 0.09, 0.09, {}, 'whole'); }
  // the flap over its mouth, thrown open against the wall
  const lip = on(0.02, HIGH + T), up = [lip[0] + 0.10, lip[1] + 0.40]; for (const [w, za, zb] of [['both', z0 - T, z0 + WIDE / 3 - 0.02], ['both', z0 + WIDE / 3 - 0.02, z0 + WIDE * 0.70], ['both', z0 + WIDE * 0.70, z1 + T]]) s.beam('old', [lip[0], lip[1], (za + zb) / 2], [up[0], up[1], (za + zb) / 2], zb - za - 0.006, 0.026, { face: [-1, 0.25, 0], shade: 1.0 + 0.1 * s.r() }, w); for (const k of [0.25, 0.78]) s.beam('beam', [lerp(lip[0], up[0], k) - 0.02, lerp(lip[1], up[1], k), z0 - T + 0.02], [lerp(lip[0], up[0], k) - 0.02, lerp(lip[1], up[1], k), z1 + T - 0.02], 0.05, 0.022, { face: [-1, 0.25, 0] });
  // worn smooth down the middle by a hundred years of turnips, and two fresh lines from his heels
  const shiny = (w, half) => { const q = paint(w, LONG, (g, W, L) => { const mid = WIDE / 2, k = g.createLinearGradient(0, 0, WIDE, 0); k.addColorStop(0, rgba([222, 176, 116], 0)); k.addColorStop(0.24, rgba([226, 182, 122], 0.35)); k.addColorStop(0.5, rgba([240, 204, 148], 0.80)); k.addColorStop(0.76, rgba([226, 182, 122], 0.35)); k.addColorStop(1, rgba([222, 176, 116], 0)); g.fillStyle = k; g.fillRect(0, 0, WIDE, L); for (const e of [-1, 1]) { scrape(g, [mid + e * 0.066, 0.30], [mid + e * 0.060, L - 0.05], 0.021, { colour: [96, 62, 36], alpha: 0.85, seed: 5 + e, wander: 0.004 }); scrape(g, [mid + e * 0.075, 0.34], [mid + e * 0.070, L * 0.8], 0.007, { colour: [255, 236, 200], alpha: 0.9, seed: 8 + e, wander: 0.003 }); } }, { px: 300, roughness: 0.32, on: 'back', lift: 0 }); q.matrixAutoUpdate = false; const c = on(LONG / 2, 0.003, z0 + w / 2); q.matrix.makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-D[0], -D[1], 0), new THREE.Vector3(N[0], N[1], 0)).setPosition(...c); return q; };
  s.add('whole', shiny(WIDE, false)); s.add('half', shiny(WIDE / 2, true));
  // the sack he sat on
  s.add('both', drape([[P0[0] - 0.075, 0.19], [P0[0] - 0.072, 0.31], [P0[0] - 0.045, 0.422], on(0.03, 0.022), on(0.12, 0.014), on(0.23, 0.012)], Z, 0.30, 0xa88a5c));
  // turnips: the heap below, and those that never went in
  const spots = (lo, hi) => { const L = [], d = 0.112; for (let x = 0.88, i = 0; x < 2.46; x += d * 0.88, i++) for (let z = lo + (i % 2) * d / 2; z < hi; z += d) if (heap(x, z) > CELLAR + 0.03) L.push([x + 0.085 * (s.r() - 0.5), heap(x, z) + 0.012 + 0.045 * s.r(), z + 0.085 * (s.r() - 0.5)]); for (let i = L.length >> 2; i--;) { const x = 0.95 + 1.45 * s.r(), z = lo + (hi - lo) * s.r(), h = heap(x, z); if (h > CELLAR + 0.12) L.push([x, h + 0.055, z]); } return L; }, back = spots(WALL + 0.06, 0.27), fore = spots(0.30, 1.6); s.add('both', turnips(back.length, i => back[i], 4)); s.add('whole', turnips(fore.length, i => fore[i], 6));
  for (const [w, a, b] of [['both', WALL, 0.28], ['whole', 0.28, 1.7]]) { const g = new THREE.PlaneGeometry(1.6, b - a, 20, 10), p = g.attributes.position; g.rotateX(-Math.PI / 2); g.translate(1.70, 0, (a + b) / 2); for (let i = 0; i < p.count; i++) p.setY(i, heap(p.getX(i), p.getZ(i)) - 0.015); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5a4433, roughness: 1 })); o.receiveShadow = true; s.add(w, o); }
  { const P = new THREE.Shape(); P.moveTo(0.80, CELLAR); for (let x = 0.80; x <= 2.5; x += 0.05) P.lineTo(x, heap(x, 0.27) - 0.01); P.lineTo(2.5, CELLAR); const f = new THREE.Mesh(new THREE.ShapeGeometry(P), new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 1 })); f.position.z = 0.275; const L = []; for (let x = 0.9, i = 0; x < 2.48; x += 0.10, i++) for (let y = CELLAR + 0.04 + (i % 2) * 0.05; y < heap(x, 0.27) - 0.02; y += 0.105) L.push([x + 0.04 * (s.r() - 0.5), y + 0.03 * (s.r() - 0.5), 0.262 + 0.02 * s.r()]); for (let x = 0.86; x < 2.47; x += 0.075) L.push([x, heap(x, 0.27) - 0.02 + 0.03 * s.r(), 0.262 + 0.02 * s.r()]); s.add('half', f, turnips(L.length, i => L[i], 21)); }
  const few = [[0.02, -0.05], [-0.10, -0.50], [-0.26, -0.36], [0.33, 0.02], [-0.02, -0.40], [-0.44, -0.52], [0.10, 0.12]]; s.add('both', turnips(few.length, i => [few[i][0], 0.045, few[i][1]], 12, 1.05)); { const b = bucket(); b.position.set(-0.62, 0, -0.42); b.scale.setScalar(1.12); s.add('both', b, turnips(5, i => [-0.62 + 0.07 * Math.cos(i * 2), 0.27 + 0.02 * (i % 2), -0.42 + 0.07 * Math.sin(i * 2)], 15)); }
  const strew = (moments, steps) => ash(s, moments, { x: [-2.5, 1.0], z: [WALL + 0.02, 0.95], holes: [{ x0: P0[0] - 0.06, x1: 2, z0: WALL, z1: HOLE.z1 }], bay: [HOLE.x0 - 0.02, HOLE.x1 + 0.02], steps, seed: 11 }); strew(['night'], [[-2.45, 0.05], [-2.1, 0.04]]); strew(['morning', 'back'], [[-2.45, 0.05], [-1.2, 0.02], [-0.45, -0.12], [-0.10, -0.34]]);
  const a = on(0.05, 0.05), b = on(0.05, HIGH - 0.02); when(['morning', 'back'], shine([a[0], a[1], z0 + 0.03], [a[0], a[1], z1 - 0.03], 0.42, { strong: 0.16, lean: [-0.22, 0] }));
  return s;
}

// on his back, feet first, the lantern on his lap. s: how far down the slide his seat is
const lies = (s, k = 1) => ({ hip: on(s, 0.105), yaw: RIGHT, lean: lerp(0.10, -(Math.PI / 2 - SLOPE) - 0.02, k), head: [0, lerp(0.2, 0.42, k)], hands: [on(s + 0.10, 0.24, Z + 0.10), on(s + 0.10, 0.24, Z - 0.10)], feet: [on(s + 0.62, 0.07, Z + 0.075), on(s + 0.60, 0.07, Z - 0.075)], knee: [0.1, 1, 0.2], elbow: [0.35, -0.6, -0.8], empty: true, lamp: on(s + 0.22, 0.30, Z + 0.02), loose: true });
const lands = (x, y, k = 0) => ({ hip: [x, y + 0.13, Z + 0.02], yaw: RIGHT, lean: lerp(-0.45, 0.25, k), head: [0, 0.15], hands: [[x - 0.12, y + 0.02 + 0.2 * k, Z + 0.30], [x - 0.16, y + 0.04 + 0.2 * k, Z - 0.14]], feet: [[x + 0.40, heap(x + 0.40, Z) + 0.10, Z + 0.10], [x + 0.36, heap(x + 0.36, Z) + 0.12, Z - 0.08]], knee: [0.2, 1, 0.3], empty: true, lamp: [x - 0.02, y + 0.36, Z + 0.30], loose: true });
const END = on(LONG + 0.05, 0.10), DROP = [2.02, heap(2.02, Z)];
const DOWN = sequence([
  { d: 1.6, mix: 0, f: go([[-2.1, 0, 0.04], [-0.75, 0, 0.0], [-0.14, 0, Z + 0.08]], {}) },
  { d: 1.0, mix: 0.45, f: k => { const p = lies(0.02 + 0.10 * k, 0.15 + 0.2 * k); p.feet = [mix3([P0[0] - 0.02, 0.42, Z + 0.10], on(0.58, 0.07, Z + 0.075), smooth(0.05, 0.5, k)), mix3([P0[0] - 0.18, 0.05, Z - 0.02], on(0.55, 0.07, Z - 0.075), smooth(0.35, 0.95, k))]; p.hands = [on(0.02, 0.10, Z + 0.21), on(0.02, 0.10, Z - 0.20)]; p.lamp = on(0.40, 0.33, Z + 0.02); return p; } },
  { d: 0.7, mix: 0.3, f: k => lies(lerp(0.12, 0.42, k * k), 0.35 + 0.65 * smooth(0, 0.9, k)) },
  { d: 0.95, mix: 0.05, f: k => lies(lerp(0.42, LONG - 0.02, 0.35 * k + 0.65 * k * k), 1), cue: ({ sound }) => { sound.tone({ f: 900, to: 2400, d: 0.9, g: 0.10, q: 1.2, rise: 0.15 }); } },
  { d: 0.75, mix: 0.16, f: k => { const t = smooth(0, 0.35, k), p = lands(lerp(END[0], DROP[0], t), lerp(END[1] - 0.10, DROP[1], t * t), smooth(0.45, 1, k)); return p; }, cue: ({ sound, shake }) => { sound.knock(0.9); sound.rattle(0.9); shake(0.012); } },
  { d: 1.1, mix: 0.5, f: waits([0.98, CELLAR, Z + 0.32], LEFT) },
  { d: 0.9, mix: 0.3, f: go([[0.95, CELLAR, Z + 0.32], [0.34, CELLAR, Z + 0.26]], {}) },
]);
// on his belly, head first, pushing with his toes against the cleats, one after the other
const worms = (s, ph) => { const a = 0.07 * Math.sin(ph), b = 0.07 * Math.sin(ph + Math.PI); return { hip: on(s, 0.105, Z + 0.012 * Math.sin(ph)), yaw: LEFT, lean: Math.PI / 2 - SLOPE + 0.02, head: [0, -0.55], hands: [on(s - 0.72 - a, 0.09, Z - 0.13), on(s - 0.72 - b, 0.09, Z + 0.13)], feet: [on(s + 0.50 - b, 0.06, Z - 0.12), on(s + 0.50 - a, 0.06, Z + 0.12)], knee: [1, -0.2, 0.35], elbow: [0.7, -0.4, -0.6], empty: true, lamp: on(s + 0.86, 0.26, Z + 0.02) }; };
const UP = sequence([
  { d: 1.0, mix: 0, f: go([[0.34, CELLAR, Z + 0.26], [0.98, CELLAR, Z + 0.24]], {}) },
  { d: 1.0, mix: 0.4, f: k => { const x = lerp(1.25, 2.02, k), y = heap(x, Z); return { hip: [x, y + 0.42, Z + 0.04], yaw: RIGHT, lean: 0.75, head: [0, -0.4], hands: [[x + 0.42, heap(x + 0.42, Z) + 0.12, Z + 0.18], [x + 0.46, heap(x + 0.46, Z) + 0.12, Z - 0.12]], feet: [[x - 0.10 + 0.12 * Math.sin(k * 9), y - 0.02, Z + 0.12], [x - 0.10 - 0.12 * Math.sin(k * 9), y - 0.02, Z - 0.05]], empty: true, lamp: [x - 0.24, Math.max(CELLAR + 0.215, y + 0.22), Z + 0.20] }; }, cue: ({ sound }) => sound.rattle(0.5) },
  { d: 0.8, mix: 0.55, f: k => { const p = worms(LONG + lerp(0.12, -0.10, k), k * 3), x = 2.06; p.feet = [[x + 0.02, heap(x, Z) + 0.08, Z - 0.10], [x - 0.12, heap(x - 0.1, Z) + 0.08, Z + 0.10]].map((q, i) => mix3(q, p.feet[i], smooth(0.7, 1, k))); return p; } },
  { d: 3.6, mix: 0.2, f: k => worms(lerp(LONG - 0.10, 0.36, k + 0.018 * Math.sin(k * 6 * Math.PI)), 3 + k * 6 * Math.PI), cue: ({ sound }) => sound.creak(0.3) },
  { d: 0.9, mix: 0.4, f: k => ({ hip: mix3(on(0.10, 0.18), [P0[0] - 0.12, 0.62, Z + 0.02], k), yaw: LEFT, lean: lerp(0.95, 0.55, k), head: [0, -0.1], hands: [[P0[0] - 0.12, 0.36, Z - 0.24], [P0[0] - 0.12, 0.36, Z + 0.24]], feet: [mix3(on(0.60, 0.06, Z - 0.10), on(0.20, 0.10, Z - 0.10), k), mix3(on(0.55, 0.06, Z + 0.10), [P0[0] - 0.20, 0.06, Z + 0.12], smooth(0.3, 1, k))], knee: [0.6, 0.4, 0.8], empty: true, lamp: mix3(on(0.75, 0.24, Z), [P0[0] - 0.20, 0.42, Z + 0.34], k) }) },
  { d: 1.4, mix: 0.45, f: go([[-0.18, 0, Z + 0.10], [-1.7, 0, 0.03]], {}) },
]);

export default {
  id: 'chute', name: 'The root chute', build, growth: GROWTH, saw: Z, down: DOWN, up: UP,
  busy: strikes([0.34, CELLAR, Z + 0.14], LEFT, [-0.20, CELLAR + 0.92, Z], 2.8),
  her: { finds: () => kneel(HER, [-0.42, 0, 0.42], RIGHT + 0.75, { lean: 0.45, hands: [null, [0.10, 0.44, -0.10]] }), cut: () => kneel(HER, [-0.62, 0, -0.05], RIGHT, { lean: 0.30, hands: [[-0.16, 0.50, 0.06], [0.10, 0.44, -0.40]] }) },
  views: { finds: { from: [-2.0, 1.86, -0.02], at: [0.30, 0.42, -0.26] }, closer: { from: [-0.12, 1.52, -0.22], at: [0.42, 0.26, Z + 0.01] }, below: { from: [2.42, CELLAR + 1.45, 0.95], at: [1.22, -1.80, -0.40], fov: 62 } },
  light: { at: on(0.95, 0.22), strong: 3.0, reach: 2.6, below: { at: on(1.35, 0.55, Z + 0.2), strong: 5, reach: 4 } },
  path: [{ points: [[-2.3, 0.75, 0.0], [-0.45, 0.80, 0.0], on(0.02, 0.22, -0.1), on(0.6, 0.16, -0.1), on(LONG, 0.16, -0.1), [1.98, -2.02, -0.1], [1.30, -2.55, 0.0], [0.72, -2.62, 0.0]] }],
  sizes: { lines: [[on(0, HIGH + 0.10, z0of()), on(0, HIGH + 0.10, z0of() + WIDE), `${WIDE.toFixed(2)} m`], [on(-0.02, 0, z0of() + WIDE + 0.09), on(-0.02, HIGH, z0of() + WIDE + 0.09), `${HIGH.toFixed(2)} m`]], hole: { ...OPENING.chute, name: 'Chute', from: 'looking down it' } },
  status: ['He can come back this way.', 'good'],
  idea: 'The farm tips its turnips down a plank slide beside the wall. He sat on a sack and went after them.',
  sees: 'A wooden mouth beside the wall, its flap thrown open, light at the far end. The slide is worn smooth, with two fresh lines down it from his heels, and a sack still hangs over the edge.',
  was: 'Getting roots into the cellar without carrying them. Every child on the farm has been told not to play on it.',
  follow: 'It is 0.34 m wide and 0.32 m high inside, and 2.6 m long. She would stick at the shoulders.',
  back: 'Yes, but slowly: on his belly, his toes against the cleats at the sides. That takes him far longer than going down.',
  good: 'It says "down" by its shape, and it is what a boy would do for fun on any other day. A box of hard boards keeps the growth off by itself.',
  bad: 'She could break the boards open, or call down it. It needs a heap of roots below and two animations nobody else in the game uses.',
  cost: 'Medium. A box through two floors, and a heap of roots. The box must not break: behind it she would fit.',
};
function z0of() { return Z - WIDE / 2; }
