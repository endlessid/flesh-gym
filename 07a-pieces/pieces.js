// The Flesh, 07A: the models. Two general pieces and two one-offs.
//
// Every model is ONE FIXED MESH, described once in its own coordinates and meshed once. Its folds belong to it:
// they do not know where in a room it will stand. A room only places it: position, turn about the upright axis,
// mirroring, and a uniform scale inside METRICS.pieces.scale. No page and no graphics library is used here.
//
//   field(x, y, z)   distance to its skin in metres, negative inside
//   planes(x, y, z)  distance to the hard surfaces it is modelled against
//   pale(x, y, z, n) 1 on the thin growing margin, 0 on the body
//   hard()           boards that belong to a one-off
//   move             only the lip: how far it draws back when fire has dried it
import { METRICS as M } from '../07-shared/metrics.js';
import { clamp, mix, ramp, len2, len3, sin, fall, smin, smax, slab, drift, relief, slope, skin } from '../07-shared/field.js';

const { abs, max, min } = Math, L = M.lip;
export const H = M.wall.module;                 // room-high models are 3 m: a 3.2 m and a 2.8 m room are both within the allowed scale

export const CFG = {
  sunk: 0.09,                                   // how far a model goes into the floor or ceiling it stands against
  divider: { half: 1.0, thick: 0.36, thin: 0.23 },
  lip: { long: 1.9, root: 0.33, depth: L.depths[1], top: L.top, bulge: 0.05, pucker: 0.2 },    // 1.2 m deep: the review's pick, within one burst of fire
  boy: { half: M.corridor.faceWall / 2, long: 1.9, top: 0.48 * M.child.height, at: [-0.28, 1.0] },   // waist high to the boy
  breach: { half: 1.0, board: { w: 0.2, t: 0.045 } },
  cell: { divider: 0.056, lip: 0.056, boy: 0.06, breach: 0.052 },
};
const S = CFG.sunk;

// Folds, moved by a seed so that no two models share theirs, and quiet next to the surface it lies on.
const d3 = new Float64Array(3);
function fleshed(shape, planes, [sx, sy, sz], amount = 1) {
  return (x, y, z) => {
    drift(x + sx, y + sy, z + sz, d3);
    let d = shape(x, y, z, x + d3[0], y + d3[1], z + d3[2]);
    if (d < 0.35 && d > -0.4) d -= amount * relief(x + sx, y + sy, z + sz) * ramp(0.03, 0.34, planes(x, y, z)) * ramp(0.35, 0.1, d);
    return d;
  };
}
const shut = (d, y, top = true) => { d = max(d, -S - y); return top ? max(d, y - H - S) : d; };
// the margin: thin skin lying close to something hard, seen from outside
export const margin = (h, facing) => h < 0.2 ? ramp(0.13, 0.03, h) * ramp(0.05, 0.45, facing) : 0;

