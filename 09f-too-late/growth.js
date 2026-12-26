// The Flesh, 09F: the growth. One body lies still on the wall between them, on her left and in his cell. What moves in a scene is
// always a stiff piece of its own: a slab, a wall, a trunk. Every shape is a field, negative inside, in metres.
import { PHONE } from '../09-shared/stage.js';
import { grow, bodyMesh, smin, smax, ramp, sin, len2, relief, drift, steps, slab, boxDist, mix } from '../09-shared/body.js';
import { createSkin } from '../09-shared/skin.js';
import { P } from './room.js';

const { w: W, spring: SP, vault: V, slot: O, beam: B, ledge: G, door: D } = P, FINE = PHONE ? 1.25 : 1, d3 = [0, 0, 0], FLOOR = P.cell.floor;
// flat planes that meet in ridges, -1 .. 1: what keeps a wall of it from looking like skin over a belly
const zig = t => Math.abs(t - Math.floor(t) - 0.5) * 4 - 1;
// how far a point is from the stone of the passage, measured inward: 0 on the stone, W in the middle
export const shell = (x, y) => y < SP ? W - Math.abs(x) : (1 - len2(x / W, (y - SP) / V)) * mix(W, V, ramp(0, 0.7, y - SP));
const inside = (f, floor = 0) => (x, y, z) => Math.max(f(x, y, z), -shell(x, y) - 0.02, floor - 0.02 - y);
// the accepted surface laid over a shape, pushed about a little. amount: 1 as in the rooms, less where a piece has to stay flat
const skinned = (shape, amount = 0.7, step = 0.03, push = 0.5) => (x, y, z) => { drift(x, y, z, d3); return shape(x + d3[0] * push, y + d3[1] * push * 0.7, z + d3[2] * push) - relief(x, y, z) * amount - steps(y, x, z, 0.55, step); };
// the thin pale margin where it lies on stone. back: the z of the wall it grows on, if any
const margin = (f, floor, back) => (x, y, z) => {
  let e = 1; const at = (h, a, b, c) => { if (h > 0.7) return; const k = 0.04, d = h - k; e = Math.min(e, Math.max(0, -f(x - a * d, y - b * d, z - c * d)) * 1.1 + Math.max(0, h) * 1.5); };
  at(y - floor, 0, 1, 0); if (back !== undefined) at(z - back, 0, 0, 1); const h = shell(x, y); if (y < SP) at(h, -Math.sign(x), 0, 0); else { const a = x / W / W, b = (y - SP) / V / V, l = len2(a, b) || 1; at(h, -a / l, -b / l, 0); } return e;
};
const make = (f, box, cell, skin, o = {}) => bodyMesh(grow({ f, box, cell: cell * FINE, ...o }), skin.material);

