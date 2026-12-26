// The Flesh, 09C, way 5: over the top. The house has its own ladder, from the cellar through a hatch and up to the loft, but it
// stands behind the growth. The only way left leads over it, flat under the beams.
import { THREE, M, CELLAR, BEAM, createSite, bag, woods } from './build.js';
import { foot, lane, film, smeared, smax, ramp, sin } from './growth.js';
import { ash, strew, grain, wipe, palm, fadeEdges } from './paint.js';
import { stool, tubOver, daylight } from './things.js';
import { chest, ladder } from '../09-shared/props.js';
import { OPENING } from './sizes.js';
import { stand, crawl, sequence, go, waits, climbs, steps, strikes, near, smooth, lerp, mix3, BOY, HER, RIGHT, LEFT, OUT } from './poses.js';

const LOW = OPENING.over.band, TOP = BEAM - LOW, FRONT = 0.10, FAR = 1.44, WAS = 2.12;               // LOW: what it has left under the beams. WAS: how high it stood last night
const HATCH = { x0: 1.62, x1: 2.28, z0: -0.36, z1: 0.36 }, LEAN = 0.06, at = y => 2.09 + LEAN * y, UP = 3.02, FOOT = [at(CELLAR), CELLAR, 0];
// the pile stands across the lane, so that she sees it as steps: the free end of the chest, the rim of the tub, the stool
const CHEST = { x: -0.22, z: -0.10, w: 1.10, d: 0.56, h: 0.60 }, TUB = { x: -0.22, z: -0.36, r: 0.27, h: 0.38 }, STOOL = { x: -0.22, z: -0.36, h: 0.42 }, S1 = CHEST.h + 0.035, S2 = S1 + TUB.h, S3 = S2 - 0.045 + STOOL.h;
const STEP = [[-0.86, 0, 0.16], [-0.24, S1, 0.16], [-0.22, S2, -0.12], [STOOL.x, S3, STOOL.z]], ZUP = -0.34;      // where he puts his feet, and how far to the side he goes over the edge
const BREAKS = [{ x0: 0.30, x1: 1.24, z0: -1.4, z1: 0.9 }], way = { to: -0.5, at: [-0.86, 0] };
const beyond = (x, y, z) => Math.max(FAR + 0.02 - x, Math.abs(z) - 0.92 - 0.03 * y, -0.15 - y);            // the free corner behind it, where the ladder stands
const over = (x, y, z, h) => Math.max(h - y, Math.abs(z) - 0.62, -1.0 - x);                                // the slot he crawls through

const GROWTH = {
  night: { breaks: BREAKS, top: BEAM + 0.1, free: beyond, shape: (x, y, z) => y > -0.12 ? foot(smax(smax(y - WAS - 0.10 * sin(2.1 * z + x), FRONT + 0.22 + 0.12 * y - x, 0.35), smax(-beyond(x, y, z), Math.abs(z) - 1.35, 0.3), 0.3), y) : foot(smax(x - 0.76 - 0.06 * sin(2 * z + y), Math.max(0.18 - x, z - 0.55), 0.35), y - CELLAR) },
  morning: { breaks: BREAKS, amount: 0.5, step: 0.004, free: (x, y, z) => Math.min(beyond(x, y, z), over(x, y, z, TOP), lane(x, y, z, { ...way, lean: 0.10 })), shape: (x, y, z) => { if (y < -0.12) return foot(smax(x - 1.04 - 0.10 * sin(2 * z + y), Math.max(-0.35 + 0.10 * sin(1.7 * z) - x, z - 0.62), 0.35), y - CELLAR, 0.3);
    const slot = Math.min(y - TOP - 0.02, 1.30 - Math.abs(z)), room = -lane(x, y, z, { ...way, end: M.lane.end + 0.10, wide: M.lane.wide + 0.10, lean: 0.10 }); return foot(smax(smax(slot, room, 0.06), -beyond(x, y, z), 0.30), y, 0.13); },
    salve: (x, y, z) => y < 0 ? 0 : 0.8 * smeared(y, 0.45, 2.0) * ramp(0.6, 0.0, x) * ramp(-0.4, 0.2, sin(1.9 * z + 1.3 * x + y)),
    // years of dust and chaff have come down on it from the loft. He has laid two boards over it, and put his hands down beside them
    film: f => [film(f, { at: [FRONT + 0.20, BEAM - 0.02, -0.56], u: [FAR - FRONT - 0.34, 0, 0], v: [0, 0, 1.12], dir: [0, -1, 0], reach: 0.60 }, (g, w, d) => { strew(g, w, d, (x, z) => Math.max(0, Math.min(1, (Math.min(z, d - z) - 0.10) / 0.12, (x - 0.06) / 0.14, (w - x - 0.10) / 0.10)), { colour: [172, 150, 116], n: 900, a: [0.30, 0.6], r: [0.05, 0.16], seed: 5 }); grain(g, 0.5, 8); const m = d / 2; wipe(g, () => { g.globalAlpha = 0.9; for (let i = 0; i < 5; i++) palm(g, 0.24 + i * 0.22, m + (i % 2 ? 0.36 : -0.36), i % 2 ? 0.25 : -0.25, i % 2 === 0, { colour: [0, 0, 0], alpha: 1, size: 1.25 }); }); fadeEdges(g, w, d, 0.13); }, { px: 300 })] },
};

