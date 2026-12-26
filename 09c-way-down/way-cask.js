// The Flesh, 09C, way 4: the cask. He has understood that it closes every gap, so he gave one a lining: a slim cask without ends
// through the floor, a second one on top of it, and from there a notched log down to the cellar.
import { THREE, M, CELLAR, createSite } from './build.js';
import { foot, lane, smeared, smin, smax, ramp, sin, len2 } from './growth.js';
import { ash } from './paint.js';
import { liner, shoes, shine, daylight } from './things.js';
import { notchedLog, bag, woods } from '../09-shared/house.js';
import { crate } from '../09-shared/props.js';
import { OPENING } from './sizes.js';
import { sequence, go, waits, climbs, steps, strikes, near, bends, smooth, lerp, mix3, RIGHT, LEFT } from './poses.js';

const INSIDE = OPENING.cask.round, R = INSIDE / 2 + 0.013, X = 0.66, LOW = -0.66, JOIN = 0.34, TOP = 1.20, TILT = 0.13;   // INSIDE: from stave to stave at its ends. LOW, JOIN, TOP: where the two casks begin and end
const axis = y => y > JOIN ? X - (y - JOIN) * Math.tan(TILT) : X, OUTER = R * 1.13 + 0.03;                  // the middle of the casks at any height
const HOLE = { x0: X - 0.27, x1: X + 0.27, z0: -0.27, z1: 0.27 }, BOX = { x: 0.06, z: 0.02, w: 0.46, h: 0.40, d: 0.42 }, FRONT = 0.02, DEEP = 1.02, BRIM = 0.775;
const LOG = { foot: [1.10, CELLAR, 0], top: [X - 0.15, LOW + 0.06, 0] }, LEAN = (LOG.foot[0] - LOG.top[0]) / (LOG.top[1] - LOG.foot[1]);
const inCask = (x, y, z) => Math.max(len2(x - axis(y), z) - OUTER, LOW - y, y - TOP - 0.05);
const BREAKS = [{ x0: HOLE.x0 - 0.01, x1: HOLE.x1 + 0.01, z0: HOLE.z0 - 0.01, z1: HOLE.z1 + 0.01 }, { x0: 1.78, x1: 9, z0: -9, z1: 9 }];
const way = { to: -0.6, at: [-0.99, 0] };

const GROWTH = {
  night: { breaks: BREAKS, solid: inCask, shape: (x, y, z) => y > -0.12 ? smin(foot(smax(y - 2.35, smin(1.62 + 0.14 * y + 0.08 * sin(2 * z) - x, 1.36 + 0.1 * y - Math.abs(z), 0.5), 0.45), y), smax(y - 0.22 - 0.05 * sin(3 * x + 2 * z), 1.12 - x, 0.15), 0.25) : foot(smin(2.02 - 0.05 * (y + 2) + 0.10 * sin(2.2 * z) - x, z + 1.65, 0.5), y - CELLAR) },
  morning: { breaks: BREAKS, solid: inCask, free: (x, y, z) => lane(x, y, z, { ...way, lean: 0.10 }), shape: (x, y, z) => { if (y < -0.12) return smin(foot(smin(1.86 - 0.05 * (y + 2) + 0.12 * sin(2.2 * z) - x, z + 1.35 + 0.1 * sin(2 * x), 0.5), y - CELLAR, 0.3), smax(-0.44 + 0.06 * sin(3 * x + 1.7 * z) - y, Math.max(-0.35 - x, Math.abs(z + 0.1) - 0.95), 0.12), 0.30);
    const d = len2((x - 0.60) * 0.95, z * 0.95), top = DEEP + 1.70 * ramp(0.52, 1.20, d) + 0.05 * sin(2.7 * x + 2.1 * z), room = -lane(x, y, z, { ...way, end: M.lane.end + 0.10, wide: M.lane.wide + 0.10, lean: 0.12 }); return foot(smax(smax(y - Math.min(top, 2.72), room, 0.30), Math.min(FRONT + 0.05 * y + 0.04 * sin(3 * z) - x, 0.74 - Math.abs(z)), 0.25), y, 0.13); },
    salve: (x, y, z) => y < 0 ? 0 : 0.8 * smeared(y, 0.35, 1.7) * ramp(1.2, 0.6, x) * ramp(-0.5, 0.1, sin(1.9 * x + 2.3 * z + y)) },
};

