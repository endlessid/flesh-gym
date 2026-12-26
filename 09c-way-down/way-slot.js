// The Flesh, 09C, way 7: the slot along the wall. The house was set on an older cellar that does not quite fit: the floor ends
// a hand's breadth short of the log wall, all along. He goes down the wall, toes between the logs, his back to the edge of the floor.
import { M, H, CELLAR, UNDER, createSite, earth } from './build.js';
import { foot, smeared, smin, smax, ramp, sin } from './growth.js';
import { ash, paint, strew, grain, palm, wipe, rgba, fadeEdges } from './paint.js';
import { shine } from './things.js';
import { OPENING } from './sizes.js';
import { climbs, sequence, go, waits, strikes, stand, kneel, smooth, lerp, BOY, HER, RIGHT, LEFT } from './poses.js';

const WALL = 1.60, GAP = OPENING.slot.band, LIP = WALL - GAP, LOG = H.log;                                   // the slot runs from the edge of the floor to the wall
const ROOM = { x0: -2.5, x1: WALL, z0: -2.0, z1: 2.0 }, SIDE = M.lane.end / 2;                   // SIDE: how much of the wall is free, each way
const clear = (x, y, z, side, wide, low = -0.12) => Math.max(Math.min(Math.abs(z) - wide - 0.10 * Math.max(0, y), Math.max(Math.abs(z) - side - 0.08 * Math.max(0, y), 0.35 - x)), low - y);
const BREAKS = [{ x0: LIP, x1: 9, z0: -9, z1: 9 }];

const GROWTH = {
  night: { room: ROOM, breaks: BREAKS, shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.25 - 0.15 * sin(1.3 * x), -clear(x, y, z, 1.42, 1.25, -2), 0.45), y) : foot(smin(x + 1.75, z + 1.62 + 0.1 * sin(2 * x), 0.5), y - CELLAR) },
  morning: { room: ROOM, breaks: BREAKS, free: (x, y, z) => clear(x, y, z, SIDE - 0.06, M.lane.wide / 2 - 0.02), shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.70 - 0.16 * sin(1.2 * x + 0.7 * z), -clear(x, y, z, SIDE + 0.05, M.lane.wide / 2 + 0.05, -2), 0.45), y, 0.14) : foot(smin(smax(x + 0.98 + 0.12 * sin(1.7 * z + y), z - 0.62, 0.4), z + 1.18 + 0.12 * sin(1.8 * x), 0.5), y - CELLAR, 0.3), salve: (x, y, z) => y < 0 ? 0 : 0.8 * smeared(y) * ramp(1.35, 0.9, x) * ramp(-0.3, 0.3, sin(1.9 * x + 1.3 * z + y)) },
};

