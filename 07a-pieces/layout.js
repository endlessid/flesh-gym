// The Flesh, 07A: where the models stand in the two rooms, and the one body they melt into.
//
// A line of a layout is [model, x, z, turn, options]. x and z are where the model's own origin goes, turn is in
// degrees about the upright axis, options: { mirror: true } swaps its front and back, { scale } changes its size.
// Without a scale a model is fitted to the height of the room.
import { METRICS as M } from '../07-shared/metrics.js';
import { ramp, clamp, sin, fall, smin, smax, hide, boxDist } from '../07-shared/field.js';
import { H, model, mesh, margin, MODELS } from './pieces.js';

export const CFG = {
  soft: 0.34,                                   // how wide the models melt into each other
  cell: { granary: 0.062, cellar: 0.066 },      // mesh size of the melted body
  behind: 0.11,                                 // what is further inside a wall than this is not drawn
  wide: 4.0,                                    // length of the wider end of the cellar
  length: 12,                                   // the part of the cellar shown here
};
const { abs, max, min } = Math, W = M.granary.width / 2, D = M.granary.depth / 2, C = M.cellar.width / 2, F = M.corridor.faceWall / 2, Z = CFG.length / 2;

export const ROOMS = {
  granary: { name: 'Granary', height: M.ceiling.granary, half: () => W, z0: -D, z1: D },
  cellar: { name: 'Cellar', height: M.ceiling.cellar, step: -Z + CFG.wide, half: z => z > -Z + CFG.wide ? C : F, z0: -Z, z1: Z },
};
const LAYOUT = {
  granary: oneOffs => [
    ['divider', -2.5, 0.15, 6],
    oneOffs > 1 ? ['breach', -0.85, 0.05, 4] : ['divider', -0.85, 0.2, 172],
    ['divider', 0.9, -0.5, 27],
    ['lip', W, -1.25, 6],
  ],
  cellar: () => [
    ['divider', -0.8, 2.8, 20],
    ['lip', C, 2.5, 0],
    ['divider', 0.8, -0.6, 197, { mirror: true }],
    ['lip', -C, -1.0, 180, { mirror: true }],
    ['divider', F - 0.28, -2.9, 80],
    ['boy', 0, -Z, 0, { scale: 1 }],
  ],
};
export function place(room, oneOffs) {
  return LAYOUT[room](oneOffs).map(([id, x, z, turn, o = {}], i) => {
    const s = o.scale ?? ROOMS[room].height / H, a = turn * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), f = o.mirror ? -1 : 1, m = model(id);
    const p = { key: i, id, model: m, x, z, turn, mirror: !!o.mirror, scale: s,
      toRoom: (v, out) => { const X = v[0] * s, Y = v[1] * s, Q = v[2] * s * f; out[0] = x + X * c + Q * n; out[1] = Y; out[2] = z - X * n + Q * c; return out; },
      turned: (v, out) => { const X = v[0], Q = v[2] * f; out[0] = X * c + Q * n; out[1] = v[1]; out[2] = -X * n + Q * c; return out; },
      toModel: (X, Y, Q, out) => { const dx = (X - x) / s, dz = (Q - z) / s; out[0] = dx * c - dz * n; out[1] = Y / s; out[2] = (dx * n + dz * c) * f; return out; } };
    const b = m.box, lo = [99, 99, 99], hi = [-99, -99, -99], q = [0, 0, 0];
    for (let k = 0; k < 8; k++) { p.toRoom([k & 1 ? b.x1 : b.x0, k & 2 ? b.y1 : b.y0, k & 4 ? b.z1 : b.z0], q); for (let j = 0; j < 3; j++) { lo[j] = min(lo[j], q[j]); hi[j] = max(hi[j], q[j]); } }
    p.box = { x0: lo[0], x1: hi[0], y0: lo[1], y1: hi[1], z0: lo[2], z1: hi[2] };
    const l = [0, 0, 0]; p.field = (X, Y, Q) => { p.toModel(X, Y, Q, l); return m.field(l[0], l[1], l[2]) * s; };
    return p;
  });
}
// How often each model is placed, counted from the layouts. Nothing here is typed by hand.
export function count(oneOffs) {
  const rows = MODELS.map(m => ({ model: m, granary: place('granary', oneOffs).filter(p => p.id === m.id).length, cellar: place('cellar', oneOffs).filter(p => p.id === m.id).length })).filter(r => r.granary + r.cellar);
  return { rows, general: rows.filter(r => r.model.kind === 'general').length, oneOff: rows.filter(r => r.model.kind === 'one-off').length, placed: rows.reduce((n, r) => n + r.granary + r.cellar, 0) };
}