// a square of boards round the rim, like the top of a well, so that nothing creeps over it. Narrower on the side he climbs in from
function brim(half) { const b = bag(woods().old, 77), y0 = BRIM, y1 = BRIM + 0.028, w = 0.205, z1 = half ? 0 : 0.43, o = { rough: 0.004, face: [0, 1, 0] }; const lay = (x0, x1, za, zb, along) => along ? b.beam([(x0 + x1) / 2, (y0 + y1) / 2, za], [(x0 + x1) / 2, (y0 + y1) / 2, zb], x1 - x0, y1 - y0, o) : b.beam([x0, (y0 + y1) / 2, (za + zb) / 2], [x1, (y0 + y1) / 2, (za + zb) / 2], zb - za, y1 - y0, o); lay(-0.36, -w, -0.43, z1, true); lay(w, 0.44, -0.40, z1, true); lay(-w + 0.004, w - 0.004, -0.42, -w, false); if (!half) lay(-w + 0.004, w - 0.004, w, 0.41, false); return b.mesh(); }

function build() {
  const s = createSite({ seed: 13 }); const when = (m, ...o) => s.put(m, ...o);
  s.floor({ holes: [HOLE], bay: [HOLE.x0 - 0.02, HOLE.x1 + 0.02], torn: 1.80, joists: [-2.35, -1.50, -0.65, 0.24, 1.08, 1.70] }).cellar({}).logs({ axis: 'z', at: 2.5, from: -2, to: 2 }).logs({ axis: 'x', at: -2, from: -2.5, to: 2.5 }).ties([-1.75, 0.55]);
  for (const [where, half] of [['whole', false], ['half', true]]) { const a = liner({ r: R, tall: JOIN - LOW, hoops: 3, seed: 5, half, uneven: 0.006 }); a.position.set(X, LOW, 0); const b = liner({ r: R, tall: TOP - JOIN - 0.02, hoops: 3, seed: 8, half, uneven: 0.045 }); b.position.set(X, JOIN + 0.015, 0); b.rotation.z = TILT; b.add(brim(half)); s.add(where, a, b); }
  s.add('both', notchedLog(LOG.foot, LOG.top, { thick: 0.20, step: 0.26 }));
  // the box he climbed up by, and his shoes on it: he went down barefoot
  const box = crate({ w: BOX.d, h: BOX.h, d: BOX.w, seed: 31 }); box.rotation.y = Math.PI / 2; box.position.set(BOX.x, 0, BOX.z); const lid = new THREE.Group(); s.add('both', box); for (let i = 0; i < 3; i++) s.beam('old', [BOX.x - BOX.w / 2 + (i + 0.5) * BOX.w / 3, BOX.h + 0.012, BOX.z - BOX.d / 2 - 0.01], [BOX.x - BOX.w / 2 + (i + 0.5) * BOX.w / 3, BOX.h + 0.012, BOX.z + BOX.d / 2 + 0.01], BOX.w / 3 - 0.006, 0.024, { face: [0, 1, 0] });
  const p = shoes(); p.position.set(-0.085, BOX.h + 0.024, 0.03); p.rotation.y = 0.16; when(['morning', 'back'], p);
  const strew = (moments, steps) => ash(s, moments, { x: [-2.5, 0.30], z: [-0.92, 0.92], steps, seed: 14 }); strew(['night'], [[-2.45, 0.05], [-2.0, 0.05]]); strew(['morning', 'back'], [[-2.45, 0.05], [-1.3, 0.0], [-0.36, 0.03]]);
  const a = axis(TOP), k = INSIDE / 2 - 0.03; for (const [q, w] of [[0, 0.18], [Math.PI / 2, 0.14]]) when(['morning', 'back'], shine([a - k * Math.cos(q), TOP - 0.05, -k * Math.sin(q)], [a + k * Math.cos(q), TOP - 0.05, k * Math.sin(q)], 0.60, { strong: w, lean: [-0.08, 0] }));
  s.put(null, daylight([X - 0.18, X + 0.18], [-0.18, 0.18], LOW, 1.5, { lean: [0.22, 0] }));
  return s;
}

