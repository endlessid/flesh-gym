// The Flesh, 09C, way 1: it let him in. The original story. Beside the log wall one short piece of board is broken out; last night the
// growth had drawn back from it, and he slid down between the wall and its flank. In the morning there is no gap any more.
import { CELLAR, createSite } from './build.js';
import { foot, film, smin, smax, ramp, sin, clamp } from './growth.js';
import { ash, brushed, fadeEdges, grain, wipe, scrape } from './paint.js';
import { jacket } from './things.js';
import { OPENING } from './sizes.js';
import { sequence, go, waits, strikes, near, stand, kneel, smooth, lerp, mix3, BOY, HER, RIGHT, LEFT, OUT } from './poses.js';

const WALL = -0.62, GAP = { x0: 0.55, x1: 0.55 + OPENING.let.w, z0: WALL, z1: WALL + OPENING.let.d };   // as deep as his chest, as long as his shoulders
const ROOM = { x0: -2.5, x1: 2.5, z0: WALL, z1: 2.0 }, EDGE = 0.14, STRIP = 0.46, COAT = 0x587a8c;              // EDGE: how far down the lane it has come by morning
const flank = y => 1.10 - 1.55 * Math.pow(clamp((-0.85 - y) / 2.45, 0, 1), 1.25);                 // its side in the cellar, last night: he slides down on it
const BREAKS = [{ x0: 1.62, x1: 9, z0: -9, z1: 9 }, { x0: GAP.x0 - 0.03, x1: GAP.x1 + 0.03, z0: -9, z1: GAP.z1 + 0.02 }];

const GROWTH = {
  night: { room: ROOM, breaks: BREAKS, amount: 0.55, shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.45 - 0.15 * sin(1.7 * z), smin(1.34 + 0.15 * y + 0.06 * sin(2.3 * z) - x, 1.25 + 0.12 * y - z, 0.5), 0.4), y, 0.10, 0.07) : smin(flank(y) + 0.05 * sin(2 * z) - x, foot(flank(CELLAR) - x, y - CELLAR, 0.3), 0.1), free: (x, y, z) => Math.max(x - (y > UNDERS ? 1.14 : flank(y) + 0.01), z - (GAP.z1 + 0.04)) },
  morning: { room: ROOM, breaks: BREAKS, shape: (x, y, z) => y > -0.12 ? foot(smax(y - 2.74 - 0.12 * sin(1.7 * z), smin(EDGE + 0.09 + 0.10 * y + 0.05 * sin(2.6 * z + 1) - x, 0.60 + 0.10 * y - z, 0.55), 0.4), y, 0.15, 0.08) : smin(0.02 - 0.62 * ramp(-1.2, -3.0, y) + 0.10 * sin(1.9 * z) - x, foot(-0.60 - x, y - CELLAR, 0.3), 0.15),
    salve: (x, y, z) => y < 0 || x > EDGE - 0.25 ? 0 : 0.8 * ramp(0.25, 0.55, y) * ramp(2.1, 1.8, y),
    // the salve on the face she stands before. Beside the wall his back and shoulders have wiped a strip out of it
    film: f => [film(f, { at: [-0.45, 2.05, WALL], u: [0, 0, 1.22], v: [0, -1.95, 0], dir: [1, 0, 0], reach: 1.6 }, (g, w, d) => { brushed(g, w, d, (x, y) => Math.min(1, y / 0.25, (d - 0.10 - y) / 0.2 + 0.2), { seed: 8, colour: [124, 116, 94], step: 0.105 }); grain(g, 0.95, 6, 8); wipe(g, () => { const a = 0.02, b = STRIP; g.fillStyle = '#000'; g.beginPath(); g.moveTo(a - 0.1, 0.62); g.quadraticCurveTo(0.12, 0.52, b - 0.03, 0.60); g.lineTo(b + 0.015, 1.0); g.lineTo(b - 0.01, 1.4); g.lineTo(b + 0.02, d); g.lineTo(-0.1, d); g.fill(); for (let i = 0; i < 7; i++) scrape(g, [0.05 + i * 0.05, 0.50 + 0.05 * Math.sin(i * 2)], [0.06 + i * 0.05, d], 0.02, { seed: i + 2 }); }); fadeEdges(g, w, d, 0.10, [0, 1, 1, 0]); }, { px: 260 })] },
};
const UNDERS = -0.9;

