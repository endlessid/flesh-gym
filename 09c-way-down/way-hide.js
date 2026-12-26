// The Flesh, 09C, way 6: his hiding place. The last grain bin is empty, and part of its floor lifts off. Under it is a shaft, once dug to
// hide people and grain from soldiers, and a crawl passage from its foot into the cellar.
import { THREE, M, CELLAR, UNDER, createSite, earth, stones } from './build.js';
import { foot, smeared, smin, smax, ramp, sin } from './growth.js';
import { ash, paint, strew, grain as rough } from './paint.js';
import { horse, core, blanket, shine } from './things.js';
import { candle } from '../09-shared/props.js';
import { OPENING } from './sizes.js';
import { sequence, go, waits, climbs, steps, strikes, near, kneel, crawl, smooth, lerp, BOY, HER, RIGHT, LEFT } from './poses.js';

const BIN = { x0: 0.25, x1: 1.75, z0: -0.95, z1: 0.62, h: 1.15, sill: 0.23 }, SIDE = OPENING.hide.w, SX = 0.88;   // SIDE: the shaft is this wide each way
const HOLE = { x0: SX - SIDE / 2, x1: SX + SIDE / 2, z0: -SIDE / 2, z1: SIDE / 2 }, WALL = -0.40, THICK = 0.5, CRAWL = OPENING.hide.crawl.wide, LOW = OPENING.hide.crawl.high;   // WALL: end of the cellar. CRAWL, LOW: the passage, wide and high
const ROOMY = { x0: 0.30, x1: 1.20, h: 0.95 }, RUNG = 0.27, FACE = HOLE.x1 - 0.035;
const ROOM = { x0: -2.5, x1: 2.5, z0: -2, z1: 2 }, BELOW = { ...ROOM, x1: WALL };
const dry = (x, y, z, k = 0) => { const up = Math.max(0, y - BIN.h) * 0.16, inBin = Math.max(BIN.x0 - 0.10 - x, x - BIN.x1 - 0.06 + up, BIN.z0 - 0.06 - z + up, z - BIN.z1 - 0.06 + up), yy = Math.max(0, y), lane = Math.max(x - 0.45, Math.abs(z) - M.lane.wide / 2 - k - 0.10 * yy), end = Math.max(x - 0.30, -1.35 - x, -0.82 - k - z - 0.08 * yy, z - 0.62 - k - 0.08 * yy); return Math.max(Math.min(inBin - k, lane, end), -0.14 - y); };
const BREAKS = [{ x0: -9, x1: -0.2, z0: -9, z1: -1.02 }];

const GROWTH = {
  night: { room: ROOM, below: BELOW, breaks: BREAKS, free: (x, y, z) => dry(x, y, z, 0), shape: (x, y, z) => y > -0.12 ? foot(smin(smax(y - 2.2 - 0.12 * sin(1.5 * x), z + 1.42 + 0.08 * y, 0.4), smax(y - 1.7, 2.12 + 0.1 * y - x, 0.4), 0.5), y) : foot(z + 1.45 + 0.10 * sin(2.1 * x), y - CELLAR) },
  morning: { room: ROOM, below: BELOW, breaks: BREAKS, free: (x, y, z) => dry(x, y, z, 0), shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.70 - 0.15 * sin(1.1 * x + 0.8 * z), -dry(x, y, z, 0.05), 0.35), y, 0.13) : foot(z + 0.72 + 0.12 * sin(1.9 * x + 0.5 * y), y - CELLAR, 0.3), salve: (x, y, z) => y < 0 ? 0 : 0.8 * smeared(y) * ramp(1.0, 0.3, x) * ramp(-0.3, 0.3, sin(1.9 * x + 1.7 * z + y)) },
};

