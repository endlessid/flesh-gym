// The Flesh, 09C, way 2: a hen ladder. He brought it from the henhouse and stood it in a hole one broad board wide.
import { M, CELLAR, createSite } from './build.js';
import { lane, foot, smeared, smin, smax, ramp, sin } from './growth.js';
import { ash, scrape } from './paint.js';
import { henLadder } from '../09-shared/props.js';
import { along, feather, shine, daylight } from './things.js';
import { OPENING } from './sizes.js';
import { sequence, go, waits, climbs, strikes, stand, kneel, smooth, lerp, mix3, BOY, HER, RIGHT, LEFT } from './poses.js';

const HOLE = { x0: 0.30, x1: 0.30 + OPENING.hen.d, z0: -OPENING.hen.w / 2, z1: OPENING.hen.w / 2 };   // half a metre of the broadest board taken up
const SLOPE = 0.27, TOP = 0.58, at = y => 0.73 + SLOPE * y, FEED = 1.55;                         // the ladder: metres it leans for every metre up, how far it sticks out, how far he has let it down when we first see him
const FOOT = [at(CELLAR), CELLAR, 0], long = (TOP - CELLAR) * Math.hypot(1, SLOPE);

const mass = (y, top, d) => smax(y - top, d, 0.45);
const GROWTH = {
  night: { breaks: [{ x0: 1.80, x1: 9, z0: -9, z1: 9 }], shape: (x, y, z) => y > -0.12 ? foot(mass(y, 2.35 + 0.2 * sin(1.3 * z), smin(2.02 + 0.10 * y + 0.16 * sin(1.6 * z) - x, Math.abs(z) * -1 + 1.42 + 0.10 * y + 0.10 * sin(1.4 * x), 0.5)), y) : foot(smin(1.55 - 0.10 * (y + 2) + 0.14 * sin(2.1 * z) - x, z + 1.62, 0.5), y - CELLAR) },
  morning: { breaks: [{ x0: 1.80, x1: 9, z0: -9, z1: 9 }], free: (x, y, z) => lane(x, y, z, { to: 0.5, at: [0.55, 0], lean: 0.10 }), shape: (x, y, z) => y > -0.12 ? foot(mass(y, 2.72 + 0.16 * sin(1.1 * x + 0.8 * z), -lane(x, y, z, { to: 0.5, at: [0.55, 0], end: M.lane.end + 0.10, wide: M.lane.wide + 0.10, lean: 0.13 })), y, 0.16) : foot(smin(1.12 - 0.12 * (y + 2) + 0.16 * sin(2.1 * z) - x, z + 1.30 + 0.1 * sin(1.7 * x), 0.5), y - CELLAR, 0.3), salve: (x, y, z) => y < 0 ? 0 : 0.8 * smeared(y) * ramp(1.75, 1.35, x) * ramp(-0.3, 0.3, sin(1.7 * x + 1.1 * z + 0.6 * y)) },
};

function build() {
  const s = createSite({ seed: 2 }); s.floor({ holes: [HOLE], bay: [HOLE.x0 - 0.02, HOLE.x1 + 0.02], torn: 1.80, joists: [-2.4, -1.55, -0.70, 0.17, 0.93, 1.72] }).cellar({}).logs({ axis: 'z', at: 2.5, from: -2, to: 2 }).logs({ axis: 'x', at: -2.0, from: -2.5, to: 2.5 }).ties([-1.75, 0.55]);
  // both side edges of the ladder have drawn a line through the ash, all the way from the door
  const strew = (moments, steps) => ash(s, moments, { x: [-2.5, 1.5], z: [-0.92, 0.92], holes: [HOLE], bay: [HOLE.x0 - 0.02, HOLE.x1 + 0.02], steps, also: g => { for (const e of [-1, 1]) scrape(g, [-2.5, e * 0.12 - 0.10], [HOLE.x0 - 0.02, e * 0.12], 0.026, { seed: 4 + e }); } }); strew(['night'], [[-2.45, 0.30], [-1.5, 0.28]]); strew(['morning', 'back'], [[-2.45, 0.30], [-1.2, 0.27], [-0.35, 0.22], [0.12, 0.10]]);
  const l = henLadder({ l: long, w: 0.24, step: 0.24 }); s.add('both', l);
  const f = [[0.06, -0.36, 0.4, 0.13], [0.98, 0.40, 2.2, 0.12], [-0.62, 0.36, 1.2, 0.11], [0.62, -0.62, 5.1, 0.12]].map(([x, z, a, k], i) => { const o = feather(k, i === 2 ? 1 : 0); o.position.set(x, 0.006, z); o.rotation.y = a; return o; }); s.add('both', ...f);
  const g = shine([HOLE.x0 + 0.02, 0, 0.02], [HOLE.x1 - 0.12, 0, 0.02], 0.75, { strong: 0.16 }); s.put(['morning', 'back'], g);
  s.put(null, daylight([HOLE.x0 + 0.03, HOLE.x1 - 0.08], [HOLE.z0 + 0.03, HOLE.z1 - 0.03], -0.10, 2.0, { lean: [0.30, 0] }));
  // up: how far it still has to go down. tip: 0 while he holds it upright .. 1 leaning where it stays
  s.move = p => { const k = p.tip ?? 1, slope = lerp(0.02, SLOPE, k), x = lerp(0.60, at(0), k), y = CELLAR + (p.ladder ?? 0); along(l, [x + slope * y, y, 0], [x, 0, 0], [-1, 0, 0]); };
  return s;
}