function build() {
  const s = createSite({ seed: 3 }); const when = (m, ...o) => s.put(m, ...o);
  s.floor({ z: [WALL, 2.0], joints: [WALL, GAP.z1], holes: [GAP], bay: [GAP.x0 - 0.03, GAP.x1 + 0.03], torn: 1.62, joists: [-2.3, -1.4, -0.5, 0.42, 1.14, 1.95] }).cellar({ back: WALL, z: [WALL, 2.0] }).logs({ axis: 'x', at: WALL, from: -2.5, to: 2.8 }).logs({ axis: 'z', at: 2.5, from: WALL, to: 2 }).ties([-1.75, 0.75], { z: [WALL, 2.0] });
  // splinters where he broke the board out
  for (const [x, l, t] of [[GAP.x0, 0.10, 1], [GAP.x0, 0.05, 1], [GAP.x1, 0.09, -1], [GAP.x1, 0.04, -1]]) { const z = WALL + 0.05 + 0.15 * s.r(); s.beam('plank', [x - 0.03 * t, -0.03, z], [x + l * t, -0.035 + 0.02 * s.r(), z + 0.03 * (s.r() - 0.5)], 0.045 * (0.6 + s.r()), 0.03, { face: [0, 1, 0] }); }
  // his way through the ash. Last night only as far as we have seen him come
  const strew = (moments, steps) => ash(s, moments, { x: [-2.5, 1.55], z: [WALL + 0.02, 0.55], holes: [GAP], bay: [GAP.x0 - 0.03, GAP.x1 + 0.03], steps, seed: 6 });
  strew(['night'], [[-2.45, 0.02], [-2.2, 0.02]]); strew(['morning', 'back'], [[-2.45, 0.02], [-1.2, 0.0], [-0.2, -0.05], [0.34, -0.12], [0.62, -0.30]]);
  const c = jacket(COAT); c.position.set(-0.31, 0.004, -0.27); c.rotation.y = -0.12; when(['night', 'morning', 'back'], c); s.coat = c;
  s.move = (p, moment) => { s.coat.visible = moment !== 'night' || !p.coat; };
  return s;
}