function build() {
  const s = createSite({ seed: 17 }); 
  s.floor({ joints: [HATCH.z0, HATCH.z1], holes: [HATCH], bay: [HATCH.x0 - 0.02, HATCH.x1 + 0.02], joists: [-2.3, -1.4, -0.5, 0.4, 1.34, 2.28] }).cellar({}).logs({ axis: 'z', at: 2.5, from: -2, to: 2 }).logs({ axis: 'x', at: -2, from: -2.5, to: 2.5 }).logs({ axis: 'x', at: 2.29, from: -2.5, to: 2.5 }).ties([-1.62, -0.72, 0.18, 1.08, 1.98], { loft: [-0.78, 2.5], at: 0.02 });
  const c = chest({ w: CHEST.w, d: CHEST.d, h: CHEST.h, seed: 5 }); c.rotation.y = -Math.PI / 2; c.position.set(CHEST.x, 0, CHEST.z); const t = tubOver({ r: TUB.r, tall: TUB.h }); t.position.set(TUB.x, S1, TUB.z); const o = stool({ tall: STOOL.h }); o.position.set(STOOL.x, S2 - 0.045, STOOL.z); o.rotation.y = 0.4; s.add('both', c, t, o);
  const l = ladder({ l: (UP - CELLAR) * Math.hypot(1, LEAN), w: 0.42, rungs: 23, seed: 15 }); l.position.set(...FOOT); l.rotation.set(0, 0, 0); l.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(LEAN, 1, 0).normalize(), new THREE.Vector3(-1, LEAN, 0).normalize())); s.add('both', l);
  // the lid of the hatch, thrown back against the wall
  for (let i = 0; i < 3; i++) s.beam('old', [HATCH.x1 + 0.05, 0.0, HATCH.z0 + (i + 0.5) * 0.24], [HATCH.x1 + 0.17, 0.70, HATCH.z0 + (i + 0.5) * 0.24], 0.232, 0.035, { face: [-1, 0.2, 0] });
  const film1 = (moments, steps1) => ash(s, moments, { x: [-2.5, 0.20], z: [-0.92, 0.92], steps: steps1, seed: 19 }); film1(['night'], [[-2.45, 0.05], [-2.1, 0.05]]); film1(['morning', 'back'], [[-2.45, 0.05], [-1.5, 0.08], [-0.82, 0.16]]);
  for (const e of [-1, 1]) for (const [a, b] of [[0, 0]]) s.put(['morning', 'back'], ((g) => { g.beam([FRONT + 0.05 + 0.03 * e, TOP + 0.030, e * 0.135 + a], [FAR + 0.02 - 0.05 * e, TOP + 0.030, e * 0.130 + b], 0.255, 0.030, { face: [0, 1, 0], rough: 0.004 }); return g.mesh(); })(bag(woods().old, 40 + e)));
  s.put(null, daylight([HATCH.x0 + 0.05, HATCH.x1 - 0.05], [HATCH.z0 + 0.05, HATCH.z1 - 0.05], -0.28, 2.1, { lean: [0.2, 0] }));
  return s;
}

