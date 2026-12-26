// The Flesh, 09A: ten ways the growth can take the granary, each in three states.
//
// Every state is one field, negative inside, in metres. The room: x -3.5 .. 3.5, z -4.5 (back) .. 4.5 (front, the door), floor at 0.
// They differ in what the lane is, the morning after: beside it, through it, over it, under it, along it, outside it, between the boards, behind the bins, under the boards, inside it.
import { METRICS as M } from '../09-shared/metrics.js';
import { HOUSE } from '../09-shared/house.js';
import { smin, smax, clamp, ramp, sin, len2, relief, drift, steps, ball, block, wall, trunk, cover, mix } from '../09-shared/body.js';

const { x0, x1, z0, z1, h } = HOUSE, L = M.lane, HW = L.wide / 2, BIN = 1.15;
const d3 = [0, 0, 0];
// the accepted surface, laid over any shape: pushed about a little, with swells and sagging bellies. Quieter near the floor
const skinned = (shape, amount = 0.8, step = 0.03) => (x, y, z) => { drift(x, y, z, d3); return shape(x + d3[0] * 0.8, y + d3[1] * 0.5, z + d3[2] * 0.8) - relief(x, y, z) * amount * ramp(-0.1, 0.35, y) - steps(y, x, z, 0.55, step); };
// distance from a path on the floor, [[x, z], ...]
export const fromPath = (x, z, P) => { let d = 99; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1); d = Math.min(d, len2(x - ax - ux * t, z - az - uz * t)); } return d; };
// the hay loft of one of the plans: how high it hangs on the wall, how steeply it lies after it has come down, where its edge ends up
export const LOFT = { y: 2.72, wide: 2.75, fall: 0.74, edge: -1.18, z0: -4.4, z1: 1.45 };
// room kept free for her: a slot along a path, `wide` across, up to `high`, and wider at its end
const lane = (x, y, z, P, { wide = L.wide, high = 9, end = L.end, lean = 0.06 } = {}) => { const e = P[P.length - 1], u = (x - e[0]) * 0.966 + (z - e[1]) * 0.259, v = (z - e[1]) * 0.966 - (x - e[0]) * 0.259, side = Math.min(fromPath(x, z, P) - wide / 2, Math.max(Math.abs(u), Math.abs(v)) - end * 0.46) - lean * y; return smax(side, y - high, 0.35); };
// everything free outside the room
const inRoom = (x, y, z) => Math.max(x0 - 0.02 - x, x - x1 - 0.02, z0 - 0.02 - z, z - z1 - 0.02, y - h - 0.25);
// where it broke through the floor, and the stump that stands in the break
export const BREAK = { x: -0.5, z: -2.4, rx: 1.25, rz: 1.0 };
const stem = (x, y, z, k = 1) => (len2((x - BREAK.x) / BREAK.rx, (z - BREAK.z) / BREAK.rz) - 0.80 * k) * 1.0;

// the break itself is full of it, up to the boards, except for one corner if `gap` says so
const plug = (x, y, z, b, gap) => { const p = Math.max(Math.abs(x - b.x) - b.rx - 0.16, Math.abs(z - b.z) - b.rz - 0.16, y + 0.030 - 0.022 * sin(3 * x + 2 * z)); return gap ? Math.max(p, -Math.max(Math.abs(x - gap.x) - M.hole.wide / 2, Math.abs(z - gap.z) - M.hole.long / 2)) : p; };
const withPlug = (f, b, gap) => (x, y, z) => Math.min(f(x, y, z), plug(x, y, z, b, gap));

// what the cart keeps free under its bed, on the last visit. CART: where its axle stands and how steeply it leans
export const CART = { x: 2.25, z: [-3.10, -1.10, 2.50], lean: 0.42 };
const underCart = f => (x, y, z) => Math.max(f(x, y, z), -Math.max(Math.abs(x - CART.x) - 0.47, y - 0.60 - Math.tan(CART.lean) * (z - CART.z[2]), CART.z[2] - 1.15 - z));

// the line along which the salve was poured, from the door to the break
const POURED = [[-1.35, 3.6], [-1.15, 2.2], [-0.35, 1.0], [0.62, 0.15], [0.80, -1.0], [0.55, -2.25]];

// what stands in the break on the first visit: two blocks of it, split and leaning, with flat tops
const stump = (x, y, z, [cx, cz], [a, b, c], { lean = 0.28, turn = 0.3, side = 1 } = {}) => { const big = block(x, y, z, [cx, b * 0.72, cz], [a, b, c], { round: 0.10, tiltZ: lean, turn }), low = block(x, y, z, [cx + side * a * 0.98, b * 0.22, cz + 0.30], [a * 0.62, b * 0.62, c * 0.95], { round: 0.09, tiltZ: -lean * 0.8, tiltX: 0.16, turn: turn - 0.5 }); return smin(smin(big, low, 0.10), cover(y, Math.max(Math.abs(x - cx - side * 0.2) - 1.45, Math.abs(z - cz) - 1.12) + 0.16 * sin(3.1 * x + z) + 0.12 * sin(4.3 * z - 1), 0.10), 0.22); };