// where his toes went, from the floor down: every joint between two logs, left and right by turns
const TOES = Array.from({ length: 10 }, (_, i) => [UNDER * 0 + (i === 0 ? 0.0 : -i * LOG), i % 2 ? 0.085 : -0.085]);
function build() {
  const s = createSite({ seed: 7 }); const when = (m, ...o) => s.put(m, ...o);
  s.floor({ x: [-2.5, LIP], joints: [-0.14, 0.14], joists: [-2.2, -1.35, -0.5, 0.4, LIP - 0.12] }).cellar({ x: [-2.5, WALL], end: WALL, right: false, ground: false });
  const old = y => 0.34 + 0.10 * ramp(-1.2, -3.0, y), new1 = y => y < 0.9 ? 0.55 + 0.45 * ramp(0.0, 0.9, y) : 1;
  s.logs({ axis: 'z', at: WALL, from: -2, to: 2, y0: CELLAR, y1: 0.02, gap: 0.046, dark: old }).logs({ axis: 'z', at: WALL, from: -2, to: 2, y0: 0, y1: H.height, gap: 0.030, dark: new1 }).logs({ axis: 'x', at: -2, from: -2.5, to: WALL, y0: 0 }).ties([-1.75, 0.55]);
  // the ground it stands in
  const e = earth(); s.stone([-2.5, WALL + 1.15], [CELLAR - 0.42, CELLAR - 0.006], [-2.5, s.cut], e, { where: 'half' }).stone([WALL + LOG, WALL + 1.15], [CELLAR - 0.006, -0.52], [-2.5, s.cut], e, { where: 'half' });
  // soot. Smoke has come up through the slot for a hundred years. He has wiped it off with his toes and his fingers
  const w = 2.6, top = 1.25, low = -2.2, soot = paint(w, top - low, g => {
    strew(g, w, top - low, (z, v) => { const y = top - v; return y > 0 ? Math.pow(Math.max(0, 1 - y / (1.12 + 0.22 * Math.sin(z * 5))), 0.9) : 0.9; }, { colour: [22, 18, 16], n: 2300, r: [0.05, 0.22], a: [0.30, 0.6], seed: 9 }); grain(g, 0.35, 4); fadeEdges(g, w, top - low, 0.35, [1, 1, 0, 1]);
    const q = (z, y) => [z + w / 2, top - y], bare = [214, 172, 118]; for (const [y, z] of TOES) { const [u, v] = q(z, y + 0.034); for (let k = 0; k < 5; k++) { g.fillStyle = rgba(bare, 0.17); g.beginPath(); g.ellipse(u + 0.010 * Math.sin(k * 2.1 + z * 9), v - 0.020 + 0.012 * k, 0.074 - 0.007 * k, 0.026 + 0.004 * k, 0.12 * Math.sin(y * 7), 0, 6.3); g.fill(); } g.fillStyle = rgba(bare, 0.40); for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(u + i * 0.0225 + 0.003 * Math.sin(i * 3 + z * 20), v + 0.012 - 0.006 * Math.abs(i), 0.0125, 0.020 - 0.002 * Math.abs(i), 0, 0, 6.3); g.fill(); } }
    for (const [z, y] of [[-0.20, 0.64], [0.21, 0.64], [-0.17, 0.34], [0.19, 0.35]]) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const [u, v] = q(z + (i - 1.5) * 0.026 + 0.004 * Math.sin(i * 5 + z * 30), y - 0.010 - 0.020 * k); g.fillStyle = rgba(bare, 0.30 - 0.06 * k); g.beginPath(); g.ellipse(u, v, 0.0125, 0.034 + 0.008 * Math.sin(i * 2 + y * 9), 0.05 * (i - 1.5), 0, 6.3); g.fill(); }
    wipe(g, () => { g.fillStyle = '#000'; for (let y = CELLAR; y < top; y += LOG) { const [, v] = q(0, y); g.fillRect(0, v - 0.020, w, 0.040); } });
  }, { on: 'end', px: 260 }); soot.position.set(WALL - 0.002, (top + low) / 2, 0); s.add('both', soot);
  // the ash, and two black hands on the last hand's breadth of the boards
  const dust = (moments, steps1) => ash(s, moments, { x: [-2.5, LIP - 0.01], z: [-0.95, 0.95], steps: steps1, seed: 8, over: steps1.length > 2 ? g => { for (const e1 of [-1, 1]) palm(g, LIP - 0.115, e1 * 0.235, 0.12 * e1, e1 < 0, { colour: [26, 21, 18], alpha: 0.66, size: 1.0 }); } : null });
  dust(['night'], [[-2.45, 0.05], [-1.2, 0.02]]); dust(['morning', 'back'], [[-2.45, 0.05], [-1.0, 0.0], [0.2, 0.04], [1.16, 0.0]]);
  for (const [x, k] of [[LIP + 0.05, 0.22], [LIP + 0.16, 0.34]]) when(['morning', 'back'], shine([x, -0.02, -SIDE], [x, -0.02, SIDE], 0.55, { strong: k, lean: [-0.10, 0] }));
  for (const [x, k] of [[LIP + 0.03, 0.16], [LIP + 0.14, 0.26]]) { const q = shine([x, UNDER + 0.02, -SIDE], [x, UNDER + 0.02, SIDE], -1.7, { strong: k, lean: [0.08, 0], colour: 0xbfd4ee }); q.userData.view = 'below'; s.put(null, q); }
  return s;
}