function build() {
  const s = createSite({ seed: 21 }), c = s.cut; const when = (m, ...o) => s.put(m, ...o);
  s.floor({ joints: [HOLE.z0, HOLE.z1], holes: [HOLE], bay: [HOLE.x0 - 0.02, HOLE.x1 + 0.02], joists: [-2.3, -1.4, -0.5, 0.35, HOLE.x0 - 0.13, HOLE.x1 + 0.13, 2.0] }).cellar({ x: [-2.5, WALL], end: WALL, right: false, ground: false }).logs({ axis: 'z', at: 2.5, from: -2, to: 2 }).logs({ axis: 'x', at: -2, from: -2.5, to: 2.5 }).ties([-1.75, 0.55]);
  // the ground under the bin, and what is dug into it. Each piece: from .. to in x and y, and half the width of the hole in it
  const e = earth(), top = UNDER - 0.03, R = WALL + THICK, X = 3.3, dig = (x, y, half, mat = e) => { if (x[1] - x[0] < 0.01) return; if (half) { s.stone(x, y, [-2.5, -half], mat, { where: 'both' }); s.stone(x, y, [half, 2.0], mat, { where: 'whole' }); } else { s.stone(x, y, [-2.5, c], mat, { where: 'half' }); s.stone(x, y, [-2.0, 2.0], mat, { where: 'whole' }); } }, w = CRAWL / 2, sh = SIDE / 2 + 0.03;
  dig([WALL, R], [CELLAR + LOW + 0.16, top], 0, stones().wall); dig([WALL, R], [CELLAR, CELLAR + LOW], w, stones().wall); dig([WALL - 0.02, R], [CELLAR + LOW, CELLAR + LOW + 0.16], 0, stones().dressed);     // the cellar wall, its opening, the lintel
  dig([R, ROOMY.x0], [CELLAR + LOW, top], 0); dig([R, ROOMY.x0], [CELLAR, CELLAR + LOW], w); dig([ROOMY.x0, HOLE.x0 - 0.03], [CELLAR + ROOMY.h, top], 0); dig([ROOMY.x0, ROOMY.x1], [CELLAR, CELLAR + ROOMY.h], w + 0.05); dig([HOLE.x0 - 0.03, HOLE.x1 + 0.03], [CELLAR + ROOMY.h, top], sh); dig([HOLE.x1 + 0.03, X], [CELLAR + ROOMY.h, top], 0); dig([ROOMY.x1, X], [CELLAR, CELLAR + ROOMY.h], 0);
  s.stone([-2.5, X], [CELLAR - 0.42, CELLAR - 0.006], [-2.5, c], e, { where: 'half' }); { const g = new THREE.PlaneGeometry(ROOMY.x1 - WALL, 1.0); g.rotateX(-Math.PI / 2); g.translate((ROOMY.x1 + WALL) / 2, CELLAR + 0.002, 0); s.add('both', new THREE.Mesh(g, e)); } for (const [a, b] of [[2.5, X]]) s.stone([a, b], [top, -0.50], [-2.5, c], e, { where: 'half' });
  // the shaft is lined with boards, and has rungs on one side
  const d0 = CELLAR + ROOMY.h - 0.06, d1 = UNDER; for (let i = 0; i < 2; i++) { const a = HOLE.z0 + i * SIDE / 2, b = a + SIDE / 2 - 0.004; s.wood('old', 'y', [HOLE.x0 - 0.028, HOLE.x0], [d0, d1], [a, b], { front: i > 0 }); s.wood('old', 'y', [HOLE.x1, HOLE.x1 + 0.028], [d0, d1], [a, b], { front: i > 0 }); const p = HOLE.x0 + i * SIDE / 2; s.wood('old', 'y', [p, p + SIDE / 2 - 0.004], [d0, d1], [HOLE.z0 - 0.028, HOLE.z0]); s.wood('old', 'y', [p, p + SIDE / 2 - 0.004], [d0, d1], [HOLE.z1, HOLE.z1 + 0.028], { front: true }); }
  for (let y = CELLAR + 0.30; y < -0.12; y += RUNG) s.beam('beam', [FACE, y, HOLE.z0], [FACE, y, HOLE.z1], 0.036, 0.040, { shade: 1.25 });
  // the bin: posts with boards let in between them. On her side only the two lowest boards are left
  const p = 0.12, bh = 0.23, post = (x, z) => s.wood('old', 'y', [x - p / 2, x + p / 2], [0, BIN.h + 0.10], [z - p / 2, z + p / 2]); post(BIN.x0, BIN.z0); post(BIN.x1, BIN.z0); post(BIN.x0, BIN.z1); post(BIN.x1, BIN.z1);
  for (let i = 0; i < 5; i++) { const y = [i * bh + 0.008, (i + 1) * bh - 0.004], sh1 = 0.85 + 0.3 * s.r(); if (i < 1) s.wood('old', 'z', [BIN.x0 - 0.02, BIN.x0 + 0.02], y, [BIN.z0 + p / 2, BIN.z1 - p / 2], { shade: sh1 }); s.wood('old', 'z', [BIN.x1 - 0.02, BIN.x1 + 0.02], y, [BIN.z0 + p / 2, BIN.z1 - p / 2], { shade: sh1 }); s.wood('old', 'x', [BIN.x0 + p / 2, BIN.x1 - p / 2], y, [BIN.z0 - 0.02, BIN.z0 + 0.02]); s.wood('old', 'x', [BIN.x0 + p / 2, BIN.x1 - p / 2], y, [BIN.z1 - 0.02, BIN.z1 + 0.02]); }
  // the piece of floor that lifts off, stood against the back
  { const a = [1.30, 0.02, -0.62], b = [1.36, 0.50, -0.84]; for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.163; s.beam('plank', [a[0] + x, a[1], a[2]], [b[0] + x, b[1], b[2]], 0.158, 0.03, { face: [0, 0.4, 1] }); } for (const k of [0.2, 0.8]) s.beam('old', [a[0] - 0.23 + 0.04 * k, lerp(a[1], b[1], k) + 0.012, lerp(a[2], b[2], k) + 0.026], [a[0] + 0.23 + 0.04 * k, lerp(a[1], b[1], k) + 0.012, lerp(a[2], b[2], k) + 0.026], 0.05, 0.022, { face: [0, 0.4, 1] }); }
  // the last of the grain: it has run to the hole and down it, and lies in a cone on the bottom
  const w0 = BIN.x1 - BIN.x0 - 0.10; s.layer(null, [BIN.z0 + 0.05, BIN.z1 - 0.05], [HOLE], [HOLE.x0 - 0.02, HOLE.x1 + 0.02], (zz, holes) => { const dz = zz[1] - zz[0], dregs = paint(w0, dz, (g, W, D) => { const hx = SX - BIN.x0 - 0.05, hz = -BIN.z0 - 0.05; strew(g, W, D, (x, z) => { const q = Math.min(1, Math.max(0, (Math.hypot(x - hx, z - hz) - 0.34) / 0.35)); return q * (0.55 + 0.45 * Math.sin(x * 6 + 2 * Math.sin(z * 5))); }, { colour: [232, 178, 92], n: 900, a: [0.35, 0.7], r: [0.03, 0.11], seed: 4 }); rough(g, 0.9, 6, 3); for (let i = 0; i < 500; i++) { const a = s.r() * 6.28, r = 0.18 + 0.5 * s.r() * s.r(); g.fillStyle = `rgba(${200 + 40 * s.r() | 0},${160 + 30 * s.r() | 0},90,0.95)`; g.beginPath(); g.ellipse(hx + r * Math.cos(a), hz + r * Math.sin(a), 0.006, 0.0032, a, 0, 6.3); g.fill(); } g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const h of holes) g.fillRect(h.x0 - BIN.x0 - 0.05, h.z0 - zz[0], h.x1 - h.x0, h.z1 - h.z0); g.restore(); }, { px: 320 }); dregs.position.set((BIN.x0 + BIN.x1) / 2, 0.001, (zz[0] + zz[1]) / 2); return dregs; });
  { const g = new THREE.ConeGeometry(0.30, 0.13, 26, 4), q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) < 0.06) q.setY(i, q.getY(i) + 0.012 * Math.sin(i * 2.1)); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc9a260, roughness: 1 })); o.position.set(SX + 0.04, CELLAR + 0.062, -0.10); o.receiveShadow = true; s.add('both', o); }
  // what he keeps here
  const b = blanket(0.62, 0.50, { fold: 0.06, seed: 6 }); b.position.set(1.43, 0.004, -0.04); b.rotation.y = 1.45; const h1 = horse(0.28), lying = new THREE.Group(); h1.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))); lying.add(h1); lying.position.set(0.50, 0.018, 0.32); lying.rotation.y = 0.22; const k = candle({ tall: 0.06 }); k.position.set(1.12, 0.0, 0.25); k.light(0); const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.012, 16), k.children[0].material); wax.position.set(1.12, 0.006, 0.25); s.add('both', b, k, wax); s.add('whole', lying);
  for (const [x, z, a] of [[0.44, 0.02, 0.4], [0.55, -0.12, 1.9], [0.41, -0.18, 2.7]]) { const o = core(); o.position.set(x, 0, z); o.rotation.y = a; o.scale.setScalar(1.15); s.add('both', o); }
  const dust = (moments, steps1) => ash(s, moments, { x: [-2.5, 0.20], z: [-0.80, 0.60], steps: steps1, seed: 23 }); dust(['night'], [[-2.45, 0.05], [-2.0, 0.05]]); dust(['morning', 'back'], [[-2.45, 0.05], [-1.2, 0.0], [0.10, 0.02]]);
  when(['morning', 'back'], shine([HOLE.x0 + 0.03, -0.02, 0], [HOLE.x1 - 0.03, -0.02, 0], 0.55, { strong: 0.16, lean: [-0.1, 0] }), shine([SX, -0.02, HOLE.z0 + 0.03], [SX, -0.02, HOLE.z1 - 0.03], 0.55, { strong: 0.12, lean: [-0.1, 0] }));
  return s;
}