export const PLANS = [
  // ================================================================ beside
  {
    id: 'wall', door: { from: [1.45, 1.95, 3.7], at: [2.62, 0.95, -1.6] }, name: 'Divides the room', lane: 'Beside it',
    idea: 'It grows across the house like a wall, from one side to the other. The lane is what is left along the logs.',
    house: { bins: 'left', posts: true }, hole: { x: 2.62, z: -3.88 }, breaks: BREAK, high: 'open to the beams', wide: 1.05,
    states: [
      skinned((x, y, z) => stump(x, y, z, [-0.5, -2.4], [0.98, 0.72, 0.52], { lean: 0.30, turn: 0.35, side: 1 }), 0.45),
      skinned((x, y, z) => { const end = x - 1.15 + 0.35 * y * 0.4, body = wall(x, y, z, [-3.9, -1.9], [0.75, -2.35], { wide: 1.75, top: 3.6 - 0.9 * ramp(-0.8, 1.2, x), lean: 0.08, round: 0.4 }); return smin(smax(body, end, 0.4), cover(y, len2((x + 0.6) / 2.3, (z + 2.2) / 1.5) * 1.6 - 1.75, 0.12), 0.4); }),
      skinned((x, y, z) => { const front = z - (-0.35 - 0.28 * x - 0.45 * sin(0.9 * x + 0.5)) + 0.10 * y, side = x - (x1 - L.wide - 0.10) + 0.05 * y; let b = smax(front, side, 0.5); b = smin(b, cover(y, front - 0.75, 0.14), 0.45); return smax(b, -lane(x, y, z, [[2.95, 1.5], [2.95, -2.6], [2.55, -3.6]]), 0.25); }),
    ],
    marks: { 1: [[[-1.1, 1.35, -1.2], 0.95, 1], [[0.55, 1.1, -1.35], 0.8, -1]], 2: [[[-1.0, 1.5, -0.2], 0.95, 1], [[0.9, 1.2, -0.9], 0.8, -1]] },
    route: [[-1.55, 4.6], [-1.2, 3.4], [0.9, 2.1], [2.55, 1.35], [2.95, 0.2], [2.95, -1.4], [2.9, -2.85]], look: [2.6, 0.5, -3.88],
    salve: (x, y, z) => ramp(0.62, 0.10, x1 - L.wide - 0.05 - x) * ramp(2.3, 1.5, y) * ramp(1.2, 0.4, z),
    text: ['A stump as high as her chest, where it came up through the floor. She walks round it.', 'A wall from the left side to the middle posts, up to the beams. Only the right-hand side of the house is still open.', 'It fills the back of the house. Along the logs on the right, where the salve went, it has stayed back by a metre.'],
    good: 'The clearest picture of growth: stump, wall, block. It repeats the shape she will meet again in the cellar, growth on one side and hard wall on the other.', bad: 'The closest to what rounds 06 and 07 already had. And its lane has the shape that means "burn it and pass": players will burn it wider, and nothing will happen.', cost: 'Small. The divider from the kit, more of it on every visit. Nothing here has to open, so no lip.',
  },
  // ================================================================ through
  {
    id: 'flood', door: { from: [-1.02, 2.30, 4.15], at: [0.02, 0.50, -0.4] }, name: 'Floods the floor', lane: 'Through it',
    idea: 'It spreads flat and rises like water. The lane is a trench along the line where the salve was poured.',
    house: { bins: 'both', posts: true }, hole: { x: 1.02, z: -2.15 }, breaks: BREAK, high: 'open to the roof', wide: 1.05,
    states: [
      skinned((x, y, z) => cover(y, len2((x + 0.5) / 1.5, (z + 2.4) / 1.2) * 1.35 - 1.75 + 0.18 * sin(3 * x + z) + 0.12 * sin(4.2 * z - 2 * x), 0.42 + 0.2 * ramp(1.0, 0, len2(x + 0.5, z + 2.4)), 0.10), 0.4, 0.02),
      skinned((x, y, z) => { const front = z - (0.9 + 0.55 * sin(0.8 * x + 0.6) + 0.2 * sin(2.3 * x)); return cover(y, front, 0.86 + 0.16 * sin(1.1 * x + 0.9 * z) + 0.25 * ramp(-2.0, -3.4, x) + 0.35 * ramp(-3.2, -4.4, z), 0.2); }, 0.5, 0.03),
      withPlug(skinned((x, y, z) => { const front = z - (2.3 + 0.25 * sin(0.9 * x + 1.6) + 0.10 * sin(2.6 * x) - 1.35 * ramp(-2.0, -1.2, x) * ramp(2.2, -0.3, x)), top = mix(2.02, 0.98, ramp(-0.4, 0.4, x - 0.30 + 0.46 * z)) + 0.07 * sin(1.1 * x + 0.9 * z) + 0.30 * ramp(-3.0, -4.4, z); let b = smax(y - top, front + 0.10 * y, 0.20); b = smin(b, cover(y, front - 0.4, 0.14), 0.35); return smax(b, -lane(x, y, z, POURED, { lean: 0.14, end: 2.0 }), 0.22); }), BREAK),
    ],
    marks: { 1: [[[-0.9, 0.8, 0.6], 0.85, 1], [[1.2, 0.8, 0.9], 0.8, -1]], 2: [[[-2.0, 1.4, 1.9], 0.8, 1], [[1.7, 1.2, 1.9], 0.7, -1]] },
    route: [[-1.55, 4.7], [-1.4, 3.6], [-1.15, 2.2], [-0.35, 1.0], [0.62, 0.15], [0.76, -0.6], [0.80, -1.25]], look: [1.02, 0.3, -2.15],
    salve: (x, y, z) => ramp(HW + 0.55, HW + 0.08, fromPath(x, z, POURED) - 0.14 * y) * ramp(1.7, 1.0, y),
    text: ['A low cake of it round the broken boards, ankle to knee deep.', 'Waist-deep from the back wall to the middle of the house. The bins stand in it, the floor is gone.', 'Over her head on the left, up to her hip on the right. From the door to the break, where they poured the salve, there is a trench one person wide.'],
    good: 'The lane is plainly the trail of the salve, a line with a beginning and an end. The camera has the whole roof to move in.', bad: 'A low growth is less of a threat on the first two visits, and players will climb onto it.', cost: 'Small. One wide surface in three heights, and the walls of the trench from the kit.',
  },
  // ================================================================ over
  {
    id: 'lift', door: { from: [-0.75, 2.50, 6.1], at: [-0.75, 0.95, 0.4] }, name: 'Lifts the path', lane: 'Over it',
    idea: 'It rises evenly, wall to wall. The farmer laid old doors on it to walk on, and they have risen with it. She crosses on top, up among the beams.',
    house: { bins: 'both', posts: true }, hole: { x: 0.30, z: -2.35 }, breaks: BREAK, high: 'the beams at 1.8 m over the boards', wide: 0.92, lift: [0.17, 0.60, 1.28], doors: true,
    states: [
      skinned((x, y, z) => cover(y, len2((x + 0.6) / 1.9, (z + 1.6) / 2.1) * 1.8 - 1.9 + 0.2 * sin(2.6 * x + z), 0.17, 0.06), 0.18, 0.01),
      skinned((x, y, z) => { const front = z - (2.35 + 0.3 * sin(1.2 * x)); return smax(y - 0.56 - 0.05 * sin(1.3 * x + z), front + 0.35 * y, 0.4); }, 0.28, 0.02),
      skinned((x, y, z) => { const front = z - (2.75 + 0.22 * sin(1.3 * x + 1)); const b = smax(y - 1.24 - 0.06 * sin(1.1 * x + 0.8 * z) - 0.62 * ramp(-1.25, -2.5, x) + 0.16 * ramp(0.4, 2.2, x), front + 0.16 * y - 0.75 * ramp(-1.2, -2.0, x), 0.28); return smax(b, Math.max(-9, 0.265 - Math.max(Math.abs(x - 0.30), Math.abs(z + 2.35))), 0.02); }, 0.34, 0.03),
    ],
    marks: { 1: [[[-1.9, 0.5, 1.6], 0.75, 1], [[1.5, 0.5, 1.5], 0.7, -1]], 2: [[[-2.3, 1.2, 1.9], 0.7, 1], [[1.8, 1.2, 1.6], 0.7, -1]] },
    route: [[-1.45, 4.8], [-1.35, 4.2], [-1.2, 2.6], [-0.9, 1.3], [-0.45, 0.0], [-0.10, -0.9], [0.12, -1.45]], look: [0.30, 1.1, -2.35], end: 'barrel',
    salve: (x, y, z) => ramp(0.75, 0.30, Math.abs(fromPath(x, z, [[-1.35, 3.0], [-0.9, 1.3], [-0.1, -0.9], [0.3, -2.3]]) - 0.30)) * ramp(0.75, 1.1, y),
    text: ['Ankle-deep and flat, three metres across. The farmer has laid two old doors on it, to get to his grain.', 'Knee-deep, wall to wall. The same doors, only now there is a step up to them.', 'As deep as her chest. The same doors, but her head is among the beams. At the end of them a wooden box without a bottom stands sunk in it, like a well.'],
    good: 'The same three doors on every visit tell the height without a word, better than anything else on this page. The only one she walks on.', bad: 'She walks on the growth, so the game must explain why that is safe here. Not much room under the beams for the camera.', cost: 'Medium. The surface and the doors are cheap. Walking on it is not: footing, footsteps, and a camera under two low beams.',
  },
  // ================================================================ under
  {
    id: 'roof', door: { from: [1.05, 1.80, 4.3], at: [0.95, 1.0, -2.0] }, name: 'Hangs in the roof', lane: 'Under it',
    idea: 'It climbs the back posts and spreads along the beams. Then it comes down. The lane is the floor that is left beneath it.',
    house: { bins: 'left', posts: true }, hole: { x: 0.66, z: -3.05 }, breaks: { x: -0.45, z: -2.95, rx: 0.80, rz: 0.75 }, high: '2 m high', wide: 1.25, cut: ['x', 0.92],
    states: [
      skinned((x, y, z) => { const leg = block(x, y, z, [-0.70, 1.5, -3.10], [0.98, 2.0, 0.30], { round: 0.10, tiltX: 0.16, turn: 0.15 }), along = block(x, y, z, [-1.05, 3.12, -3.0], [1.95, 0.34, 0.42], { round: 0.22 }), down = block(x, y, z, [-0.25, 3.2, -2.0], [0.42, 0.28, 1.3], { round: 0.2 }); return smin(smin(smin(leg, along, 0.4), down, 0.35), cover(y, len2(x + 0.5, z + 2.95) - 1.2, 0.12), 0.35); }, 0.5),
      skinned((x, y, z) => { const sag = 2.38 - 0.18 * sin(1.3 * x + 0.8 * z) - 0.5 * ramp(-1.6, -3.2, x), front = z - (-0.75 + 0.45 * sin(1.1 * x)); return smin(smax(sag - y, smax(front, x - 1.9 + 0.3 * sin(1.7 * z), 0.4), 0.5), block(x, y, z, [-0.75, 1.5, -3.15], [1.10, 2.0, 0.42], { round: 0.12, tiltX: 0.14, turn: 0.12 }), 0.6); }, 0.7),
      withPlug(skinned((x, y, z) => { const front = z - (1.35 + 0.35 * sin(0.9 * x + 0.4)), sag = 2.02 + 0.10 * sin(1.3 * x + z) - 1.95 * ramp(-1.62, -1.95, x) - 2.7 * ramp(2.32, 2.62, x) - 1.6 * ramp(-3.6, -4.4, z) + 0.75 * ramp(0.9, -0.2, front + 0.9); let b = smax(sag - y, front, 0.22); b = smin(b, block(x, y, z, [-1.35, 1.5, -3.2], [1.50, 2.0, 0.95], { round: 0.12, tiltX: 0.10 }), 0.6); return smax(b, -lane(x, y, z, [[0.9, 2.2], [0.95, 0.2], [0.95, -2.2], [0.80, -3.1]], { high: 1.98, wide: 1.25, lean: -0.02, end: 1.8 }), 0.35); }), { x: -0.45, z: -2.95, rx: 0.80, rz: 0.75 }),
    ],
    marks: { 1: [[[-1.2, 2.3, -0.9], 0.85, 1], [[0.9, 2.3, -1.0], 0.75, -1]], 2: [[[-0.8, 2.2, 1.2], 0.85, 1], [[2.3, 1.5, 1.1], 0.75, -1]] },
    route: [[-1.55, 4.7], [-1.1, 3.6], [0.4, 2.4], [0.9, 1.3], [0.95, 0.0], [0.95, -1.0], [0.95, -2.0]], look: [0.66, 0.35, -3.05], eye: 1.62,
    salve: (x, y, z) => ramp(1.0, 0.45, Math.abs(x - 0.92)) * ramp(1.2, 1.7, y) * ramp(1.7, 1.0, z),
    text: ['It has gone up the back posts and out along the beams. Below, the floor is nearly free.', 'It covers the beams of the back half and sags to just over her head.', 'It has come down on both sides. She walks beneath it, on bare boards, with daylight only behind her.'],
    good: 'She has it over her head, which no other version has. The boards stay clean, so tracks on them are easy to see.', bad: 'A low ceiling pushes the camera down, and players seldom look up on the first visit.', cost: 'Medium. A hanging piece the kit does not have.',
  },
  // ================================================================ along
  {
    id: 'shove', door: { from: [-3.15, 2.05, 3.62], at: [1.60, 0.62, 3.05], front: true, side: 1 }, name: 'Shoves things ahead', lane: 'Along it',
    idea: 'Whatever stands in its way, it pushes along. The same row of things, in the same order, is nearer on every visit. The lane is the strip in front of them.',
    house: { bins: 'none', posts: true }, hole: { x: 2.25, z: 2.35 }, breaks: BREAK, high: 'open to the beams', wide: 1.30, row: [-3.55, -1.55, 2.05],
    states: [
      skinned((x, y, z) => smax(y - 0.42 - 0.2 * sin(2.2 * x), z + 3.72 + 0.10 * sin(3 * x), 0.2), 0.3, 0.02),
      skinned((x, y, z) => smax(y - 1.35 - 0.22 * sin(1.3 * x + 0.5) - 0.3 * ramp(-2.6, -4.2, z), z + 1.92 + 0.10 * sin(2.1 * x) + 0.22 * y * 0.6, 0.4), 0.6),
      underCart(skinned((x, y, z) => smax(y - 2.55 - 0.25 * sin(1.2 * x), z - 1.72 - 0.12 * sin(1.9 * x + 1) - 0.42 * ramp(0.8, 1.7, y) + 0.30 * ramp(2.0, 2.7, y), 0.45))),
    ],
    marks: { 1: [[[-1.2, 1.2, -1.95], 0.8, 1], [[1.2, 1.2, -1.95], 0.75, -1]], 2: [[[-0.4, 1.9, 1.7], 0.85, 1], [[1.5, 1.8, 1.8], 0.7, -1]] },
    route: [[-1.55, 4.9], [-1.50, 3.95], [-0.6, 3.45], [0.8, 3.45], [1.5, 3.75], [2.10, 3.85]], look: [2.25, 0.25, 2.3], end: 'cart', endFrom: [1.78, 1.08, 4.36], torch: [1.55, 1.7, 3.9],
    salve: (x, y, z) => ramp(0.9, 0.2, 1.75 - z) * ramp(2.0, 1.2, y),
    text: ['A meal chest, a plough, a hand mill, casks and a cart stand along the back wall. It is only in the chinks between them.', 'The same row, in the same order, two metres nearer. It stands chest-high behind it.', 'Five metres nearer, and it leans over them. She has a strip along the front wall. At its end stands the cart. It holds the growth off, and under its bed there is a low dark space, as deep as the cart is long.'],
    good: 'She measures it by things she knows, and the player does not have to look at the growth to see it. It uses props the project already has.', bad: 'The lane is short and never goes in. And cart, chest and barrels are what her push throws about elsewhere: here they must not move.', cost: 'Small. A plain front, and the same props moved twice.',
  },
  // ================================================================ outside
  {
    id: 'push', door: { from: [1.60, 1.95, 3.7], at: [2.80, 0.90, -1.6] }, name: 'Pushes the house apart', lane: 'Outside it',
    idea: 'It lifts from below, and the house gives way first. The lane is the crack between the floor and the wall it has pushed out.',
    house: { bins: 'left', posts: true }, hole: { x: 3.70, z: -2.15 }, breaks: BREAK, high: 'open, daylight between the logs', wide: 1.10,
    states: [
      skinned((x, y, z) => cover(y + 0.10, len2((x + 0.5) / 1.4, (z + 2.4) / 1.1) * 1.25 - 1.05, 0.56, 0.1), 0.45, 0.03),
      skinned((x, y, z) => smin(block(x, y, z, [-1.5, 0.55, -2.9], [1.75, 0.95, 1.45], { round: 0.45, tiltX: 0.12 }), cover(y, len2((x + 1.2) / 2.0, (z + 2.6) / 1.5) * 1.6 - 1.75, 0.14), 0.4), 0.7),
      skinned((x, y, z) => { const side = x - (2.52 + 0.10 * sin(1.7 * z + 0.4)) + 0.16 * y, front = z - (0.35 + 0.45 * sin(1.1 * x + 0.8) + 0.20 * sin(2.6 * x)) + 0.42 * y + 0.12 * sin(2.4 * y + x); return smin(smax(side, front, 0.5), cover(y, Math.max(side - 0.25, front - 0.5), 0.12), 0.4); }),
    ],
    marks: { 1: [[[-1.2, 1.2, -1.5], 0.75, 1], [[-0.2, 0.9, -2.0], 0.7, -1]], 2: [[[-0.6, 1.4, 0.0], 0.85, 1], [[1.5, 1.2, -0.1], 0.75, -1]] },
    route: [[-1.55, 4.7], [-1.0, 3.5], [1.2, 2.4], [2.75, 1.5], [3.10, 0.4], [3.12, -0.6], [3.10, -1.35]], look: [3.62, 0.0, -2.2],
    salve: (x, y, z) => ramp(0.7, 0.15, 2.55 - x) * ramp(1.8, 1.0, y) * ramp(0.6, -0.2, z),
    text: ['Hardly anything to see: the floor has heaved, and it shows red between the lifted boards.', 'It has broken through and shoved the bins aside. The logs at the back lean out, and daylight comes in where they part.', 'The right-hand wall hangs a good half metre out. Floor and wall have parted, and she walks along the crack with the sky between the logs.'],
    good: 'The house tells the story, even from the yard. The hole is damage, so nobody asks why a farm would have it.', bad: 'The house itself needs three states, and an open wall lets the player ask why he does not simply go round.', cost: 'Large. Little growth, but the house needs three shapes: inside, outside and seen from far away.',
  },
  // ================================================================ between
  {
    id: 'bins', door: { from: [-0.95, 1.95, 6.0], at: [-0.05, 0.95, 0.0] }, name: 'Rises in the bins', lane: 'Between the boards',
    idea: 'It eats the grain, and it rises in the bins like dough in a trough. Boards hold it back. The lane is the aisle between two rows of them.',
    house: { bins: [], posts: false, rows: true }, hole: { x: 1.50, z: -3.05 }, breaks: null, high: '2.1 m high', wide: 1.10, cut: ['y', 1.75],
    states: [
      skinned((x, y, z) => { const b = block(x, y, z, [2.12, 0.85, -3.40], [1.16, 0.85, 0.90], { round: 0.35 }); return smin(b, block(x, y, z, [1.0, 1.32, -3.2], [0.42, 0.20, 0.42], { round: 0.18 }), 0.35); }, 0.4, 0.02),
      skinned((x, y, z) => { const a = Math.abs(x + 0.02), over = 1.72 + 0.18 * sin(1.7 * z + (x > 0 ? 0 : 1.9)); return smax(smax(y - over, 0.98 - a - 0.12 * ramp(1.35, 1.6, y), 0.25), z - (x > 0 ? 1.30 : 0.0) - 0.16 * ramp(1.35, 1.7, y), 0.25); }, 0.5, 0.03),
      skinned((x, y, z) => { const a = Math.abs(x), side = 0.99 - 0.13 * ramp(1.42, 1.75, y) * ramp(2.34, 2.05, y) - a, over = (2.30 - 0.03 * sin(2 * z) - y) * 1.0, front = z - 1.40 - (0.50 + 0.15 * sin(1.5 * x + 1)) * ramp(1.42, 1.75, y); const b = smax(Math.min(side, over), front, 0.22); return smax(smax(b, Math.max(-9, 0.72 - len2(x - 1.35, len2(y - 0.2, z + 3.05))), 0.15), -Math.min(Math.max(Math.abs(x - 1.75) - 1.35, Math.abs(z + 3.00) - 1.58, 0.9 - y), Math.max(Math.abs(x) - 1.4, z + 2.7, 1.9 - y), Math.max(Math.abs(x - 0.70) - 0.37, z + 2.4)), 0.05); }, 0.30, 0.02),
    ],
    marks: { 1: [[[1.0, 1.5, 0.6], 0.8, 1], [[-1.0, 1.6, -0.8], 0.75, -1]], 2: [[[1.6, 1.6, 2.2], 0.85, 1], [[-1.8, 1.4, 2.2], 0.75, -1]] },
    route: [[-1.55, 4.7], [-1.2, 3.8], [-0.2, 2.9], [0, 1.8], [0, 0.2], [0, -1.4], [0.02, -2.5]], look: [1.5, 0.30, -3.05], endFrom: [-0.45, 0.86, -2.30], torch: [-0.1, 1.3, -2.4],
    salve: (x, y, z) => ramp(0.45, 0.05, Math.abs(x) - 0.72) * ramp(2.3, 1.7, y),
    text: ['One bin at the back is full of something that is not grain. It has risen over the front board.', 'Every bin but two is full and running over. The boards bulge, but they hold.', 'It has run over the tops and lies on the cross-beams over the aisle. Below, between the boards they smeared, there is still room to walk. One bin at the end is empty.'],
    good: 'The house gives it its shape: straight, hard-edged, nothing like a body. Everyone has seen dough rise overnight.', bad: 'The boards must look strong enough to hold it, and she could ask why the push does not break them.', cost: 'Small to medium. Six bins of the same boards, and six fillings that must not look the same.',
  },
  // ================================================================ behind the bins it dragged
  {
    id: 'drag', door: { from: [-1.35, 1.95, 5.9], at: [-1.95, 0.95, 0.0], side: 1 }, name: 'Drags the bins along', lane: 'Behind them',
    idea: 'It has taken hold of the grain bins. When it drew in during the night, it dragged them with it. The lane is the strip along the wall where they used to stand.',
    house: { bins: 'none', posts: true }, hole: { x: -2.85, z: -3.92 }, breaks: { x: 0.6, z: -2.3, rx: 1.0, rz: 0.9 }, high: 'open to the beams', wide: 1.35, drag: [0, 0, 1.38], cut: ['y', 1.45], fromLeft: true,
    states: [
      skinned((x, y, z) => stump(x, y, z, [0.6, -2.3], [0.90, 0.66, 0.60], { lean: -0.26, turn: -0.30, side: -1 }), 0.45),
      skinned((x, y, z) => { const front = z - (-0.35 + 0.35 * sin(1.1 * x + 1)) + 0.14 * y, left = (-2.30 - 0.22 * ramp(1.0, 1.6, y)) - x, right = x - 2.55 - 0.2 * sin(2 * z); return smin(smax(smax(front, Math.max(left, right), 0.4), y - 2.25 - 0.2 * sin(1.4 * x), 0.5), cover(y, front - 0.4, 0.12), 0.35); }),
      skinned((x, y, z) => { const front = z - (1.85 + 0.30 * sin(1.1 * x + 0.6)) + 0.14 * y, left = (-1.90 + 0.05 * sin(2.1 * z)) - x, top = 1.56 + 0.70 * ramp(-0.98, -0.84, x + 0.10 * sin(1.3 * z)) + 0.78 * ramp(0.30, 0.46, x + 0.12 * sin(1.1 * z + 2)); return smin(smax(smax(front, left, 0.10), y - top - 0.05 * sin(2.2 * x + z), 0.07), cover(y, Math.max(front - 0.6, -1.0 - x), 0.13), 0.35); }),
    ],
    marks: { 1: [[[-0.6, 1.3, -0.5], 0.85, 1], [[1.2, 1.2, -0.6], 0.75, -1]], 2: [[[0.0, 1.6, 1.6], 0.85, 1], [[1.7, 1.3, 1.6], 0.75, -1]] },
    route: [[-1.55, 4.7], [-1.75, 3.7], [-2.55, 2.6], [-2.82, 1.4], [-2.82, -0.4], [-2.82, -1.8], [-2.84, -2.95]], look: [-2.85, 0.4, -3.92],
    salve: (x, y, z) => ramp(-0.9, -1.35, x) * ramp(3.2, 2.7, y) * ramp(1.35, 1.5, y),
    text: ['A stump in the back of the house. Three grain bins stand flush against the left-hand wall.', 'It has reached the bins and grown over their fronts. They still stand flush against the wall. That is where the salve goes on.', 'The bins stand more than a metre further in, and it stands behind them, twice as high. Along the wall, where they used to be, the boards are clean and scraped.'],
    good: 'The lane is the proof of what happened in the night: it was smaller for some hours, or the bins would not have moved. Boards on one side, logs on the other, nothing soft at eye height.', bad: 'She has to notice on the first two visits that the bins stand flush with the wall.', cost: 'Small. The same bins, moved once, with backs to them.',
  },
  // ================================================================ under the fallen loft
  {
    id: 'loft', door: { from: [-1.75, 1.70, 5.0], at: [-2.62, 0.95, -0.2], side: 1 }, name: 'Brings down the loft', lane: 'Under the boards',
    idea: 'It climbs up behind the hay loft and lies down on it. In the night one side of the loft gives way. The lane is what is left under the slope.',
    house: { bins: 'none', posts: false }, hole: { x: -2.72, z: -3.05 }, breaks: { x: 1.1, z: -2.3, rx: 1.0, rz: 0.9 }, high: '1.9 to 2.7 m, under sloping boards', wide: 1.25, loft: true, cut: ['z', 0.55], fromLeft: true,
    states: [
      skinned((x, y, z) => stump(x, y, z, [1.1, -2.3], [0.84, 0.76, 0.56], { lean: 0.22, turn: -0.45, side: -1 }), 0.45),
      skinned((x, y, z) => { const front = z - (-0.95 + 0.35 * sin(1.1 * x + 1)) + 0.10 * y, left = (-0.25 + 0.1 * sin(2 * z)) - x, b = smax(front, left, 0.45), top = Math.max(2.93 - y, z + 1.55 + 0.25 * sin(2 * x), -2.75 - x, y - 3.42); return smin(smin(b, smax(top, x - 1, 0.1), 0.25), cover(y, Math.max(front - 0.5, left - 0.4), 0.12), 0.35); }),
      skinned((x, y, z) => { const front = z - (1.25 + 0.25 * sin(1.3 * x + 0.6)) + 0.10 * Math.max(0, y - 1), board = LOFT.y - LOFT.fall * (x + 3.5), over = (board + 0.09 - y) * 0.8; return smax(Math.min(over, LOFT.edge + 0.02 - x), front, 0.30); }, 0.55),
    ],
    marks: { 1: [[[0.7, 1.3, -1.0], 0.85, 1], [[2.1, 1.2, -1.0], 0.75, -1]], 2: [[[0.2, 1.6, 1.3], 0.85, 1], [[1.9, 1.3, 1.3], 0.75, -1]] },
    route: [[-1.55, 4.7], [-1.95, 3.5], [-2.65, 2.2], [-2.86, 1.0], [-2.86, -0.3], [-2.86, -1.2], [-2.84, -2.1]], look: [-2.72, 0.35, -3.05],
    salve: (x, y, z) => ramp(-0.4, -1.0, x) * ramp(1.5, 1.0, y),
    text: ['A stump on the right-hand side. On the left is the hay loft, on its posts, with sacks under it.', 'It has gone up the back wall and lies on the loft. The boards sag. The farmer smears the salve on them from below, with a broom.', 'The loft hangs from the wall by one side, and its edge lies on the floor of the house like a lean-to. The growth is on top of it and behind it. Under the slope there is room to walk.'],
    good: 'Her side is all boards. The growth is a weight one hears creaking overhead, and the camera never touches it.', bad: 'She sees the least of the growth, just when it is at its biggest. There is hay, and she carries fire: players will try it.', cost: 'Small to medium. Boards of the house, moved once and stiff. The growth needs only its outside.',
  },
  // ================================================================ inside
  {
    id: 'lining', door: { from: [-1.10, 1.95, 6.0], at: [0.15, 0.95, 0.4] }, name: 'Takes the walls', lane: 'Inside it',
    idea: 'It comes in from the corners and lines the house, thicker every time. The lane is what is left of the room itself.',
    house: { bins: 'none', posts: false }, hole: { x: -0.70, z: -3.05 }, breaks: { x: -2.6, z: -3.6, rx: 0.8, rz: 0.8 }, high: '2.2 m high', wide: 1.10, cut: ['y', 1.6],
    states: [
      skinned((x, y, z) => { const e = len2((x + 3.5) / 1.35, len2(y - 0.2, z + 4.5)) - 1.95 + 0.25 * sin(2.6 * x + 2 * y) + 0.2 * sin(3.1 * y - 2 * z), hh = smin(smin(x - x0, z - z0, 0.5), y, 0.4); return smax(hh - 0.10 - 0.24 * ramp(0, -1.2, e), e, 0.12); }, 0.35, 0.02),
      skinned((x, y, z) => { const e = z - (0.6 - 0.35 * y * 0.3 + 0.5 * sin(1.3 * y + 0.8 * x)) + 1.6 * ramp(0.4, 2.6, x), hh = smin(smin(x - x0, z - z0, 0.7), h - y, 0.6); return smax(hh - 0.42 - 0.28 * ramp(0, -2.4, e) + 0.12 * sin(1.7 * z + y), e, 0.35); }, 0.7),
      skinned((x, y, z) => { const c = 0.62 * sin(0.78 * z + 0.9) - 0.2, w = 0.56 + 0.10 * sin(2.1 * z) + 0.75 * ramp(1.6, 3.6, z) + 0.35 * ramp(-2.7, -3.4, z), dx = Math.abs(x - c) - w + 0.05 * Math.max(0, y - 1.3), top = 2.25 + 0.5 * ramp(1.2, 3.2, z) - y, open = Math.min(-dx, top), end = z - 1.24 - 0.55 * ramp(2.35, 2.75, y) - (Math.abs(x - 0.38) > 0.86 ? 0.35 * ramp(0.86, 1.4, Math.abs(x - 0.38)) : 0) - 0.05 * sin(1.8 * y); return smax(smax(open, end, 0.4), -(z + 4.1), 0.1); }, 0.75),
    ],
    marks: { 1: [[[-3.0, 1.2, -0.6], 0.85, 1], [[-0.4, 1.3, -3.8], 0.8, -1]], 2: [[[-1.5, 1.5, 1.6], 0.8, 1], [[2.0, 1.4, 1.6], 0.75, -1]] },
    route: [[-1.55, 4.8], [-1.2, 3.9], [-0.55, 2.9], [0.15, 1.7], [0.36, 0.6], [0.05, -0.6], [-0.36, -1.4], [-0.66, -2.15]], look: [-0.70, 0.3, -3.05], endFrom: [-0.30, 1.62, -1.42],
    salve: (x, y, z) => ramp(1.35, 0.7, Math.abs(x - 0.62 * sin(0.78 * z + 0.9) + 0.2)) * ramp(1.9, 1.2, y) * ramp(3.2, 2.2, z),
    text: ['A dark patch in the far corner, up to her chest. It could be damp.', 'The back wall, the left wall and the ceiling are lined with it, an arm deep. The corners are gone.', 'Behind the old partition the room is gone. What is left is a bent passage, with boards underfoot and it on every other side.'],
    good: 'The strongest feeling of standing inside one huge living thing, and the first visit is the quietest.', bad: 'The house disappears, and a soft passage is the hardest one to keep clear of the wrong associations. The camera lives between two wet walls.', cost: 'Large. Walls, corners and ceiling of growth everywhere, close to the camera.',
  },
];
export const clipped = f => (x, y, z) => Math.max(f(x, y, z), inRoom(x, y, z));
export { lane, inRoom, BIN };