// ---------------------------------------------------------------- what never moves
// on the wall between them: it holds the left side, hangs from the vault down to the timber, and lies at the foot. The opening, the stone over it, the shelf
// under it and the cut stone on the right stay bare. The room in front of the opening is kept free with a knife, so that its left side is one flat face
const FREE = { x0: O.x0 - 0.04, x1: 1.2, y0: O.y0 - G.t - 0.02, y1: B.y0 + 0.02, z0: -1, z1: 3 };
const front = inside((() => {
  const s = skinned((x, y, z) => {
    const left = smax(x - (O.x0 - 0.02), z - (0.50 + 0.12 * sin(1.3 * y + 0.5) - 0.10 * ramp(-0.9, -0.6, x)), 0.12);
    const over = smax(smax(B.y1 + 0.05 - 0.13 * ramp(0.02, 0.10, x) * ramp(0.96, 0.86, x) - 0.05 * sin(7 * x) - y, z - (0.40 + 0.10 * sin(1.9 * x + 1)), 0.08), x - 1.42 + 0.3 * (y - 2.2), 0.15);
    const foot = smax(smax(y - (O.y0 - G.t - 0.03 - 0.30 * ramp(0.02, 0.10, x) - 0.24 * ramp(0.40, 0.47, x)), z - (0.17 + 0.36 * ramp(1.05, 0, y)), 0.07), x - 0.74 + 0.10 * y, 0.05);
    const side = shell(x, y) - (0.34 * ramp(1.9, 0.1, z) + 0.02), upTo = x + 0.35 - 0.5 * ramp(1.4, 0.2, z), along = smax(smax(side, upTo, 0.25), z - 1.66 - 0.12 * sin(2.3 * y), 0.10);
    return smin(smin(smin(left, over, 0.22), foot, 0.26), along, 0.34);
  }, 0.62, 0.035);
  const low = (x, y, z) => { const e = Math.max(z - (0.72 + 0.10 * sin(4 * x)) - 0.55 * ramp(-0.5, -1.3, x), x - 0.42 + 0.10 * sin(5 * z)); return smax(e, y - 0.05 - 0.05 * ramp(0, -0.5, e), 0.04); };
  return (x, y, z) => smax(smin(s(x, y, z), low(x, y, z), 0.14), -boxDist(FREE, x, y, z), 0.035);
})());
// further along the passage, thinner and thinner
const trail = inside((() => { const s = skinned((x, y, z) => { const t = 0.16 * ramp(6.6, 2.0, z) + 0.085, upTo = x + 0.60 - 0.55 * ramp(3.3, 2.2, z) + 0.30 * ramp(3.5, 3.62, z) + 0.26 * ramp(4.7, 4.82, z) + 0.05 * sin(3 * z), end = z - 6.35 + 0.75 * ramp(0.62, 0.70, y) + 0.85 * ramp(1.30, 1.38, y) + 0.05 * sin(5 * y); return smax(smax(shell(x, y) - t, upTo, 0.05), end, 0.05); }, 0.26, 0.012, 0.18), low = (x, y, z) => { const e = Math.max(x + W - 0.62 + 0.20 * ramp(3.0, 5.6, z) + 0.06 * sin(3.3 * z), z - 6.1); return smax(e, y - 0.045 - 0.05 * ramp(0, -0.4, e), 0.04); }; return (x, y, z) => Math.max(smin(s(x, y, z), low(x, y, z), 0.12), P.rib.z1 - 0.02 - z); })());
// in his cell: the left side, the back, the floor round the stump
const cell = inside((x, y, z) => skinnedCell(x, y, z), FLOOR), skinnedCell = skinned((x, y, z) => {
  const side = smax(shell(x, y) - 0.36 - 0.10 * sin(1.6 * z), x + 0.15 - 0.4 * ramp(1.4, 2.6, y), 0.3), back = z - (P.cell.z0 + 0.34 + 0.12 * sin(1.4 * x + 1) - 0.2 * ramp(0.2, 1.4, x)), e = len2((x + 0.55) / 1.05, (z + 1.95) / 0.85) * 0.95 - 1;
  return smax(smin(smin(side, back, 0.4), smax(e, y - FLOOR - 0.06 - 0.16 * ramp(0, -0.6, e), 0.08), 0.25), z - P.wall.back + 0.02, 0.05);
}, 0.6, 0.03);

// ---------------------------------------------------------------- the trunk he strikes: narrow where he cuts, broad where it carries the vault. The cut is a plain wedge
export const CUT = { y: 1.06, z: -1.95, hinge: [0, 1.02, -1.98], hit: [-0.25, 1.13, -1.68] };
const HEAD = P.h - 0.14, wedge = (x, y, z, deep) => { const u = (x + 0.36) * 0.80 + (z + 1.74) * 0.60 + deep, v = y - CUT.y - 0.03 * sin(3 * x); return Math.max(-u, v - 0.02 - 0.62 * Math.max(0, u), -v - 0.03 - 0.10 * Math.max(0, u)); };
const stem = (x, y, z) => { const s = y - CUT.y, wide = 0.40 + 0.46 * ramp(0.05, 1.15, s) + 0.16 * ramp(-0.1, -0.85, s), mid = -0.60 + 0.66 * ramp(0.05, 1.25, s), deep = 0.32 + 0.05 * ramp(0.2, 1.2, s) + 0.12 * ramp(-0.2, -0.8, s); return smax(slab(x - mid - 0.05 * s, z - CUT.z, wide, deep, 0.10), (x - 0.55 + 0.30 * (y - HEAD)) * 0.95, 0.04); };
const trunkF = deep => { const s = skinned(stem, 0.42, 0.03, 0.4); return (x, y, z) => Math.max(smax(s(x, y, z), -wedge(x, y, z, deep), 0.012), CUT.y - 0.004 - y, y - HEAD); };
const stumpF = deep => { const s = skinned(stem, 0.42, 0.03, 0.4); return (x, y, z) => Math.max(smax(s(x, y, z), -wedge(x, y, z, deep), 0.012), y - CUT.y + 0.004, FLOOR - 0.02 - y); };
const raw = deep => (x, y, z) => ramp(0.030, 0.006, wedge(x, y, z, deep)) , torn = (x, y, z, nx, ny) => ramp(0.035, 0.010, Math.abs(y - CUT.y)) * ramp(0.4, 0.8, Math.abs(ny));