const rungs = o => climbs({ foot: [FACE, CELLAR + 0.30, 0], yaw: RIGHT, slope: 0, back: 0.135, rise: RUNG, wide: 0.18, tight: () => 1, cord: 0.94, behind: 0.04, ...o });
const cap = f => k => { const p = f(k); p.hands = p.hands.map((h, i) => h[1] > -0.12 ? [Math.max(h[0], HOLE.x1 + 0.10), 0.03, i ? -0.13 : 0.13] : h); p.feet = p.feet.map(q => [q[0], Math.max(q[1], CELLAR + 0.05), q[2]]); return p; };
const squat = (k, yaw) => { const x = lerp(SX, SX - 0.10, k), y = CELLAR; return { hip: [x, y + lerp(0.62, 0.34, k), 0.04], yaw, lean: lerp(0.10, 0.85, k), head: [0, -0.2], hands: [near(yaw, [x, y, 0], -0.16, lerp(0.7, 0.05, k), 0.34), near(yaw, [x, y, 0], 0.16, lerp(0.7, 0.05, k), 0.30)], feet: [near(yaw, [x, y, 0], -0.10, 0.05, -0.06), near(yaw, [x, y, 0], 0.10, 0.05, -0.16)], knee: [0.5, 0.2, 1], empty: true, lamp: near(yaw, [x, y + 0.215, 0], 0.02, 0, 0.46), loose: true }; };
const creep = (x, yaw, ph) => ({ ...crawl(BOY, [x, CELLAR, 0.02], yaw, ph, { low: 0.35 }), empty: true, lamp: [x + (yaw > 0 ? 1 : -1) * 0.46, CELLAR + 0.215, 0.16], loose: true });
const enter = k => { const y = lerp(0.40, -0.10, k); return { hip: [SX - 0.02, y, 0], yaw: RIGHT, lean: lerp(0.55, 0.12, k), head: [0, 0.2], hands: [[HOLE.x1 + 0.12, 0.03, 0.14], [HOLE.x1 + 0.12, 0.03, -0.14]], feet: [[FACE - 0.03, lerp(-0.12, -0.62, k), 0.07], [FACE - 0.03, lerp(-0.20, -0.75, k), -0.07]], knee: [0.4, 0.3, 1], elbow: [0.6, 0.3, -0.8], empty: true, lamp: [SX - 0.05, lerp(-0.45, -1.04, k), 0.02] }; };
const DOWN = sequence([
  { d: 1.3, mix: 0, f: go([[-1.75, 0, 0.05], [-0.10, 0, 0.0]], {}) },
  { d: 1.0, mix: 0.2, f: k => { const p = steps([-0.10, 0, 0.0], [0.52, 0.0, 0.0], RIGHT, { lean: 0.35 })(k); const o = i => { const q = p.feet[i], u = smooth(BIN.x0 - 0.30, BIN.x0 - 0.02, q[0]) * (1 - smooth(BIN.x0 + 0.04, BIN.x0 + 0.34, q[0])); return [q[0], q[1] + (BIN.sill + 0.02) * u, q[2]]; }; const lift = 0.12 * Math.sin(Math.PI * k); return { ...p, hip: [p.hip[0], p.hip[1] + lift, p.hip[2]], feet: [o(0), o(1)], hands: [p.hands[0], [BIN.x0 + 0.02, BIN.sill + 0.03, -0.16]] }; } },
  { d: 0.9, mix: 0.45, f: enter },
  { d: 2.7, mix: 0.3, f: cap(rungs({ from: -0.20, to: CELLAR + 0.68 })), cue: ({ sound }) => sound.knock(0.3) },
  { d: 0.8, mix: 0.3, f: k => squat(k, lerp(RIGHT, LEFT, smooth(0, 0.8, k))) },
  { d: 1.5, mix: 0.3, f: k => creep(lerp(0.58, -0.72, k), LEFT, k * 5) },
  { d: 0.9, mix: 0.4, f: go([[-0.85, CELLAR, 0.04], [-1.30, CELLAR, 0.02]], {}) },
]);
const UP = sequence([
  { d: 0.8, mix: 0, f: go([[-1.35, CELLAR, 0.02], [-0.98, CELLAR, 0.04]], {}) },
  { d: 1.7, mix: 0.4, f: k => creep(lerp(-0.74, 0.64, k), RIGHT, k * 5) },
  { d: 0.7, mix: 0.3, f: k => squat(1 - k, RIGHT) },
  { d: 2.8, mix: 0.35, f: cap(rungs({ from: CELLAR + 0.68, to: -0.16 })), cue: ({ sound }) => sound.knock(0.3) },
  { d: 0.8, mix: 0.35, f: k => enter(1 - k) },
  { d: 0.6, mix: 0.4, f: waits([0.52, 0, 0.0], LEFT) },
  { d: 1.0, mix: 0.25, f: k => { const p = steps([0.52, 0, 0.0], [-0.16, 0.0, 0.0], LEFT, { lean: 0.35 })(k); const o = i => { const q = p.feet[i], u = smooth(BIN.x0 - 0.30, BIN.x0 - 0.02, q[0]) * (1 - smooth(BIN.x0 + 0.04, BIN.x0 + 0.34, q[0])); return [q[0], q[1] + (BIN.sill + 0.02) * u, q[2]]; }; return { ...p, hip: [p.hip[0], p.hip[1] + 0.12 * Math.sin(Math.PI * k), p.hip[2]], feet: [o(0), o(1)], hands: [p.hands[0], [BIN.x0 - 0.02, BIN.sill + 0.03, 0.16]] }; } },
  { d: 1.0, mix: 0.25, f: go([[-0.14, 0, 0.0], [-1.5, 0, 0.05]], {}) },
]);