// inside the casks, his arms over his head. y: height of his hips. turn: which way he looks. up: he braces knees and back
const inside = (y, turn, ph = 0, up = 0) => { const x = axis(y), sx = axis(y + 0.45), hy = y + 0.80 + 0.05 * Math.sin(ph), f = near(turn, [axis(y - 0.6), y - lerp(0.62, 0.50, up) + 0.05 * Math.sin(ph) * up, 0], 0, 0, 0.02 * up); return { hip: near(turn, [x, y, 0], 0, 0, -0.095 * up), yaw: turn, lean: 0.02 + 0.05 * up, head: [0, up ? -0.45 : 0.25], hands: [near(turn, [axis(hy), hy, 0], -0.09, 0, 0.02), near(turn, [axis(hy), hy - 0.06, 0], 0.09, 0, 0.02)], feet: [near(turn, f, -0.06, 0, 0), near(turn, f, 0.06, 0.03, 0)], knee: [0.2, 0.1, 1], elbow: [0.25, -0.8, 0.4], empty: true, lamp: [axis(y - 1.0), Math.max(CELLAR + 0.215, y - 1.03), 0.03] }; };
const logs = o => climbs({ foot: LOG.foot, yaw: LEFT, slope: LEAN, back: 0.22, rise: 0.26, wide: 0.14, tight: y => y > -1.4 ? 1 : 0, ...o });
const below = f => k => { const p = f(k); p.hands = p.hands.map(h => h[1] > LOW + 0.05 ? [X + (h[2] > 0 ? 0.02 : -0.02), Math.max(LOW + 0.05, h[1]), h[2]] : h); return p; };
const rim = axis(TOP), E = R * 0.98;
const over = k => { const a = smooth(0, 0.5, k), b = smooth(0.40, 0.95, k), hip = mix3([0.12, BOX.h + 0.70, 0], [rim - 0.10, TOP + 0.13, 0], smooth(0, 0.7, k)); return { hip, yaw: RIGHT, lean: 0.45 - 0.35 * b, head: [0, 0.35], hands: [[rim - 0.05, TOP + 0.045, E], [rim - 0.05, TOP + 0.045, -E]], feet: [mix3([0.10, BOX.h + 0.05, 0.07], mix3([rim - 0.18, TOP + 0.20, 0.10], [rim + 0.08, TOP - 0.42, 0.05], smooth(0.35, 1, a)), a), mix3([0.02, BOX.h + 0.05, -0.07], mix3([rim - 0.20, TOP + 0.18, -0.12], [rim + 0.06, TOP - 0.40, -0.06], smooth(0.4, 1, b)), b)], knee: [0.5, 1, 0.5], elbow: [0.8, 0.2, -0.8], empty: true, lamp: mix3([0.22, BOX.h + 0.24, 0.26], [rim + 0.02, TOP - 0.55, 0.02], smooth(0.05, 0.6, k)) }; };
const DOWN = sequence([
  { d: 1.4, mix: 0, f: go([[-1.95, 0, 0.05], [-0.42, 0, 0.02]], {}) },
  { d: 0.8, mix: 0.25, f: steps([-0.42, 0, 0.02], [0.06, BOX.h + 0.024, 0.0], RIGHT) },
  { d: 1.3, mix: 0.35, f: over },
  { d: 2.0, mix: 0.45, f: k => inside(lerp(1.16, -0.42, k) + 0.02 * Math.sin(k * 16), lerp(RIGHT, LEFT, smooth(0.25, 0.85, k)), k * 14), cue: ({ sound }) => sound.creak(0.5) },
  { d: 2.4, mix: 0.45, f: below(logs({ from: -0.62, to: CELLAR + 0.70 })) },
  { d: 0.9, mix: 0.45, f: waits([1.32, CELLAR, 0.14], RIGHT) },
]);
const UP = sequence([
  { d: 0.6, mix: 0, f: waits([1.36, CELLAR, 0.10], LEFT) },
  { d: 2.4, mix: 0.45, f: below(logs({ from: CELLAR + 0.70, to: -0.70 })) },
  { d: 2.9, mix: 0.5, f: k => inside(lerp(-0.55, 0.98, k + 0.02 * Math.sin(k * 25)), lerp(LEFT, RIGHT, smooth(0.2, 0.7, k)), k * 25, 1), cue: ({ sound }) => sound.creak(0.5) },
  { d: 1.2, mix: 0.45, f: k => { const p = over(1 - k); p.yaw = lerp(RIGHT, RIGHT, k); return p; } },
  { d: 0.8, mix: 0.4, f: k => steps([0.06, BOX.h + 0.024, 0.0], [-0.42, 0, 0.02], LEFT)(k) },
  { d: 1.2, mix: 0.3, f: go([[-0.42, 0, 0.02], [-1.85, 0, 0.05]], {}) },
]);