// ---------------------------------------------------------------- the pieces that move
// the slab: as long as the opening and a little more, as high as the space between shelf and timber. Its right end is flat. Drawn where it stands when it is shut
export const SLAB = { x0: -1.02, x1: P.pier.x, y0: O.y0 + 0.004, y1: B.y0 - 0.006, z1: 0.33 };
const slabF = (() => { const s = skinned((x, y, z) => z - SLAB.z1 + 0.035 - 0.022 * zig(0.62 * x + 0.35 * y + 0.1), 0.34, 0.022, 0.3); return (x, y, z) => smax(smax(s(x, y, z), Math.max(SLAB.y0 - y, y - SLAB.y1), 0.018), Math.max(x - SLAB.x1, SLAB.x0 - x, -0.02 - z), 0.012); })();
// the first scene's piece: the same, but twice as high. It stands on the shelf, leans back a little, and buries the timber
export const SLAM = { x0: -1.05, x1: P.pier.x, y0: O.y0 + 0.004, y1: B.y1 + 0.14, z1: 0.45 };
const slamF = (() => { const s = skinned((x, y, z) => z - SLAM.z1 + 0.035 + 0.10 * (y - SLAM.y0) - 0.026 * zig(0.55 * x + 0.42 * y + 0.2) - 0.018 * zig(0.9 * y - 0.3 * x + 0.4), 0.36, 0.03, 0.3); return (x, y, z) => smax(smax(s(x, y, z), Math.max(SLAM.y0 - y, y - SLAM.y1), 0.018), Math.max(x - SLAM.x1, SLAM.x0 - x, -0.02 - z), 0.012); })();
// a whole wall of it, from side to side: front at z 0, half a metre deep
export const WALL = { deep: 0.55 };
const wallF = inside((() => { const s = skinned((x, y, z) => z + 0.06 + 0.060 * zig(0.50 * y + 0.21 * x + 0.12) + 0.040 * zig(0.36 * x - 0.24 * y + 0.35), 0.34, 0.05, 0.35); return (x, y, z) => Math.max(s(x, y, z), -WALL.deep - z); })());
// what fills the stairwell in the end: flat on top, flat in front, between the two walls of the steps
export const STAIR = { x: P.stair, y: P.top - 0.10, z: P.out + 1.62 };
const stairF = (() => { const s = skinned((x, y, z) => smax(z - STAIR.z - 0.10 * sin(1.7 * x + 0.5) + 0.05 * y, y - STAIR.y - 0.03 * sin(2.3 * x + z), 0.10), 0.45, 0.03, 0.4); return (x, y, z) => Math.max(s(x, y, z), Math.abs(x) - STAIR.x - 0.02, P.out - 0.3 - z, -0.02 - y); })();

// ---------------------------------------------------------------- the last scene: the same body round a doorway, and what fills the doorway
const gate = inside((() => {
  const s = skinned((x, y, z) => {
    const right = smax(smax(D.x1 + 0.36 + 0.13 * ramp(1.02, 0.94, y) * ramp(0.46, 0.54, y) - x, z - (0.36 + 0.10 * sin(1.3 * y + 1.5) + 0.18 * ramp(0.5, 0, y)), 0.08), 0.02 - z, 0.02), over = smax(smax(D.y + 0.35 - 0.12 * ramp(0.10, 0.18, x) * ramp(0.86, 0.78, x) - y, z - (0.34 + 0.09 * sin(1.7 * x + 0.4)), 0.08), -1.12 - x + 0.4 * (y - 2.3), 0.12);
    const side = shell(x, y) - (0.26 * ramp(1.8, 0.1, z) + 0.02), along = smax(smax(side, 0.55 - x + 0.25 * ramp(1.8, 0.4, z), 0.25), z - 1.66 - 0.12 * sin(2.3 * y), 0.10); return smin(smin(right, over, 0.20), along, 0.30);
  }, 0.55, 0.035); return s;
})());
export const FILL = { z0: -0.72, z1: -0.20, sill: [O.y0 - 0.15, O.y0], head: [O.y1, O.y1 + 0.17] };
const fillF = (() => { const s = skinned((x, y, z) => z - FILL.z1 - 0.02 * sin(3 * x), 0.40, 0.03, 0.35), hole = { x0: D.x0 - 1, x1: D.x1 + 1, y0: FILL.sill[0] + 0.02, y1: FILL.head[1] - 0.02, z0: -2, z1: 2 }; return (x, y, z) => Math.max(smax(s(x, y, z), -boxDist(hole, x, y, z), 0.04), D.x0 + 0.012 - x, x - D.x1 + 0.012, FILL.z0 - z, y - D.y + 0.012, -0.02 - y); })();
const pushF = (() => { const s = skinned((x, y, z) => z - FILL.z1 - 0.05 + 0.03 * sin(2.4 * x + 1), 0.55, 0.035, 0.4); return (x, y, z) => Math.max(s(x, y, z), D.x0 + 0.012 - x, x - D.x1 + 0.012, FILL.z0 - 0.2 - z, y - D.y + 0.012, -0.02 - y); })();