export default {
  id: 'hide', name: 'His hiding place', build, growth: GROWTH, saw: 0, down: DOWN, up: UP,
  busy: strikes([-1.50, CELLAR, 0.02], Math.PI, [-1.44, CELLAR + 0.92, -0.58], 2.8),
  her: { finds: () => kneel(HER, [-0.14, 0, -0.50], 1.35, { hands: [null, [0.24, BIN.sill + 0.03, -0.44]] }), cut: () => kneel(HER, [-0.24, 0, -0.02], RIGHT, { hands: [[0.24, BIN.sill + 0.03, 0.16], null] }) },
  views: { finds: { from: [-1.85, 2.02, 0.30], at: [0.80, 0.20, -0.10] }, closer: { from: [0.05, 1.62, 0.02], at: [0.92, 0.0, -0.10] }, below: { from: [-2.25, CELLAR + 1.45, 1.25], at: [-0.50, CELLAR + 0.55, 0.0] } },
  light: { at: [SX, -0.55, 0.02], strong: 2.4, reach: 2.2, cut: { at: [SX - 0.05, -1.9, 0.12], strong: 3.2, reach: 3.0 }, below: { at: [0.25, CELLAR + 0.35, 0.0], strong: 1.6, reach: 2.4, colour: 0xffa050 } },
  path: [{ points: [[-2.3, 0.75, 0.2], [-0.4, 0.78, 0.2], [0.24, 0.95, 0.2], [0.72, 0.62, 0.2], [SX, 0.1, 0.2], [SX, -1.4, 0.2], [SX, -2.6, 0.2], [0.60, -2.98, 0.2], [-0.3, -2.98, 0.2], [-0.95, -2.8, 0.2]] }],
  sizes: { lines: [[[HOLE.x0, 0.03, HOLE.z1 + 0.05], [HOLE.x1, 0.03, HOLE.z1 + 0.05], `${SIDE.toFixed(2)} m`], [[HOLE.x0 - 0.05, 0.03, HOLE.z0], [HOLE.x0 - 0.05, 0.03, HOLE.z1], `${SIDE.toFixed(2)} m`]], hole: { ...OPENING.hide, name: 'Shaft', from: 'from above' }, below: [[[WALL - 0.03, CELLAR + 0.02, CRAWL / 2 + 0.08], [WALL - 0.03, CELLAR + LOW, CRAWL / 2 + 0.08], `${LOW.toFixed(2)} m`], [[WALL - 0.03, CELLAR + LOW + 0.07, -CRAWL / 2], [WALL - 0.03, CELLAR + LOW + 0.07, CRAWL / 2], `${CRAWL.toFixed(2)} m`]] },
  status: ['He can come back this way.', 'good'],
  idea: 'He did not find a way, he had one. The last grain bin is where he always hides, and part of its floor lifts off.',
  sees: 'A child\'s den in an empty bin: a blanket, a candle stub, apple cores, a wooden horse. Beside them a square hole with rungs, and grain that has run toward it.',
  was: 'A hole dug in the war, to hide people and grain from soldiers. The grown-ups have not spoken of it since.',
  follow: 'The shaft is 0.34 m each way, made so that a soldier in his gear could not get down it. Nor can she.',
  back: 'Yes, as he always has. He knows it in the dark, and the growth has not found it.',
  good: 'It tells us who he is before we meet him, and why he is not afraid. It ties the farm to the war without a word.',
  bad: 'It needs ground under half of the granary, a shaft and a passage. A secret way makes the player ask why the farmer did not think of it first.',
  cost: 'Small. A bin with his things, and the two ends of the way. Nobody sees what lies between.',
};