// letting it down hand over hand: three strokes, then its foot is on the cellar floor
const feeds = q => { const k = Math.min(0.9999, q / 0.80), tip = smooth(0.80, 1, q), n = Math.min(2, Math.floor(k * 3)), f = k * 3 - n, d = smooth(0, 0.70, f), off = FEED * (1 - (n + d) / 3), hy = tip > 0 ? 0.56 : f < 0.72 ? lerp(1.12, 0.62, d) : lerp(0.62, 1.12, smooth(0.72, 1, f)), slope = lerp(0.02, SLOPE, tip), x = lerp(0.60, at(0), tip) + slope * hy - 0.03, p = stand(BOY, [0.14, 0, 0.02], RIGHT, { lean: 0.16 + 0.22 * d + 0.25 * tip, head: [0, 0.25] }); return { ...p, hands: [[x, hy + 0.05, 0.09], [x, hy - 0.05, -0.09]], empty: true, ladder: off, tip, lamp: mix3([0.02, 0.215, 0.25], [0.40, 0.34, 0.10], tip), loose: true }; };
const on = o => climbs({ foot: FOOT, yaw: RIGHT, slope: SLOPE, back: 0.22, rise: 0.24, wide: 0.20, behind: 0.20, tight: y => y > -1.0 && y < 0.5 ? 1 : 0, ...o });
const hold = f => k => { const p = f(k); p.hands = p.hands.map(h => h[1] > TOP - 0.03 ? [at(TOP - 0.03), TOP - 0.03, h[2]] : h); return p; };      // he cannot hold on higher than the ladder goes
const DOWN = sequence([
  { d: 1.2, f: k => ({ ...go([[-1.50, 0, 0.10], [0.06, 0, 0.04]], {})(k), ladder: FEED, tip: 0 }), mix: 0 },
  { d: 1.9, f: feeds, cue: ({ sound }) => sound.creak(0.4), cueAt: 0.2 },
  { d: 4.4, mix: 0.7, f: hold(on({ from: 0.50, to: CELLAR + 0.70 })), cue: ({ sound }) => sound.knock(0.4), cueAt: 0.0 },
  { d: 1.5, mix: 0.4, f: go([[-0.42, CELLAR, 0.04], [-0.12, CELLAR, 0.24], [0.38, CELLAR, 0.24]], {}) },
]);
const UP = sequence([
  { d: 1.3, f: go([[0.42, CELLAR, 0.24], [-0.10, CELLAR, 0.26], [-0.45, CELLAR, 0.08]], {}), mix: 0 },
  { d: 4.6, mix: 0.6, f: hold(on({ from: CELLAR + 0.70, to: 0.44 })) },
  { d: 0.9, mix: 0.5, f: waits([0.06, 0, 0.03], LEFT) },
  { d: 1.4, mix: 0.3, f: go([[0.02, 0, 0.04], [-1.75, 0, 0.10]], {}) },
]);

export default {
  id: 'hen', name: 'A hen ladder', build, growth: GROWTH, saw: 0, down: DOWN, up: UP,
  busy: strikes([0.62, CELLAR, 0.06], RIGHT, [1.12, CELLAR + 0.92, 0.0], 2.8),
  her: { finds: () => kneel(HER, [-0.22, 0, -0.52], 1.05, { hands: [null, [0.22, 0.05, -0.34]] }), cut: () => kneel(HER, [-0.42, 0, -0.10], RIGHT, { hands: [[-0.02, 0.40, 0.10], [0.20, 0.06, -0.24]] }) },
  views: { finds: { from: [-1.95, 1.98, 0.36], at: [0.56, 0.14, -0.10] }, closer: { from: [-0.42, 1.42, 0.10], at: [0.60, -0.10, 0.0] }, below: { from: [-1.55, CELLAR + 1.60, 1.55], at: [0.34, -1.45, -0.10] } },
  light: { at: [0.42, -0.42, 0.02], strong: 3.2, below: { at: [0.40, -0.62, 0.0], strong: 4, reach: 4 } },
  path: [{ points: [[-2.3, 0.75, 0.2], [-0.5, 0.75, 0.2], [0.30, 0.62, 0.2], [0.46, 0.0, 0.1], [0.18, -1.2, 0.1], [-0.18, -2.45, 0.1], [0.05, -2.62, 0.2], [0.62, -2.60, 0.2]] }],
  sizes: { lines: [[[HOLE.x0, 0.02, HOLE.z1 + 0.05], [HOLE.x1, 0.02, HOLE.z1 + 0.05], `${OPENING.hen.d.toFixed(2)} m`], [[HOLE.x0 - 0.05, 0.02, HOLE.z0], [HOLE.x0 - 0.05, 0.02, HOLE.z1], `${OPENING.hen.w.toFixed(2)} m`]], hole: { ...OPENING.hen, name: 'Hole', from: 'from above' } },
  status: ['He can come back this way.', 'good'],
  idea: 'He carried the hen ladder over, took up half a metre of the broadest board and stood the ladder in the hole.',
  sees: 'A hen ladder where no hen goes, its end sticking out of the floor. Two scraped lines lead to it from the door, with a feather or two beside them.',
  was: 'It leaned on the henhouse. It is one thin plank with battens across, made for something that weighs two kilos.',
  follow: 'The hole is as wide as one board, and she is wider. The plank carries thirty kilos, and would snap under her.',
  back: 'Yes, as easily as he went down. Unless somebody takes the ladder away.',
  good: 'It needs no explaining: something from the yard, in the wrong place. It is the only one that shows he planned it and did the work himself.',
  bad: 'She could widen the hole or pull the ladder up, so the game has to answer both. A hole in the middle of a floor is also the plainest of the seven.',
  cost: 'Small: one static ladder and one floor piece with a hole. His climb is the only animation, and a ladder climb is the likeliest one for the game to have already.',
};