// flat on his belly: his chest is 0.22 m deep, the slot is 0.30
const flat = (x, y, yaw, ph, z = 0) => { const a = 0.09 * Math.sin(ph), b = -a, p = [x, y, z]; return { hip: near(yaw, p, 0.02 * Math.sin(ph), 0.112, -0.30), yaw, lean: 1.50, roll: 0.05 * Math.sin(ph), head: [0.15 * Math.sin(ph), -0.62], hands: [near(yaw, p, -0.20, 0.05, 0.38 + a), near(yaw, p, 0.20, 0.05, 0.38 + b)], feet: [near(yaw, p, -0.13, 0.05, -0.88 + b), near(yaw, p, 0.13, 0.05, -0.88 + a)], knee: [1, -0.15, 0.4], elbow: [1, -0.2, -0.2], empty: true, lamp: near(yaw, p, 0.20 * (yaw > 0 ? -1 : 1), 0.225, 0.56), loose: true }; };
const knees = (x, y, yaw, ph, low, z = 0) => ({ ...crawl(BOY, [x, y, z], yaw, ph, { low }), empty: true, lamp: [x + (yaw > 0 ? 1 : -1) * 0.42, y + 0.225, z + 0.22], loose: true });
const pull = (top, yaw = RIGHT) => k => { const u = smooth(0, 1, k); return { hip: [lerp(STOOL.x + 0.02, FRONT + 0.16, u), lerp(S3 + 0.60, top + 0.26, smooth(0, 0.8, k)), ZUP], yaw, lean: lerp(0.15, 1.25, smooth(0.25, 1, k)), head: [0, -0.35], hands: [[lerp(FRONT + 0.16, FRONT + 0.62, u), top + 0.04, ZUP + 0.17], [lerp(FRONT + 0.16, FRONT + 0.55, u), top + 0.04, ZUP - 0.17]], feet: [[lerp(STOOL.x + 0.03, FRONT - 0.20, smooth(0.3, 1, k)), lerp(S3 + 0.05, top + 0.05, smooth(0.35, 1, k)), ZUP + 0.08], [lerp(STOOL.x - 0.03, FRONT - 0.12, smooth(0.5, 1, k)), lerp(S3 + 0.05, top + 0.05, smooth(0.5, 1, k)), ZUP - 0.08]], knee: [0.8, 0.2, 0.6], empty: true, lamp: [lerp(FRONT + 0.22, FRONT + 0.60, u), top + 0.225, ZUP + 0.26], loose: true }; };
const on = o => climbs({ foot: FOOT, yaw: RIGHT, slope: LEAN, back: 0.24, rise: 0.285, wide: 0.26, tight: () => 0, cord: 0.95, ...o });
const turnIn = (y, k) => { const c = on({ from: 1.98, to: 1.98 })(0), x = lerp(FAR - 0.18, c.hip[0], k); return { ...c, hip: [x, lerp(y + 0.22, c.hip[1], smooth(0.2, 1, k)), 0], lean: lerp(1.2, c.lean, k), hands: [[lerp(FAR + 0.10, at(2.62), smooth(0, 0.4, k)), lerp(y + 0.05, 2.62, smooth(0, 0.4, k)), 0.15], [lerp(FAR + 0.05, at(2.35), smooth(0, 0.5, k)), lerp(y + 0.05, 2.35, smooth(0, 0.5, k)), -0.15]], feet: [mix3([FAR - 0.80, y + 0.06, 0.10], c.feet[0], smooth(0.35, 1, k)), mix3([FAR - 0.85, y + 0.06, -0.10], c.feet[1], smooth(0.45, 1, k))], lamp: [lerp(FAR - 0.02, 1.55, k), lerp(y + 0.24, 1.35, k), 0.26] }; };
const AWAY = Math.PI;
const DOWN = sequence([
  { d: 1.0, mix: 0, f: go([[-2.1, 0, 0.05], STEP[0]], {}) },
  { d: 0.75, mix: 0.2, f: steps(STEP[0], STEP[1], RIGHT), cue: ({ sound }) => sound.knock(0.5), cueAt: 0.5 },
  { d: 0.65, mix: 0.25, f: steps(STEP[1], STEP[2], AWAY), cue: ({ sound }) => sound.knock(0.4), cueAt: 0.4 },
  { d: 0.6, mix: 0.12, f: steps(STEP[2], STEP[3], AWAY), cue: ({ sound }) => sound.creak(0.4), cueAt: 0.4 },
  { d: 1.0, mix: 0.3, f: pull(WAS) },
  { d: 1.0, mix: 0.25, f: k => knees(lerp(FRONT + 0.45, FAR - 0.10, k), WAS + 0.02, RIGHT, k * 4, 0.1, ZUP * (1 - smooth(0, 1, k))) },
  { d: 0.9, mix: 0.3, f: k => turnIn(WAS, k) },
  { d: 2.9, mix: 0.15, f: on({ from: 1.98, to: CELLAR + 0.70 }) },
  { d: 0.6, mix: 0.4, f: waits([1.56, CELLAR, 0.10], LEFT) },
]);
const UPWARD = sequence([
  { d: 0.5, mix: 0, f: waits([1.52, CELLAR, 0.08], RIGHT) },
  { d: 2.7, mix: 0.4, f: on({ from: CELLAR + 0.70, to: 2.42 }) },
  { d: 0.9, mix: 0.4, f: k => { const p = flat(lerp(FAR + 0.36, FAR - 0.06, k), TOP + 0.01, LEFT, k * 3), c = on({ from: 2.42, to: 2.60 })(k); p.hip = mix3(c.hip, p.hip, smooth(0.1, 0.9, k)); p.lean = lerp(0.6, 1.50, k); p.feet = [mix3(c.feet[0], p.feet[1], smooth(0.4, 1, k)), mix3(c.feet[1], p.feet[0], smooth(0.5, 1, k))]; return p; } },
  { d: 2.0, mix: 0.2, f: k => flat(lerp(FAR - 0.06, FRONT + 0.30, k), TOP + 0.01, LEFT, 3 + k * 14, ZUP * smooth(0, 1, k)), cue: ({ sound }) => sound.trickle(0.4) },
  // no room to sit up: he swings round on his belly, and lets his feet down first
  { d: 1.0, mix: 0.15, f: k => { const q = smooth(0, 1, k); return { ...flat(lerp(FRONT + 0.30, FRONT + 0.52, q), TOP + 0.01, LEFT - Math.PI * q, 17 + k * 6, ZUP), lamp: [FRONT + 0.16 + 0.1 * q, TOP + 0.235, ZUP + 0.30] }; } },
  { d: 1.2, mix: 0.35, f: k => { const p = pull(TOP)(1 - k); return { ...p, lamp: [lerp(FRONT + 0.05, STOOL.x + 0.24, k), lerp(TOP + 0.225, S3 + 0.52, k), ZUP + 0.28] }; } },
  { d: 0.7, mix: 0.35, f: steps(STEP[3], STEP[2], OUT) },
  { d: 0.6, mix: 0.12, f: steps(STEP[2], STEP[1], OUT) },
  { d: 0.7, mix: 0.25, f: steps(STEP[1], STEP[0], LEFT) },
  { d: 0.7, mix: 0.15, f: go([STEP[0], [-2.1, 0, 0.05]], {}) },
]);