export function createGrowth(scene) {
  const skin = createSkin(), meat = createSkin({ kind: 3 }), made = {}, both = f => { f(skin); f(meat); };
  const full = { x0: -W - 0.1, x1: W + 0.1, y0: -0.08, y1: P.h + 0.08 };
  const recipe = {
    front: () => make(front, { ...full, z0: -0.05, z1: 1.9 }, 0.055, skin, { edge: margin(front, 0, 0) }),
    trail: () => make(trail, { ...full, z0: 2.0, z1: 7.0 }, 0.075, skin, { edge: margin(trail, 0) }),
    cell: () => make(cell, { ...full, y0: FLOOR - 0.08, z0: P.cell.z0 - 0.05, z1: P.wall.back + 0.05 }, 0.075, skin, { edge: margin(cell, FLOOR, P.cell.z0) }),
    trunk: () => make(trunkF(0.40), { x0: -1.3, x1: 1.25, y0: CUT.y - 0.06, y1: HEAD + 0.06, z0: -2.6, z1: -1.3 }, 0.050, meat, { spot: (x, y, z, a, b, c) => Math.max(raw(0.40)(x, y, z), torn(x, y, z, a, b, c)) }),
    stump: () => make(stumpF(0.40), { x0: -1.4, x1: 0.3, y0: FLOOR - 0.06, y1: CUT.y + 0.06, z0: -2.7, z1: -1.2 }, 0.050, meat, { spot: (x, y, z, a, b, c) => Math.max(raw(0.40)(x, y, z), torn(x, y, z, a, b, c)) }),
    slab: () => make(slabF, { x0: SLAB.x0 - 0.05, x1: SLAB.x1 + 0.05, y0: SLAB.y0 - 0.05, y1: SLAB.y1 + 0.05, z0: -0.08, z1: 0.62 }, 0.045, skin),
    slam: () => make(slamF, { x0: SLAM.x0 - 0.05, x1: SLAM.x1 + 0.05, y0: SLAM.y0 - 0.05, y1: SLAM.y1 + 0.05, z0: -0.08, z1: 0.70 }, 0.045, skin),
    wall: () => make(wallF, { ...full, z0: -WALL.deep - 0.06, z1: 0.42 }, 0.075, skin),
    stair: () => make(stairF, { x0: -STAIR.x - 0.06, x1: STAIR.x + 0.06, y0: -0.06, y1: STAIR.y + 0.25, z0: P.out - 0.36, z1: STAIR.z + 0.35 }, 0.055, skin),
    gate: () => make(gate, { ...full, z0: -0.05, z1: 1.9 }, 0.06, skin, { edge: margin(gate, 0, 0) }),
    fill: () => make(fillF, { x0: D.x0 - 0.05, x1: D.x1 + 0.05, y0: -0.08, y1: D.y + 0.05, z0: FILL.z0 - 0.06, z1: 0.12 }, 0.05, skin),
    push: () => make(pushF, { x0: D.x0 - 0.05, x1: D.x1 + 0.05, y0: -0.08, y1: D.y + 0.05, z0: FILL.z0 - 0.26, z1: 0.18 }, 0.055, skin),
  };
  // one piece, grown the first time it is asked for. A second one of the same kind shares its shape
  const get = (name, key = name) => { if (made[key]) return made[key]; const o = key === name ? recipe[name]() : bodyMesh(get(name).geometry, get(name).material); o.visible = false; o.name = key; scene.add(o); return made[key] = o; };
  return { skin, meat, both, get, made, recipe };
}