// ================================================================ general pieces
// Divider. Stands free, x runs along it: heavy at one end, thin at the other, both ends leaning, so that the thin
// end of one sinks into the flank of the next and the join falls in a leaning fold.
function divider(seed) {
  const C = CFG.divider, planes = (x, y) => min(y, H - y);
  const shape = (x, y, z, X, Y, Z) => {
    const low = fall(max(0, y) / 0.5), high = fall(max(0, H - y) / 0.42), k = ramp(-0.9, 1.0, x);
    const thick = mix(C.thick, C.thin, k) + 0.32 * low * mix(1, 0.7, k) + 0.17 * high + 0.07 * ramp(1.9, 0.7, y) + 0.035 * sin(2.3 * y + 0.4 + 0.8 * x);
    const a = X - 0.24 * (y / H - 0.5) + 0.07 * sin(2.4 * y + 1.0);
    return slab(a, Z - 0.10 * sin(1.5 * y + 0.5 + 1.1 * x), C.half, thick, 0.21) * 0.92;
  };
  const f = fleshed(shape, planes, seed);
  return { field: (x, y, z) => shut(f(x, y, z), y), planes, box: { x0: -1.5, x1: 1.5, y0: -0.2, y1: H + 0.2, z0: -1.1, z1: 1.1 }, pale: (x, y, z, n) => max(margin(y, n[1]), margin(H - y, -n[1])) };
}
// Lip. The hard thing it closes against is at x = 0, its root lies toward -x, z runs along the squeeze. Below `top` a
// gap stays open between its edge and the wall. Above, the same model reaches the wall and closes the way over it.
function lip(seed) {
  const C = CFG.lip, top = C.top, half = C.depth / 2, planes = (x, y) => min(y, H - y);
  const roof = (y, z) => top + 0.05 * sin(2.7 * z + 1) + 0.09 * z;                                  // the underside leans: the opening has a corner, not an arch
  const shape = (x, y, z, X, Y, Z) => {
    const u = -x, low = fall(max(0, y) / 0.35), high = fall(max(0, H - y) / 0.35), over = ramp(top - 0.15, top + 0.35, y);
    const w = mix(half - C.bulge, C.root, ramp(0.45, 1.3, u)) + 0.10 * low + 0.16 * high + 0.05 * over - 0.05 * ramp(0.5, 1.4, y) * ramp(2.2, 1.5, y);
    return slab(-X - C.long / 2 + 0.3, Z - 0.05 * sin(1.9 * y + 0.6), C.long / 2 + 0.3, w, 0.2) * 0.95;
  };
  const f = fleshed(shape, planes, seed);
  const field = (x, y, z) => {
    let d = f(x, y, z); const u = -x, wide = L.rest + 0.02 * (1 + sin(3.1 * y + 2.2 * z));
    d = smax(d, -max(u - wide, y - roof(y, z)), 0.08);
    return max(shut(d, y), x - S);
  };
  // Fire: every point is pulled along x, away from the wall. Full pull at the edge, none at the root or overhead.
  const travel = L.burnt - L.rest, rootAt = C.long - 0.25;
  const drawn = (y, z) => {
    const side = 1 - ramp(half + 0.28, half + 0.75, abs(z)), up = 1 - ramp(top - 0.22, top + 0.16, y);
    const uneven = (0.5 + 0.5 * sin(8 * y + 2.2 * sin(4.3 * z + 1))) * (0.5 + 0.5 * sin(6.1 * z + 1.4 * sin(3.1 * y)));
    return travel * (1 + C.pucker * uneven) * side * up;
  };
  const k3 = k => k * k * (3 - 2 * k), before = (u, d) => { const e = L.rest + d; return u <= e ? u - d : u >= rootAt ? u : u - d * (1 - k3((u - e) / (rootAt - e))); };
  const after = (u, d) => { if (u >= rootAt) return u; let lo = u, hi = u + d; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (before(m, d) < u) lo = m; else hi = m; } return (lo + hi) / 2; };
  const move = {
    reach: { x0: -rootAt, x1: 0.05, y0: -0.2, y1: top + 0.16, z0: -half - 0.75, z1: half + 0.75 },
    // where a point at rest ends up when the lip is fully dried, and which way it then faces. Returns how scorched it is there.
    pose(p, n, outP, outN) {
      const u = -p[0], y = p[1], z = p[2], d = u < rootAt && u > L.rest - 0.09 ? drawn(y, z) : 0;
      for (let i = 0; i < 3; i++) { outP[i] = p[i]; outN[i] = n[i]; }
      if (d < 1e-4) return 0;
      const now = after(u, d), e = 0.02, b = (uu, yy, zz) => before(uu, drawn(yy, zz)); outP[0] = -now;
      const du = (b(now + e, y, z) - b(now - e, y, z)) / (2 * e), dy = (b(now, y + e, z) - b(now, y - e, z)) / (2 * e), dz = (b(now, y, z + e) - b(now, y, z - e)) / (2 * e);
      const nu = -n[0], gu = nu * du, gy = n[1] + nu * dy, gz = n[2] + nu * dz, l = len3(gu, gy, gz) || 1; outN[0] = -gu / l; outN[1] = gy / l; outN[2] = gz / l;
      return clamp(d / travel, 0, 1) * ramp(1.35, 0.3, u);
    },
  };
  return { field, planes, move, box: { x0: -C.long - 0.35, x1: 0.2, y0: -0.2, y1: H + 0.2, z0: -1.15, z1: 1.15 }, pale: (x, y, z, n) => max(margin(y, n[1]), margin(H - y, -n[1]), y > top ? margin(-x, -n[0]) : 0) };
}