export default {
  id: 'over', name: 'Over the top', build, growth: GROWTH, saw: 0, down: DOWN, up: UPWARD,
  busy: strikes([1.52, CELLAR, 0.10], LEFT, [1.00, CELLAR + 0.92, 0.04], 2.8),
  her: { finds: () => ({ ...stand(HER, [-0.70, 0, 0.60], RIGHT + 0.30, { head: [0, -0.62], lean: -0.05 }), hands: [null, [-0.36, 0.70, 0.36]] }), cut: () => ({ ...stand(HER, [-1.45, 0, -0.02], RIGHT, { head: [0, -0.55], lean: -0.03 }), hands: [[-0.98, 1.42, 0.14], null] }) },
  views: { finds: { from: [-2.42, 1.62, -0.22], at: [-0.1, 1.62, -0.02], fov: 76, fill: 1.1 }, closer: { from: [-0.06, 3.00, 0.03], at: [1.7, 2.72, -0.02], fov: 58 }, below: { from: [0.42, CELLAR + 1.60, 1.80], at: [1.80, -1.62, -0.05] } },
  light: { at: [1.78, 2.45, 0.30], strong: 7, reach: 3.2, below: { at: [1.95, -0.55, 0.0], strong: 4, reach: 3.6 } },
  path: [{ points: [[-2.3, 0.75, 0.1], [-1.0, 0.85, 0.1], [-0.42, 1.45, 0.1], [-0.16, 2.45, 0.1], [0.18, TOP + 0.14, 0.1], [1.3, TOP + 0.14, 0.1], [1.88, 2.4, 0.1], [1.84, 0.4, 0.1], [1.72, -1.6, 0.1], [1.58, -2.6, 0.1]] }],
  sizes: { lines: [[[FRONT - 0.02, TOP, 0.42], [FRONT - 0.02, BEAM, 0.42], `${LOW.toFixed(2)} m`], [[-0.10, 0, 0.72], [-0.10, TOP, 0.72], `${TOP.toFixed(2)} m`]], hole: { ...OPENING.over, name: 'Slot', from: 'from the front' } },
  status: ['He can come back this way.', 'good'],
  idea: 'The house has a ladder down to the cellar, but the growth stands in front of it. He piled up what he could find and crawled over.',
  sees: 'A chest, a wash tub and a stool, piled up in steps as a child needs them. Above them a strip of light under the beams, and two boards he has pushed across.',
  was: 'The way everyone used until this week: one long ladder from the cellar through a hatch and up to the loft. Its top shows at the far end of the slot.',
  follow: 'The growth has left 0.30 m under the beams. The pile carries a boy, and she cannot make herself flatter than 0.36 m.',
  back: 'Yes, flat on his belly. By the next visit it may stand a hand higher, and then he cannot.',
  good: 'It uses the size of the growth itself, and she has to look up, which no other way asks for. The growth is the obstacle and the path at once.',
  bad: 'Players seldom look up, and it is the longest route to understand. It also shows her a ladder she cannot reach, so she will try to burn her way to it.',
  cost: 'Medium. Growth up to the beams, with the ladder of the house behind it. The night is never shown, and on the way back one sees only the ladder.',
};