export default {
  id: 'cask', name: 'The cask', build, growth: GROWTH, saw: 0, down: DOWN, up: UP,
  busy: strikes([1.34, CELLAR, 0.06], RIGHT, [1.86, CELLAR + 0.92, 0.0], 2.8),
  her: { finds: () => bends([-0.42, 0, -0.46], 1.15, { lean: 0.46, hand: null, other: [0.30, TOP - 0.10, -0.14], head: [0.1, 0.4] }), cut: () => bends([-0.42, 0, -0.18], RIGHT, { lean: 0.46, hand: null, other: [0.34, TOP + 0.05, 0.08], head: [0, 0.4] }) },
  views: { finds: { from: [-2.10, 2.16, 0.42], at: [0.38, 0.86, 0.02] }, closer: { from: [-0.34, 2.02, -0.62], at: [0.46, 0.94, 0.02] }, below: { from: [-0.75, CELLAR + 1.60, 1.35], at: [0.86, -1.35, -0.05] } },
  light: { at: [X - 0.03, 0.58, 0.0], strong: 1.15, reach: 1.5, below: { at: [X + 0.05, LOW - 0.25, 0.10], strong: 1.5, reach: 3.6 } },
  path: [{ points: [[-2.3, 0.75, 0.1], [-0.35, 0.80, 0.1], [0.12, 1.30, 0.1], [0.40, 1.62, 0.1], [axis(1.2), 1.36, 0.1], [axis(0.5), 0.5, 0.1], [X, -0.5, 0.1], [0.86, -1.3, 0.1], [1.20, -2.45, 0.1], [1.52, -2.55, 0.1]] }],
  sizes: { lines: [[[rim - INSIDE / 2, TOP + 0.04, 0], [rim + INSIDE / 2, TOP + 0.04, 0], `${INSIDE.toFixed(2)} m`], [[0.0, 0, 0.50], [0.0, DEEP, 0.50], `${DEEP.toFixed(2)} m deep`]], hole: { ...OPENING.cask, name: 'Cask', from: 'from above' } },
  status: ['He can come back, as long as the staves hold.', 'good'],
  idea: 'He has seen the growth close every gap. So he gave his gap a lining: a cask without ends, set through it like the wall of a well.',
  sees: 'The rim of a slim cask standing chest-deep in the growth, a square of boards round it as on a well, light coming up out of it. In front of it a box to climb on, and on the box a pair of small shoes, side by side.',
  was: 'Two old herring casks, both ends knocked out, and a square of boards round the rim so that nothing creeps over it. Everything has gone wrong around them, and they still do what a cask does.',
  follow: 'It is 0.36 m across inside, and round: no corner to turn a shoulder into.',
  back: 'Yes, back and knees against the staves, as boys go up a chimney. The staves creak, so it will not stay open for ever.',
  good: 'It shows a clever boy, and it teaches a rule the cellar can use: hard things keep the growth out. The hoops give his way back a clock of its own.',
  bad: 'She will want to know why he needed no help to set up two casks. Raised above the growth and round, it is the opening that needs the most care to stay a cask and nothing else.',
  cost: 'Medium: two casks, a square of boards, a log and a growth piece shaped round them, and he has to climb out of a tube. If the staves are to break on screen, it becomes a destruction scene of its own.',
};