// Distance to the nearest wall, floor or ceiling from inside the room.
export const planesOf = r => (x, y, z) => min(y, r.height - y, r.half(z) - abs(x), z - r.z0, r.z1 - z);
// Thin growth on the walls of the cellar's far end. Dressing, not a model: the project's own can go here.
const lining = (x, y, z) => {
  const r = ROOMS.cellar, h = smin(r.half(z) - abs(x), z - r.z0, 0.4), out = z - r.step + 0.35 + 0.30 * sin(1.6 * y + (x > 0 ? 0.4 : 2.6)) + 0.12 * sin(4.3 * y + x);
  const t = 0.075 + 0.05 * ramp(0, -0.6, out) * (1 + sin(1.9 * z + 2.3 * y + x) + 1.4 * fall(max(0, y) / 0.3));
  return smin(hide(h, out, t, 0.05), hide(r.height - y, smax(out, h - 0.42 - 0.12 * sin(2.6 * z + x), 0.2), 0.08, 0.05), 0.25);
};
const clip = r => (x, y, z) => max(abs(x) - r.half(z) - CFG.behind, r.z0 - CFG.behind - z, z - r.z1 - CFG.behind, -0.1 - y, y - r.height - CFG.behind);
const paleOf = r => (x, y, z, n) => max(margin(y, n[1]), margin(r.height - y, -n[1]), margin(r.half(z) - abs(x), -n[0] * Math.sign(x)), margin(z - r.z0, n[2]), margin(r.z1 - z, -n[2]));
const boxOf = (r, c) => { const w = max(r.half(r.z0), r.half(r.z1)); return { x0: -w - c * 2.5, x1: w + c * 2.5, y0: -c * 2.5, y1: r.height + c * 2.5, z0: r.z0 - c * 2.5, z1: r.z1 + c * 2.5 }; };

// Where only the thin lining touches a wall or the ceiling its back is left out, so that a view from outside or above looks into the room.
function open(r, models, m) {
  const P = m.position, thin = new Uint8Array(m.count), b = CFG.behind * 0.5;
  for (let i = 0; i < m.count; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; thin[i] = (y > r.height + b || abs(x) > r.half(z) + b || z < r.z0 - b) && models(x, y, z) > 0.16; }
  const I = m.index, out = []; for (let i = 0; i < I.length; i += 3) if (!(thin[I[i]] && thin[I[i + 1]] && thin[I[i + 2]])) out.push(I[i], I[i + 1], I[i + 2]);
  m.index = new Uint32Array(out); return m;
}
// The body as one field, and as one mesh.
export function bodyField(room, placed, dressed = true) {
  const K = CFG.soft, FAR = 1.0, line = dressed && room === 'cellar';
  return (x, y, z) => {
    let d = FAR + K;
    for (const p of placed) if (boxDist(p.box, x, y, z) < d + K) d = smin(d, p.field(x, y, z), K);
    if (line && z < ROOMS.cellar.step + 1) d = smin(d, lining(x, y, z), 0.2);
    return min(d, FAR);
  };
}
export function melt(room, placed) {
  const r = ROOMS[room], f = bodyField(room, placed), c = clip(r), cell = CFG.cell[room];
  return open(r, bodyField(room, placed, false), mesh((x, y, z) => max(f(x, y, z), c(x, y, z)), planesOf(r), paleOf(r), boxOf(r, cell), cell));
}
export function liningMesh(room) {
  if (room !== 'cellar') return null; const r = ROOMS.cellar, c = clip(r), cell = 0.075, b = boxOf(r, cell);
  return open(r, () => 1, mesh((x, y, z) => max(lining(x, y, z), c(x, y, z)), planesOf(r), paleOf(r), { ...b, z1: r.step + 0.8 }, cell));
}
// The part of a placed model that is inside a wall is pressed flat against it: from outside you see the wall's cut, not a stump.
export function press(room, P, layer = 0) {
  const r = ROOMS[room], b = CFG.behind, top = r.height + 0.075 - 0.009 * layer;       // tops a hair apart, so that two flat cuts do not flicker
  for (let i = 0; i < P.length; i += 3) { const w = r.half(P[i + 2]) + b; P[i] = clamp(P[i], -w, w); P[i + 1] = clamp(P[i + 1], -0.1, top); P[i + 2] = clamp(P[i + 2], r.z0 - b, r.z1 + b); }
  return P;
}