const off = k => { const a = [0.24, 0, -0.06], u = Math.sin(Math.PI * k), p = stand(BOY, a, 0.35, { lean: 0.10 + 0.28 * smooth(0.6, 1, k), head: [0, 0.1 + 0.3 * smooth(0.6, 1, k)] }); return { ...p, coat: k < 0.55, hands: k < 0.55 ? [near(0.35, a, -0.05 - 0.10 * u, 0.98 + 0.05 * u, 0.14), near(0.35, a, 0.05 + 0.10 * u, 0.98 + 0.05 * u, 0.14)] : [near(0.35, a, -0.16, 0.80 - 0.42 * smooth(0.55, 1, k), 0.10), near(0.35, a, 0.12, 0.80 - 0.42 * smooth(0.55, 1, k), 0.16)], lamp: [0.40, 0.215, 0.12], empty: true, loose: true }; };
const X = y => y > -0.75 ? 0.775 : flank(y) - 0.31, slope = y => { const d = (X(y + 0.1) - X(y - 0.1)) / 0.2; return Math.atan(d); };
// between the wall and its flank, back to the logs: y is the height of his hips. hold: he still has his hands on the edge of the boards
const between = (y, hold, bend = 0) => { const x = X(y), r = -slope(y), up = hold > 0 ? [[x - 0.17, 0.02, GAP.z1 + 0.10], [x + 0.17, 0.02, GAP.z1 + 0.10]] : null, S = [x + Math.sin(-r) * 0.42, y + Math.cos(r) * 0.42], free = [[S[0] - 0.15, S[1] + 0.36, WALL + 0.16], [S[0] + 0.15, S[1] + 0.36, WALL + 0.16]], hands = hold > 0 ? [0, 1].map(i => mix3(free[i], up[i], hold)) : free, fy = y - 0.60 + bend, fx = X(fy); return { hip: [x, y, WALL + 0.13], yaw: OUT, lean: 0.02, roll: r, head: [0.3, 0.15], hands, feet: [[fx - 0.07, fy, WALL + 0.12], [fx + 0.07, fy + 0.03, WALL + 0.12]], knee: [0.3, 0.1, 1], elbow: [0.25, -0.7, 0.5], empty: true, lamp: [X(y - 1.02), Math.max(CELLAR + 0.215, y - 1.02), WALL + 0.20] }; };
const DOWN = sequence([
  { d: 1.9, mix: 0, f: k => ({ ...go([[-2.2, 0, 0.02], [0.24, 0, -0.06]], {})(k), coat: true }) },
  { d: 1.1, mix: 0.3, f: off },
  { d: 0.9, mix: 0.45, f: k => ({ hip: [0.775, lerp(0.42, 0.20, k), -0.40], yaw: OUT, lean: 0.42, head: [0, 0.2], hands: [[0.60, 0.03, GAP.z1 + 0.12], [0.95, 0.03, GAP.z1 + 0.12]], feet: [[0.70, -0.22 * k, WALL + 0.13], [0.86, -0.18, WALL + 0.13]], knee: [0.3, 0.2, 1], elbow: [0.5, 0.2, -0.6], empty: true, lamp: [0.72, lerp(-0.30, -0.75, k), WALL + 0.16] }) },
  { d: 0.8, mix: 0.4, f: k => between(lerp(0.12, -0.42, k), 1 - smooth(0.75, 1, k)), cue: ({ sound }) => sound.creak(0.3) },
  { d: 1.5, mix: 0.15, f: k => between(lerp(-0.42, CELLAR + 0.52, k * (0.45 + 0.55 * k)), 0, 0.12 * smooth(0.7, 1, k)), cue: ({ sound }) => { sound.squelch(0.8); sound.trickle(0.4); } },
  { d: 1.0, mix: 0.55, f: waits([-0.86, CELLAR, WALL + 0.36], LEFT + 0.6) },
  { d: 0.9, mix: 0.3, f: go([[-0.86, CELLAR, -0.24], [-1.25, CELLAR, -0.10]], {}) },
]);
// this morning there is nothing to go up through: he tries, and lets it be
const push = k => { const a = [-1.00, CELLAR, -0.12], u = smooth(0, 0.25, k) * (1 - smooth(0.80, 1, k)), w = 0.02 * Math.sin(k * 40) * u, p = stand(BOY, a, RIGHT - 0.15, { lean: 0.10 + 0.14 * u, head: [0, lerp(0.05, -0.55, u)] }), low = [near(RIGHT, a, -0.16 * BOY, 0.50 * BOY, 0.17 * BOY), near(RIGHT, a, 0.14, 0.50, 0.12)], hi = [[-0.66 + w, CELLAR + 1.45, -0.02], [-0.66 + w, CELLAR + 1.38, -0.26]]; return { ...p, hands: [0, 1].map(i => mix3(low[i], hi[i], u)), empty: true, lamp: [-1.32, CELLAR + 0.215, 0.14], loose: true }; };
const UP = sequence([
  { d: 1.2, mix: 0, f: go([[-1.85, CELLAR, 0.02], [-1.00, CELLAR, -0.12]], {}) },
  { d: 3.6, mix: 0.4, f: push, cue: ({ sound }) => sound.squelch(0.5), cueAt: 0.9 },
  { d: 1.0, mix: 0.4, f: waits([-1.06, CELLAR, -0.12], OUT - 0.5, { head: [0.2, 0.25] }) },
]);