// ================================================================ the one-offs
// The boy's place: a stand-in. The end wall is at z = 0. The growth fills the end of the passage like a slab of risen
// dough, waist high to the boy. Closed all over: no opening of any kind.
function boysPlace(seed) {
  const C = CFG.boy, planes = (x, y, z) => min(y, z, C.half - abs(x));
  const shape = (x, y, z, X, Y, Z) => {
    const side = fall(max(0, C.half - abs(x)) / 0.3), back = fall(max(0, z) / 0.35);
    const high = C.top + 0.08 * sin(1.3 * x + 0.9 * z + 0.3) + (x < 0 ? 0.32 : 0.14) * side + 0.40 * back + 0.05 * sin(2.7 * x - 1.9 * z + 1), flat = 1 - ramp(0.25, 0.7, len2(x - C.at[0], z - C.at[1]));
    const front = C.long - 0.28 + 0.16 * sin(1.7 * x + 0.8) + 0.13 * x;
    return smax(Y - mix(high, C.top, flat), (Z - front + 1.1 * (y - 0.32)) * 0.68, 0.30) * 0.85;          // its front is a slope that has crept forward, not a rolled edge
  };
  const f = fleshed(shape, planes, seed, 0.6);
  return { field: (x, y, z) => max(shut(f(x, y, z), y, false), abs(x) - C.half - S, -S - z), planes, box: { x0: -C.half - 0.2, x1: C.half + 0.2, y0: -0.2, y1: 1.65, z0: -0.2, z1: C.long + 0.45 }, pale: (x, y, z, n) => max(margin(y, n[1]), margin(z, n[2]), margin(C.half - abs(x), -n[0] * Math.sign(x))) };
}
// A board, turned: c its middle, axes A (along it), N (up out of its face), B (across).
function frame(c, turn, pitch, roll) {
  const cy = Math.cos(turn), sy = Math.sin(turn), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const A = [sy * cp, sp, cy * cp], B0 = [cy, 0, -sy], N0 = [A[1] * B0[2] - A[2] * B0[1], A[2] * B0[0] - A[0] * B0[2], A[0] * B0[1] - A[1] * B0[0]];
  return { c, A, B: B0.map((v, i) => v * cr + N0[i] * sr), N: N0.map((v, i) => v * cr - B0[i] * sr) };
}
const WOOD = [0.135, 0.088, 0.052], RAW = [0.30, 0.21, 0.125], PIT = [0.010, 0.008, 0.007];
function solid() {
  const P = [], N = [], C = [], I = [];
  const quad = (a, b, c, d, col, tint = 1) => {
    const u = b.map((v, i) => v - a[i]), v = d.map((q, i) => q - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = len3(...n) || 1, o = P.length / 3;
    for (const p of [a, b, c, d]) { P.push(...p); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(col[0] * tint, col[1] * tint, col[2] * tint); }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  // ends: how far each strip of its broken end reaches past `long`
  const plank = (f, long, wide, thick, ends) => {
    const at = (a, n, b) => [0, 1, 2].map(i => f.c[i] + f.A[i] * a + f.N[i] * n + f.B[i] * b), n = ends.length - 1, t = thick / 2, e = i => long / 2 + ends[i], w = i => -wide / 2 + wide * i / n, tint = 0.8 + 0.4 * abs(Math.sin(f.c[0] * 91 + f.c[2] * 37));
    for (let i = 0; i < n; i++) {
      quad(at(-long / 2, t, w(i)), at(-long / 2, t, w(i + 1)), at(e(i + 1), t, w(i + 1)), at(e(i), t, w(i)), WOOD, tint);
      quad(at(-long / 2, -t, w(i + 1)), at(-long / 2, -t, w(i)), at(e(i), -t, w(i)), at(e(i + 1), -t, w(i + 1)), WOOD, tint * 0.7);
      quad(at(e(i), t, w(i)), at(e(i + 1), t, w(i + 1)), at(e(i + 1), -t, w(i + 1)), at(e(i), -t, w(i)), RAW);
    }
    quad(at(-long / 2, t, w(0)), at(e(0), t, w(0)), at(e(0), -t, w(0)), at(-long / 2, -t, w(0)), WOOD, tint * 0.8);
    quad(at(-long / 2, -t, w(n)), at(e(n), -t, w(n)), at(e(n), t, w(n)), at(-long / 2, t, w(n)), WOOD, tint * 0.8);
  };
  return { quad, plank, done: () => ({ position: new Float32Array(P), normal: new Float32Array(N), colour: new Float32Array(C), index: new Uint32Array(I), triangles: I.length / 3 }) };
}
// The breakthrough: where it came up through the floor. x runs along the line of dividers it stands in, +z is the side
// she comes from. The floor runs north to south, so the boards do too: broken, lifted, and lying against the flesh.
const BOARDS = (() => {
  // Boards that hang together lift together: x of each board, where the end on the floor lies, lift, roll and turn in degrees, then each board's length and broken end.
  const sets = [
    [[-1.10, -0.90, -0.70], 2.22, 17, -3, 0, [[1.02, [0.02, 0.10, -0.03, 0.05]], [1.32, [0.05, -0.04, 0.12, 0.02]], [1.16, [0.0, 0.14, 0.04, -0.03]]]],
    [[-0.22], 1.72, 47, 6, 16, [[0.74, [0.12, 0.02, 0.07, -0.05]]]],
    [[0.62, 0.82], 2.30, 25, 9, -7, [[1.46, [-0.02, 0.10, 0.02, 0.12]], [1.05, [0.06, -0.05, 0.09, 0.0]]]],
    [[-0.62, -0.42], -1.25, 24, 5, 180, [[0.86, [0.05, -0.02, 0.09]], [1.04, [0.1, 0.02, 0.05]]]],
    [[0.45], -1.15, 38, -6, 170, [[0.72, [0.0, 0.1, -0.03]]]],
  ], rad = Math.PI / 180, out = [], { w, t } = CFG.breach.board;
  for (const [xs, z, up, roll, turn, each] of sets) xs.forEach((x, i) => { const f = frame([x, t / 2 + (i - (xs.length - 1) / 2) * w * Math.sin(roll * rad) * (turn > 90 ? 1 : -1) + Math.abs(Math.sin(roll * rad)) * w * xs.length / 2, z], Math.PI + turn * rad, up * rad, roll * rad), [long, ends] = each[i]; f.c = f.c.map((v, k) => v + f.A[k] * long / 2); out.push({ long, ends, w, t, f }); });
  // the joist that carried them, snapped and pushed up on one side
  const j = frame([0.02, 0.13, 1.42], 82 * rad, 15 * rad, 8 * rad); j.c = j.c.map((v, k) => v + j.A[k] * 0.72); out.push({ long: 1.44, ends: [0.02, 0.14, -0.05, 0.08], w: 0.15, t: 0.15, f: j });
  return out;
})();
function breach(seed) {
  const C = CFG.breach, planes = (x, y) => min(y, H - y);
  const shape = (x, y, z, X, Y, Z) => {
    const low = fall(max(0, y) / 0.55), high = fall(max(0, H - y) / 0.42), lean = 0.60 * ramp(0.1, 2.7, y);        // it leans over into the next divider as it goes up
    const thick = 0.33 + 0.28 * low + 0.18 * high + 0.06 * sin(2.1 * y + x), mid = 0.34 * ramp(1.9, 0.1, y) + 0.06 * sin(1.6 * y + 0.9 * x);
    const stem = slab(X - lean + 0.14, Z - mid, C.half + 0.05 * low, thick, 0.22) * 0.88;
    const mound = smax(Y - 0.50 - 0.10 * sin(2.4 * x + 0.7) + 0.40 * max(0, Z - 0.6) - 0.16 * x, slab(X - 0.06, Z - 0.84 - 0.16 * x, 1.0, 0.76 + 0.10 * sin(3.1 * x + 1), 0.10), 0.2) * 0.85;      // what wells up out of the hole, more on one side
    return smin(stem, mound, 0.36);
  };
  const f = fleshed(shape, planes, seed, 0.9);
  const carve = (d, x, y, z) => {                                       // every board presses the flesh flat: nothing of it is left above a board, and it swells up between them
    if (y > 1.35) return d;
    for (const { f: b, long, w, t } of BOARDS) {
      if (w < CFG.breach.board.w) continue;                             // the joist only sticks out of it
      const px = x - b.c[0], py = y - b.c[1], pz = z - b.c[2], n = px * b.N[0] + py * b.N[1] + pz * b.N[2], a = px * b.A[0] + py * b.A[1] + pz * b.A[2], c = px * b.B[0] + py * b.B[1] + pz * b.B[2];
      const o = max(abs(c) - w / 2 - 0.015, a - long / 2 - 0.02, -a - long / 2 - 0.3, -n - t / 2 - 0.02, n - 0.75);
      if (o < 0.1) d = smax(d, -o, 0.035);
    }
    return d;
  };
  const hard = () => {
    const s = solid(); for (const { f: b, long, ends, w, t } of BOARDS) s.plank(b, long, w - 0.012, t, ends);
    s.quad([-1.24, 0.006, 1.95], [1.0, 0.006, 1.95], [0.98, 0.006, -1.0], [-1.24, 0.006, -0.95], PIT);              // the dark under the floor
    return s.done();
  };
  return { field: (x, y, z) => shut(carve(f(x, y, z), x, y, z), y), planes, hard, box: { x0: -1.6, x1: 2.0, y0: -0.2, y1: H + 0.2, z0: -1.05, z1: 2.25 }, pale: (x, y, z, n) => margin(H - y, -n[1]) };
}

// ================================================================ the list. The words are what an asset request needs.
const m = v => `${v.toFixed(2).replace(/0$/, '')} m`, clear = `At least ${m(M.corridor.min)} of clear floor`;
export const MODELS = [
  { id: 'divider', name: 'Divider', kind: 'general', colour: 0x7fa352, ...divider([4.4, 0.7, 2.2]),
    short: 'Blocks the way.', does: 'Blocks the way, floor to ceiling. She cannot climb it, cut through it or burn through it. In a line it splits a room. Half inside a wall, it takes width from a passage.',
    where: `Free on the floor at any angle, or half sunk into a wall. Its ends run into a wall or another model. ${clear} beside it where she walks.`, states: ['One. It never moves.'] },
  { id: 'lip', name: 'Lip', kind: 'general', works: true, colour: 0xe0463c, ...lip([0.7, 2.3, 3.9]),
    short: 'The way through. Fire opens it.', does: 'The one model that works, and the only way through. Shut, she can see past its edge but not pass. A burst of fire dries it, it shrinks away from the wall, and she squeezes along the wall. It also closes the space above the gap, so nobody climbs over.',
    where: `Its edge against something upright, hard and bare: a wall or a post. It closes from one side only, never against another lip. Its root sits inside a Divider. ${clear} before and behind it.`,
    states: [`Shut: ${m(L.rest)} gap.`, `Dried by fire: ${m(L.burnt)} gap, for a few seconds.`, 'Soaking back: it closes, slowly enough to see.', 'Scarred shut by the blade: the shut shape with a pale scar. Not shown here.'] },
  { id: 'breach', name: 'Breakthrough', kind: 'one-off', colour: 0xf06fb5, ...breach([3.7, 1.4, 6.1]),
    short: 'Shows where it came from. Blocks the way.', does: 'Shows where it came up through the floor. It blocks the way like a Divider and takes the place of one.',
    where: `Once, in the granary, in the line of Dividers. ${clear} in front, where the broken boards end.`, states: ['One. It never moves.'] },
  { id: 'boy', name: 'Boy\u2019s place', kind: 'one-off', colour: 0x23c4c9, ...boysPlace([5.2, 0, 3.3]), standIn: true,
    short: 'Holds the boy. Stand-in, designed on 07B.', does: 'Where the boy is found, stuck to the waist. Only a stand-in: the real one is designed on 07B, where the three ideas fill the passage from wall to wall and take 2.2 to 3.7 m of its length.',
    where: `Once, at the end of the cellar, wall to wall in a passage ${m(M.corridor.faceWall)} wide.`, states: ['See 07B.'] },
];
export const model = id => MODELS.find(o => o.id === id);

// ================================================================ meshing one model
const TAPS = [[0.05, 0.16], [0.13, 0.22], [0.28, 0.26], [0.52, 0.22], [0.85, 0.14]];
export const openness = (f, x, y, z, a, b, c) => { let o = 0; for (const [h, w] of TAPS) o += w * clamp(1 - f(x + a * h, y + b * h, z + c * h) / h, 0, 1); return clamp(1 - o * 1.25, 0, 1); };
// Skin a field: settle every point onto the surface, find which way it faces, how deep it lies and how near the margin it is.
export function mesh(f, planes, pale, box, cell) {
  const net = skin(f, box, cell), n = net.count, P = net.position, N = new Float32Array(n * 3), AO = new Float32Array(n), E = new Float32Array(n), g = [0, 0, 0], near = (x, y, z) => min(f(x, y, z), planes(x, y, z));
  for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const l = slope(f, x, y, z, g, 0.018), s = clamp(f(x, y, z) / max(l, 0.4), -cell * 0.6, cell * 0.6);
    x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = g[0]; N[i * 3 + 1] = g[1]; N[i * 3 + 2] = g[2];
    AO[i] = planes(x, y, z) < 0 ? 0.6 : openness(near, x, y, z, g[0], g[1], g[2]); E[i] = pale(x, y, z, g);
  }
  // the underside is never seen, so it is left out
  const I = [], src = net.index, under = -S * 0.5; for (let t = 0; t < src.length; t += 3) if (!(P[src[t] * 3 + 1] < under && P[src[t + 1] * 3 + 1] < under && P[src[t + 2] * 3 + 1] < under)) I.push(src[t], src[t + 1], src[t + 2]);
  return { position: P, normal: N, ao: AO, edge: E, index: new Uint32Array(I), count: n };
}
const built = new Map();
export function build(id) {
  if (built.has(id)) return built.get(id);
  const o = model(id), out = mesh(o.field, o.planes, o.pale, o.box, CFG.cell[id]), hard = o.hard ? o.hard() : null, lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const Q of [out.position, hard ? hard.position : []]) for (let i = 0; i < Q.length; i++) { lo[i % 3] = min(lo[i % 3], Q[i]); hi[i % 3] = max(hi[i % 3], Q[i]); }
  lo[1] = 0; hi[1] = min(H, hi[1]); if (id === 'lip') hi[0] = 0; if (id === 'boy') { lo[2] = 0; lo[0] = -CFG.boy.half; hi[0] = CFG.boy.half; }
  Object.assign(out, { id, hard, triangles: out.index.length / 3 + (hard ? hard.triangles : 0), lo, hi, size: hi.map((v, i) => v - lo[i]) });
  built.set(id, out); return out;
}