// down the wall. Toes and fingers always in a joint between two logs, one limb at a time
const cling = y => { const at = (reach, off) => { const k = (y + reach - CELLAR) / LOG - off, m = Math.floor(k); return CELLAR + (m + off * 0 + smooth(0.45, 1, k - m) + (off ? 1 : 0)) * LOG; }, x = WALL - 0.135; return { hip: [x, y, 0], yaw: RIGHT, lean: 0.03, head: [0.35, -0.10], hands: [[WALL - 0.02, at(0.50, 0.5) - LOG * 0.5 * 0 - 0.0, 0.15], [WALL - 0.02, at(0.50, 0), -0.15]], feet: [[WALL - 0.075, at(-0.52, 0) + 0.05, 0.085], [WALL - 0.075, at(-0.52, 0.5) + 0.05, -0.085]], knee: [1, 0.25, 0.30], elbow: [0.8, -0.8, -0.15], empty: true, lamp: [WALL - 0.13, Math.max(CELLAR + 0.215, y - 1.0), 0.02] }; };
const sits = (k = 0) => ({ hip: [lerp(LIP - 0.12, LIP + 0.10, k), lerp(0.115, -0.10, k), 0], yaw: RIGHT, lean: lerp(0.18, 0.02, k), head: [0, lerp(0.35, 0.05, k)], hands: [[LIP - 0.10, 0.03, 0.235], [LIP - 0.10, 0.03, -0.235]], feet: [[WALL - 0.085, lerp(-0.45, -0.55, k), 0.085], [WALL - 0.085, lerp(-0.40, -0.55, k), -0.085]], knee: [0.45, 0.6, 1], elbow: [0.5, 0.2, -1], empty: true, lamp: [WALL - 0.13, lerp(-0.62, -1.05, k), 0.02] });
const touch = k => { const a = [1.10, 0, 0], p = stand(BOY, a, RIGHT, { lean: 0.10 + 0.40 * k, head: [0, 0.35] }); p.hip = [a[0] - 0.08 * k, p.hip[1] - 0.26 * k, 0]; return { ...p, hands: [[WALL - 0.02, lerp(0.80, 0.62, k), 0.17], [WALL - 0.02, lerp(0.80, 0.62, k), -0.17]], feet: [[1.12, 0.045, 0.08], [1.06, 0.045, -0.08]], empty: true, lamp: [LIP + 0.10, lerp(0.42, -0.30, k), 0.0] }; };
const DOWN = sequence([
  { d: 1.7, mix: 0, f: go([[-1.0, 0, 0.0], [1.08, 0, 0.0]], {}) },
  { d: 0.8, mix: 0.35, f: touch },
  { d: 0.8, mix: 0.45, f: k => sits(smooth(0.35, 1, k)) },
  { d: 4.0, mix: 0.4, f: k => cling(lerp(-0.16, CELLAR + 0.70, k)), cue: ({ sound }) => sound.trickle(0.4) },
  { d: 1.5, mix: 0.45, f: go([[1.18, CELLAR, 0.06], [-0.30, CELLAR, 0.06]], {}) },
]);
const UP = sequence([
  { d: 1.4, mix: 0, f: go([[-0.40, CELLAR, 0.06], [1.20, CELLAR, 0.03]], {}) },
  { d: 4.2, mix: 0.5, f: k => cling(lerp(CELLAR + 0.70, -0.14, k)) },
  { d: 0.9, mix: 0.4, f: k => sits(1 - smooth(0, 0.8, k)) },
  { d: 0.7, mix: 0.5, f: waits([1.02, 0, 0], LEFT) },
  { d: 1.5, mix: 0.3, f: go([[1.0, 0, 0.0], [-0.95, 0, 0.05]], {}) },
]);

export default {
  id: 'slot', name: 'The slot along the wall', build, growth: GROWTH, saw: 0, down: DOWN, up: UP,
  busy: strikes([-0.42, CELLAR, 0.02], LEFT, [-0.95, CELLAR + 0.92, 0.0], 2.8),
  her: { finds: () => kneel(HER, [0.70, 0, -0.62], RIGHT - 0.1, { hands: [null, [1.22, 0.03, -0.62]] }), cut: () => kneel(HER, [0.66, 0, -0.18], RIGHT, { hands: [[1.10, 0.40, 0.0], [1.24, 0.04, -0.42]] }) },
  views: { finds: { from: [-0.80, 2.04, 0.30], at: [1.36, 0.16, -0.06] }, closer: { from: [0.42, 1.46, 0.04], at: [1.42, 0.02, 0.0] }, below: { from: [-1.42, CELLAR + 1.60, 1.72], at: [0.86, -1.72, -0.05] }, cut: { from: [-3.2, 3.05, 14.2], at: [0.10, 0.06, -0.3] } },
  light: { sun: 0.5, at: [LIP + 0.10, -0.36, 0.0], strong: 7, reach: 2.6, below: { at: [LIP - 0.45, -0.62, 0.1], strong: 3.2, reach: 3.4 } },
  path: [{ points: [[-2.3, 0.75, 0.2], [0.9, 0.75, 0.2], [1.36, 0.45, 0.2], [1.47, -0.2, 0.2], [1.47, -2.2, 0.2], [1.15, -2.62, 0.2], [-0.2, -2.60, 0.2]] }],
  sizes: { lines: [[[LIP, 0.03, 0.30], [WALL, 0.03, 0.30], `${GAP.toFixed(2)} m`]], hole: { ...OPENING.slot, name: 'Slot', from: 'from above' } },
  status: ['He can come back this way.', 'good'],
  idea: 'The house stands on an older cellar that does not quite fit, and the floor ends a hand short of the wall. He climbs down the logs like a ladder.',
  sees: 'Light coming up along the foot of the wall. In the old soot there is a ladder of clean toe marks, and two small black hands on the edge of the floor.',
  was: 'Nothing. A fault in the building that everyone on the farm steps over, and that only a child would think of as a way.',
  follow: 'The slot is 0.25 m deep. His chest is 0.22 m with his shirt on; hers is 0.36 m.',
  back: 'Yes, up the same logs. It needs nothing that he could lose or anyone could move.',
  good: 'No prop at all, and a hard, straight line that cannot be taken for part of the growth. It can run through the whole granary, so the player may notice it on the first visit.',
  bad: 'A gap the player may see on the first visit makes her ask why nobody uses it. A lit slot also comes close to the upright gap that means "burn it", even lying down.',
  cost: 'Small: a floor that stops 0.25 m early, three decals and a light. His climb down the logs would be a new animation, if it is shown at all.',
};