export default {
  id: 'let', name: 'It let him in', build, growth: GROWTH, saw: GAP.z1 + 0.01, down: DOWN, up: UP, coat: COAT,
  busy: strikes([-1.10, CELLAR, -0.18], RIGHT, [-0.52, CELLAR + 0.90, -0.24], 2.8),
  her: { finds: () => kneel(HER, [-0.80, 0, 0.32], RIGHT + 0.40, { hands: [null, [-0.44, 0.12, 0.02]] }), cut: () => kneel(HER, [-0.95, 0, -0.02], RIGHT, { hands: [[-0.45, 0.42, 0.06], [-0.42, 0.10, -0.06]] }) },
  views: { finds: { from: [-2.35, 1.85, -0.12], at: [0.02, 0.62, -0.10] }, closer: { from: [-1.18, 1.34, -0.02], at: [-0.10, 0.24, -0.20] }, below: { from: [-2.35, CELLAR + 1.60, 1.15], at: [0.10, -1.55, -0.45] } },
  light: { at: [-0.30, 0.95, 0.10], colour: 0xfff0dc, strong: 1.6, reach: 2.4, below: { at: [-0.9, -0.9, 0.5], strong: 2.5, reach: 4 } },
  path: [{ points: [[-2.3, 0.75, 0.0], [0.1, 0.75, 0.0], [0.60, 0.55, -0.2], [0.775, 0.0, -0.3], [0.77, -1.0, -0.3], [0.30, -2.2, -0.3], [-0.45, -2.75, -0.2], [-1.05, -2.72, -0.1]] }],
  shut: [0.775, -0.12, -0.2],
  sizes: { lines: [[[GAP.x0, 0.03, GAP.z1 + 0.04], [GAP.x1, 0.03, GAP.z1 + 0.04], `${OPENING.let.w.toFixed(2)} m`], [[GAP.x0 - 0.04, 0.03, GAP.z0], [GAP.x0 - 0.04, 0.03, GAP.z1], `${OPENING.let.d.toFixed(2)} m, last night`]], hole: { ...OPENING.let, name: 'Last night', from: 'from above' },
    views: { finds: [[[EDGE, 0.95, WALL + 0.01], [EDGE, 0.95, WALL + STRIP], `${STRIP.toFixed(2)} m, his width`], [[-0.70, 0.02, -0.18], [-0.50, 0.02, -0.18], '0.20 m']], closer: [[[EDGE, 1.00, WALL + 0.01], [EDGE, 1.00, WALL + STRIP], `${STRIP.toFixed(2)} m, his width`]] } },
  words: { 'morning below': [[[0.20, -0.62, -0.30], 'The gap was up here']], 'back below': [[[0.20, -0.62, -0.30], 'The gap was up here']] },
  blocked: 'Blocked. Where the gap was there is only growth.',
  status: ['He cannot come back this way.', 'bad'],
  idea: 'The original story. For a few hours the growth had drawn back from the wall, and he slid down between its side and the logs.',
  sees: 'Small bare footprints that walk up to the growth and stop. His jacket lies there, its hem caught under it, and above that a strip as wide as a child is wiped out of the salve.',
  was: 'Nothing. One short piece of floor board beside the wall was rotten, and he kicked it in.',
  follow: 'There is nothing left to follow through. Last night the gap was 0.25 by 0.45 m; this morning the growth lies flat against wall and boards.',
  back: 'No. He has to be got out another way, and she knows it before she sees him.',
  good: 'The strongest story: it let him in and closed behind him. It is also the only one that makes the player afraid for him upstairs.',
  bad: 'She finds no opening, only signs of one, so everything hangs on the jacket and the footprints being read. It takes away the simple way out in the cellar.',
  cost: 'Small. A jacket, two decals, a growth piece, and an answer for the player who burns it back.',
};
