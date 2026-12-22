// The Flesh, 06B: the growth. A handful of parts, one body, one thing that moves.
//
// A test places parts; finish() melts them into one field (field.js), meshes it once, and hands
// the harness a body that the figure, the camera, the fire and the blade can all ask about.
//
// The lip is the only thing that moves, and it is not a separate mesh. It is a stretch of the body
// that shrinks along one line, away from whatever it closes against. The mesh and the questions both
// go through the same shrinking, so what is drawn and what is solid cannot differ, and there is no
// seam because there is nothing to join.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../06-shared/metrics.js';
import { len3, sin, fall, clamp, mix, ramp, smin, smax, hide, slab, boxDist, drift, relief, slope, skin } from './field.js';

const L = M.lip;
export const CFG = {
  soft: 0.36,                          // how wide the parts melt into each other
  cell: { granary: 0.062, cellar: 0.066, long: 0.078 },   // size of a mesh cell; a long passage makes do with a coarser one
  panel: { length: M.wall.module, curl: 1.45, foot: 0.4, rim: 0.07 },
  bulkhead: { length: M.prop.typicalMax },
  hood: { length: M.prop.typicalMax },
  skirt: { width: M.prop.max, reach: 1.0 },
  lip: {
    length: 1.0,                       // from its root in the body to its edge
    dry: 0.35,                         // seconds to shrivel
    hold: 3.6,                         // seconds it stays open before it stirs
    warn: 1.1,                         // seconds of quivering before it closes
    soak: 1.5,                         // seconds to close
    bulge: 0.1,                        // how far folds and soft joins make it swell past its plain shape
    side: 0.32,                        // a hanging lip leaves this much beside each wall as it was
    fade: 0.3,                         // how gradually the bite of a burst runs out
    beside: 0.8,                       // a burst this close to the mouth of a slit still counts
    behind: 0.5,                       // a burst from inside also refreshes this much behind her
    cuts: 3,                           // the cut that shuts it for good
    spare: 0.02,                       // after the last cut but one, the gap is this much over the least she needs
    give: 0.41,                        // a closing lip presses on her but leaves this much, and pushes her out
    yield: 2.5,                        // and gives way this fast, per second, as she is pushed along
    pucker: 0.24, quiver: 0.022,       // how uneven a dried edge is, and how far it trembles
    heat: M.lip.top + 0.4,             // fire counts as hitting the lip up to this height
  },
  creep: { soft: 0.3, back: 0.035 },   // where the body meets a floor, a wall or a beam it spreads and thins
  coat: { thick: 0.09, reach: 0.42, side: 0.16 },  // posts and beams it touches are coated this thick, this far along
  grid: 0.1,                           // spacing of the samples along the depth of a slit
  slice: 3,                            // the static skin is drawn in slices this long, so that what is out of view costs nothing
  stain: { cell: 0.09, reach: 0.75, dark: 0.62 },     // the damp dark round the body on floor, walls and ceiling
  apart: 0.55,                         // how far the parts are drawn apart
};

// The light that leaks through a slit at rest: a wedge on the floor and a strip on the wall beside it,
// both on the side she comes from. Without it a slit against a wall looks sealed.
const LEAK = { colour: 0xffb76a, reach: 1.5, wide: 0.62, wall: 0.8, rest: 0.34, open: 0.75 };
const leakLight = new THREE.MeshBasicMaterial({ color: LEAK.colour, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

export const PARTS = {
  panel: { name: 'Panel', colour: 0xc98a4b, working: false, says: 'lines a stretch of wall' },
  bulkhead: { name: 'Bulkhead', colour: 0x7f9b57, working: false, says: 'runs out into the room' },
  hood: { name: 'Hood', colour: 0x5f8fb0, working: false, says: 'closes over the top of a gap' },
  skirt: { name: 'Skirt', colour: 0x8f78ab, working: false, says: 'runs out over the floor' },
  lip: { name: 'Lip', colour: 0xe0524a, working: true, says: 'shrinks from fire, scars from the blade' },
};

// ---------------------------------------------------------------- where a part stands
// Every part runs away from its root along `run`. Local a: along the run, v: up, b: across.
// The four compass runs are quarter turns of one another; `down` hangs the same part from the vault.
const RUNS = {
  east: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], north: [[0, 0, -1], [0, 1, 0], [1, 0, 0]], west: [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], south: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]],
  down: [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
};
function frameOf(run, origin, flip = false) {
  const [A, V, B0] = RUNS[run], B = flip ? B0.map(n => -n) : B0;
  return { run, origin, A, V, B, m: new Float64Array([...A, ...V, ...B, ...origin]) };
}
const to = (f, x, y, z, out) => { const m = f.m, X = x - m[9], Y = y - m[10], Z = z - m[11];
  out[0] = X * m[0] + Y * m[1] + Z * m[2]; out[1] = X * m[3] + Y * m[4] + Z * m[5]; out[2] = X * m[6] + Y * m[7] + Z * m[8]; };
const from = (f, a, v, b) => [0, 1, 2].map(i => f.origin[i] + a * f.A[i] + v * f.V[i] + b * f.B[i]);
function boxOf(f, a, v, b, pad = 0.18) {
  const p = from(f, a[0], v[0], b[0]), q = from(f, a[1], v[1], b[1]), lo = i => Math.min(p[i], q[i]) - pad, hi = i => Math.max(p[i], q[i]) + pad;
  return { x0: lo(0), x1: hi(0), y0: lo(1), y1: hi(1), z0: lo(2), z1: hi(2) };
}

// ---------------------------------------------------------------- the shapes of the parts
// Each takes the true local place (a0, v0, b0) and the drifted one (a, v, b). H is the height it spans.
const { abs } = Math;
const SHAPES = {
  panel(H, { length, curl, foot, rim }) {
    return (a0, v0, b0, a, v, b) => {
      const low = fall((v0) / 0.5), high = fall((H - v0) / 0.45);
      const out = abs(b) - (length / 2 + 0.16 * low + 0.12 * high), deep = ramp(0, -0.8, out);
      const wall = hide(a0, out, 0.1 + deep * (0.07 + 0.24 * low + 0.2 * high + 0.05 * sin(1.7 * b + 2.4 * v)), rim);
      const over = hide(H - v0, smax(out, a - curl - 0.12 * sin(2.3 * b), 0.3), 0.1 + deep * 0.07 * (1 + sin(2.1 * a + 1.3 * b)), rim);
      const under = hide(v0, smax(out, a - foot - 0.1 * sin(2.9 * b + 1), 0.3), 0.08, rim);
      return smin(smin(wall, over, 0.4), under, 0.3);
    };
  },
  bulkhead(H, { length }) {
    return (a0, v0, b0, a, v, b) => {
      const low = fall((v0) / 0.55), high = fall((H - v0) / 0.42);
      // heavy at the foot, narrow at the shoulder, wide again where it holds on overhead
      const thick = 0.27 + 0.36 * low + 0.2 * high + 0.09 * ramp(1.9, 0.7, v0) + 0.04 * sin(2.3 * v0 + 0.4 + 0.8 * a);
      return slab(a - length / 2, b - 0.08 * sin(1.7 * v0 + 0.5 + 1.1 * a), length / 2 + 0.28, thick, 0.26) * 0.9;
    };
  },
  // the lip is thin where it leaves the body and swells to its full depth along the thing it closes against
  lip(H, { length, depth, rest, top }) {
    return (a0, v0, b0, a, v, b) => {
      const u = length - a, low = fall((v0) / 0.35);
      const half = mix(depth / 2 - CFG.lip.bulge, 0.36, ramp(0.42, 1.15, u)) + 0.07 * low - 0.05 * ramp(0.5, 1.4, v0) * ramp(2.2, 1.5, v0);
      const near = rest > 0.2 ? rest : rest - 0.55;             // it grows past the slit, and the slit is then cut clean
      const d = slab(u - (1.45 + near) / 2, b, (1.45 - near) / 2, half, 0.21);
      return top ? smax(d, v - top - 0.32, 0.3) : d;
    };
  },
  hood(H, { length, depth, top }) {
    return (a0, v0, b0, a, v, b) => {
      const u = length - a, wall = fall((u) / 0.3), half = Math.max(0.36, depth / 2 - 0.05) + 0.1 * wall + 0.12 * fall((H - v0) / 0.3);
      const base = top + 0.05 + 0.04 * sin(3 * b), tall = H + 0.6 - base;
      const span = smax(slab(b, v - base - tall / 2, half, tall / 2, 0.27), u - length - 0.2, 0.2);
      const spread = hide(u, smax(abs(b) - half - 0.3, top + 0.02 - v, 0.25), 0.1, 0.06);
      return smin(span, spread, 0.3);
    };
  },
  skirt(H, { width, reach }) {
    return (a0, v0, b0, a, v, b) => {
      const out = slab(a - reach / 2 + 0.3, b, reach / 2 + 0.3, width / 2, 0.45);
      return hide(v0, out, 0.07 + 0.12 * ramp(0, -0.7, out), 0.06);
    };
  },
};

// ---------------------------------------------------------------- the lip in motion
const smooth = k => k * k * (3 - 2 * k);
function makeLip({ frame, down, depth, rest, burnt, least, length, top, H, name, pair }) {
  const root = down ? 2.2 : length + 0.05, reach = depth / 2 + 0.7, n = 2 * Math.ceil(reach / CFG.grid) + 1, C = CFG.lip;
  const lip = {
    name, frame, depth, rest, root, top, H, pair, half: depth / 2, reach,
    open: new Float32Array(n), aim: new Float32Array(n), left: new Float32Array(n),       // along the depth: how open, how open it wants to be, seconds left
    cuts: 0, sealed: false, seal: 0, shake: 0, time: 0, moved: true,
    // how far the edge draws back when fully dried: one step less for every cut
    travel: () => lip.sealed ? 0 : mix(burnt, least, Math.min(lip.cuts, C.cuts - 1) / (C.cuts - 1)) - rest,
    at: w => (w + reach) / (2 * reach) * (n - 1),
    opened(w) { const s = clamp(lip.at(w), 0, n - 1), i = Math.min(n - 2, s | 0); return mix(lip.open[i], lip.open[i + 1], s - i); },
    // how far the edge has drawn back at height v and depth w
    drawn(v, w) {
      const side = 1 - ramp(lip.half + 0.28, reach, abs(w));
      if (side <= 0) return 0;
      const o = lip.opened(w), up = top ? 1 - ramp(top - 0.5, top + 0.12, v) : ramp(C.side, C.side + 0.4, v) * ramp(H - C.side, H - C.side - 0.4, v);
      if (up <= 0) return 0;
      const uneven = (0.5 + 0.5 * sin(8 * v + 2.2 * sin(4.3 * w + 1))) * (0.5 + 0.5 * sin(6.1 * w + 1.4 * sin(3.1 * v)));
      let d = lip.travel() * o * (1 + C.pucker * uneven * o);
      if (lip.shake > 0) d -= C.quiver * lip.shake * o * (0.5 + 0.5 * sin(lip.time * 41 + v * 5 + w * 3));
      if (lip.seal > 0) d -= lip.seal * (rest < 0.2 ? rest + 0.06 : 0.12);
      return d * up * side;
    },
    // where a point of the shrunken body was at rest, along u (u: distance from the thing it closes against)
    before(u, d) {
      if (d === 0 || u >= root) return u;
      const edge = rest + d;
      return u <= edge ? u - d : u - d * (1 - smooth((u - edge) / (root - edge)));
    },
    // and where a point at rest is now
    after(u0, d) {
      if (d === 0 || u0 >= root) return u0;
      if (u0 <= rest) return u0 + d;
      let lo = Math.min(u0, u0 + d), hi = Math.max(u0, u0 + d);
      for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (lip.before(m, d) < u0) lo = m; else hi = m; }
      return (lo + hi) / 2;
    },
  };
  return lip;
}

// ---------------------------------------------------------------- the growth
// to: { group, world }. material: from clay.js. depth: how deep every lip is.
export function createGrowth({ group, world, room, fx, skinned, depth }) {
  const parts = [], lips = [], fills = [], H = room.height, B = room.bounds, W = B.x1 - B.x0;
  const add = (type, frame, spec, box, height = H) => { const p = { type, frame, box, shape: SHAPES[type](height, spec), id: parts.length }; parts.push(p); return p; };
  const onWall = { east: (s) => [B.x0, 0, s], west: (s) => [B.x1, 0, s], south: (s) => [s, 0, B.z0], north: (s) => [s, 0, B.z1] };
  let body = null;

  const growth = {
    depth, parts, lips,
    // ------------------------------------------------------------ placing parts
    // a panel on a wall. run: the way it faces, away from the wall. at: its middle, measured along the wall
    panel({ run, at, flip }) {
      const f = frameOf(run, onWall[run](at), flip), C = CFG.panel;
      add('panel', f, C, boxOf(f, [-0.3, C.curl + 0.2], [-0.2, H + 0.2], [-C.length / 2 - 0.3, C.length / 2 + 0.3]));
    },
    // a free-standing stretch from its root `at` along `run`; run: 'down' hangs it from the vault
    bulkhead({ run, at, flip }) {
      const C = CFG.bulkhead, down = run === 'down', f = frameOf(run, down ? [B.x0, H, at[1]] : [at[0], 0, at[1]], flip);
      add('bulkhead', f, C, boxOf(f, [-0.3, C.length + 0.3], [-0.2, (down ? W : H) + 0.2], [-0.75, 0.75]), down ? W : H);
    },
    // a lip that closes against the hard thing at `closes`. shared: it meets another lip there, so each takes half the gap
    // front: 1 or -1, the end of the slit she comes to first, where that is not simply the end nearer the start
    lip({ run, closes, shared = null, front = 0 }) {
      const C = CFG.lip, down = run === 'down', half = shared ? 0.5 : 1;
      const [A] = RUNS[run], o = down ? [B.x0, 0, closes[1]] : [closes[0], 0, closes[1]];
      const f = frameOf(run, o.map((c, i) => c - A[i] * C.length)), top = down ? 0 : L.top;
      // hanging, the way through is under it: at rest only the boy fits, burnt she can crouch
      const size = down ? { rest: M.gap.childCrawl, burnt: M.gap.crouchUnder, least: M.character.crouch + C.spare }
        : { rest: L.rest * half, burnt: L.burnt * half, least: (M.gap.squeeze + C.spare) * half };
      const lip = makeLip({ frame: f, down, depth, length: C.length, top, H: down ? W : H, name: `lip ${lips.length + 1}`, pair: shared, ...size });
      lip.down = down; lip.closes = closes; lip.front = front || Math.sign((room.start.at[0] - closes[0]) * f.B[0] + (room.start.at[1] - closes[1]) * f.B[2]) || 1;
      lips.push(lip);
      lip.part = add('lip', f, { length: C.length, depth, rest: size.rest, top }, boxOf(f, [-0.35, C.length + (shared ? 0.55 : 0)], [-0.2, down ? W + 0.2 : top + 0.4], [-depth / 2 - 0.1, depth / 2 + 0.1]), down ? W : H);
      return lip;
    },
    // carries the body over the gap at `closes` and onto the wall behind it
    hood({ run, closes }) {
      const C = CFG.hood, [A] = RUNS[run], f = frameOf(run, [closes[0] - A[0] * C.length, 0, closes[1] - A[2] * C.length]);
      add('hood', f, { length: C.length, depth, top: L.top }, boxOf(f, [-0.3, C.length], [L.top - 0.1, H + 0.2], [-depth / 2 - 0.6, depth / 2 + 0.6]));
    },
    // where the body runs out over the floor from `at` along `run`
    skirt({ run, at, flip }) {
      const C = CFG.skirt, f = frameOf(run, [at[0], 0, at[1]], flip);
      add('skirt', f, C, boxOf(f, [-0.4, C.reach], [-0.1, 0.3], [-C.width / 2, C.width / 2]));
    },
    // the inside of a body whose faces are all built. Not a part: a real build leaves it hollow, because nobody ever sees it
    fill({ x: [x0, x1], z: [z0, z1] }) { fills.push({ x0, x1, y0: -1, y1: H + 1, z0, z1 }); },

    finish() { body = assemble({ group, world, room, parts, lips, fills, skinned, fx }); Object.assign(growth, body); world.field = growth; return growth; },
    counts() { const n = Object.fromEntries(Object.keys(PARTS).map(k => [k, 0])); for (const p of parts) n[p.type]++; return n; },
  };
  return growth;
}

function assemble({ group, world, room, parts, lips, fills, skinned, fx }) {
  const B = room.bounds, H = room.height, C = CFG.lip, t0 = performance.now();
  // posts, beams and frames: the body coats what it touches
  const solids = world.boxes.filter(b => ['post', 'beam', 'stud', 'frame'].includes(b.kind)
    && !(b.kind === 'stud' && lips.some(l => l.top && !l.pair && abs((b.x0 + b.x1) / 2 - l.closes[0]) < 0.3 && abs((b.z0 + b.z1) / 2 - l.closes[1]) < 2.4)));     // a post beside a slit stays bare
  const planes = (x, y, z) => Math.min(y, H - y, x - B.x0, B.x1 - x, z - B.z0, B.z1 - z);
  const d3 = new Float64Array(3), l0 = new Float64Array(3), l1 = new Float64Array(3), K = CFG.soft;

  // A panel stops short of the place where a lip closes: the lip needs something hard there, not growth.
  for (const p of parts) if (p.type === 'panel') p.stops = lips.filter(l => l.top && !l.pair && p.frame.A.every((c, i) => Math.round(c + l.frame.A[i]) === 0)).map(l => ({ i: abs(l.frame.A[0]) ? 2 : 0, at: abs(l.frame.A[0]) ? l.closes[1] : l.closes[0], clear: l.half + 0.72 }));
  const shapeOf = (p, x, z) => {
    let q = p.shape(l0[0], l0[1], l0[2], l1[0], l1[1], l1[2]);
    if (p.stops) for (const s of p.stops) q = smax(q, s.clear - abs((s.i ? z : x) - s.at), 0.25);
    return q;
  };
  // What is near each half metre of the room, so that a question asks only its neighbours.
  const G = 0.5, FAR = 1.05, gx = Math.ceil((B.x1 - B.x0) / G) + 2, gy = Math.ceil(H / G) + 2, gz = Math.ceil((B.z1 - B.z0) / G) + 2, cells = new Array(gx * gy * gz);
    function around(x, y, z) {
    const i = clamp(Math.floor((x - B.x0) / G) + 1, 0, gx - 1), j = clamp(Math.floor(y / G) + 1, 0, gy - 1), k = clamp(Math.floor((z - B.z0) / G) + 1, 0, gz - 1), n = i + gx * (j + gy * k);
    if (cells[n]) return cells[n];
    const cx = B.x0 + (i - 0.5) * G, cy = (j - 0.5) * G, cz = B.z0 + (k - 0.5) * G, near = b => boxDist(b, cx, cy, cz) < FAR + G * 0.867;
    return cells[n] = { parts: parts.filter(p => near(p.box)), solids: solids.filter(near), fills: fills.filter(near), slits: lips.filter((l, i) => near(l.part.box) && !lips.some((o, j) => j < i && l.pair && o.pair === l.pair)) };     // two lips share one slit
  }

  // ---- the body at rest
  // wall: how far the nearest wall, floor or vault is, when that differs from where we ask (see live)
  function rest(x, y, z, wall) {
    const here = around(x, y, z), P = here.parts;
    if (P.length === 0 && here.fills.length === 0) return FAR;
    let d = FAR + K;
    drift(x, y, z, d3);
    const X = x + d3[0], Y = y + d3[1], Z = z + d3[2];
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (boxDist(p.box, x, y, z) >= d + K) continue;
      to(p.frame, x, y, z, l0); to(p.frame, X, Y, Z, l1);
      d = smin(d, shapeOf(p, x, z), K);
    }
    for (const f of here.fills) d = smin(d, boxDist(f, X, Y, Z), K);
    if (d > FAR) d = FAR;
    if (d < 0.75) {
      // coat what it touches, and spread where it meets a surface
      for (const s of here.solids) { const q = boxDist(s, x, y, z); if (q < 0.6) d = smin(d, smax(q - CFG.coat.thick, d - (s.kind === 'post' || s.kind === 'beam' ? CFG.coat.reach : CFG.coat.side), 0.16), 0.2); }
      const S = CFG.creep.soft, e = CFG.creep.back;
      const near = wall === undefined ? planes(x, y, z) : wall;
      if (near < S) d = Math.max(smin(d, near + e, S), d - S * 0.5);       // only right beside the body: a bare wall is not growth
      if (d < 0.35 && d > -0.4) d -= relief(x, y, z) * ramp(0.03, 0.34, near) * ramp(0.35, 0.1, d);
    } else d -= 0.12 * ramp(0.75, 1.1, d);
    // keep the slit at rest clear, all the way along what it closes against
    for (const lip of here.slits) {
      to(lip.frame, x, y, z, l0);
      const u = C.length - l0[0];
      if (lip.down) {
        const under = Math.max(u - lip.rest, C.side - l0[1], l0[1] - lip.H + C.side, abs(l0[2]) - lip.half - 0.3);
        if (under < 0.3) d = smax(d, -under, 0.1);
        continue;
      }
      const wide = lip.rest * (1 - 0.85 * ramp(lip.top - 0.45, lip.top, l0[1])), side = lip.pair ? abs(u) - wide : u - wide;     // it runs out to nothing at the top
      const slit = Math.max(side, l0[1] - lip.top, abs(l0[2]) - lip.half - 0.68);
      if (slit < 0.3) d = smax(d, -slit, 0.1);
    }
    return d;
  }

  // ---- the body now: every lip shrinks its own stretch
  for (const l of lips) l.partner = l.pair ? lips.find(o => o !== l && o.pair === l.pair) : null;
  const m = [0, 0, 0];
  function live(x, y, z) {
    let best = Infinity, whose = null, most = 0;            // where two slits come close, the one that has moved furthest here decides
    for (const lip of lips) {
      to(lip.frame, x, y, z, m);
      const u = C.length - m[0], V = m[1], w = m[2];
      if (u >= lip.root || u < (lip.pair ? -1.4 : -0.4) || abs(w) >= lip.reach || V > (lip.top || lip.H) + 0.12) continue;
      const d = lip.drawn(V, w), key = lip.pair || lip;
      // a lip at rest is part of the body at rest, unless it faces one that has moved
      const moved = lip.pair && u < 0 ? Math.max(abs(d), abs(lip.partner.drawn(V, -w))) : abs(d);
      if (moved === 0 || (whose !== key && moved <= most)) continue;
      let v = lip.before(u, d), over = 0;
      if (v < 0) { over = -v; v = 0; }
      const k = u - v, A = lip.frame.A;                     // move the question k along the run
      const q = rest(x + A[0] * k, y + A[1] * k, z + A[2] * k, planes(x, y, z)) + over;
      best = whose === key ? Math.min(best, q) : q; whose = key; most = Math.max(most, moved);
      // on this side of a facing pair the lip itself has to answer too: beyond its root that is the body at rest
      if (lip.pair && u < 0 && -u >= lip.partner.root) best = Math.min(best, rest(x, y, z));
    }
    return whose ? best : rest(x, y, z);
  }

  // ---- one skin
  const pad = 0.075, cell = CFG.cell[B.z1 - B.z0 > 12 ? 'long' : room.kind];
  const clip = (x, y, z) => Math.max(B.x0 - pad - x, x - B.x1 - pad, B.z0 - pad - z, z - B.z1 - pad);
  const net = skin((x, y, z) => Math.max(rest(x, y, z), clip(x, y, z)), { x0: B.x0 - pad - cell * 1.5, x1: B.x1 + pad + cell * 2, y0: -cell * 1.02, y1: H + cell, z0: B.z0 - pad - cell * 1.5, z1: B.z1 + pad + cell * 2 }, cell);
  const n = net.count, P = net.position, N = new Float32Array(n * 3), AO = new Float32Array(n), edge = new Float32Array(n), owner = new Uint16Array(n), hidden = new Uint8Array(n);
  const g = [0, 0, 0], solidNear = (x, y, z) => { let q = Math.min(rest(x, y, z), planes(x, y, z)); for (const s of around(x, y, z).solids) q = Math.min(q, boxDist(s, x, y, z)); return q; };
  const TAPS = [[0.05, 0.16], [0.13, 0.22], [0.28, 0.26], [0.52, 0.22], [0.85, 0.14]];
  const shade = (f, x, y, z, a, b, c) => { let o = 0; for (const [h, w] of TAPS) o += w * clamp(1 - f(x + a * h, y + b * h, z + c * h) / h, 0, 1); return clamp(1 - o * 1.25, 0, 1); };
  for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (clip(x, y, z) > -cell * 0.6 && rest(x, y, z) < -0.02) hidden[i] = 1;          // on the cut face behind a wall or above the ceiling
    if (!hidden[i]) {                                                                 // settle onto the surface; its slope there is the way the skin faces
      const l = slope(rest, x, y, z, g), s = clamp(rest(x, y, z) / Math.max(l, 0.4), -cell * 0.6, cell * 0.6);
      x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
    }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    if (hidden[i]) { const dx = Math.max(B.x0 - x, x - B.x1), dz = Math.max(B.z0 - z, z - B.z1); g[0] = dx >= dz ? Math.sign(x) : 0; g[1] = 0; g[2] = dx >= dz ? 0 : Math.sign(z); }
    N[i * 3] = g[0]; N[i * 3 + 1] = g[1]; N[i * 3 + 2] = g[2];
    AO[i] = hidden[i] ? 0.75 : shade(solidNear, x, y, z, g[0], g[1], g[2]);
    // thin: a hide lying close to something, seen from above or at its rim
    let thin = 0;
    if (!hidden[i]) for (const [h, a] of [[y, g[1]], [H - y, -g[1]], [x - B.x0, g[0]], [B.x1 - x, -g[0]], [z - B.z0, g[2]], [B.z1 - z, -g[2]]]) if (h < 0.2) thin = Math.max(thin, ramp(0.13, 0.03, h) * ramp(0.05, 0.45, a));
    edge[i] = thin;
    let bd = Infinity; drift(x, y, z, d3); const X = x + d3[0], Y = y + d3[1], Z = z + d3[2];
    for (const p of parts) { if (boxDist(p.box, x, y, z) > bd + 0.2) continue; to(p.frame, x, y, z, l0); to(p.frame, X, Y, Z, l1); const q = shapeOf(p, x, z); if (q < bd) { bd = q; owner[i] = p.id; } }
  }

  // ---- which lip moves which vertex
  const ride = new Int16Array(n).fill(-1), R = [];                       // R: { i, lip, u, v, w }
  for (let i = 0; i < n; i++) {
    if (hidden[i]) continue;
    for (const [k, lip] of lips.entries()) {
      to(lip.frame, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], m);
      const u = C.length - m[0];
      if (u < (lip.pair ? 0 : -0.1) || u >= lip.root || abs(m[2]) >= lip.reach || m[1] > (lip.top || lip.H) + 0.12) continue;
      ride[i] = R.length; R.push({ i, lip, u, v: m[1], w: m[2], ao: AO[i] }); break;
    }
  }
  // how open the skin is to the light once its lip has drawn back
  const setOpen = o => { for (const lip of lips) lip.open.fill(o); };
  setOpen(1);
  const place = new Float32Array(3), normal = [0, 0, 0];
  for (const r of R) { pose(r, place, normal); const f = (x, y, z) => Math.min(live(x, y, z), planes(x, y, z)); r.aoOpen = shade(f, place[0], place[1], place[2], normal[0], normal[1], normal[2]); }
  setOpen(0);

  // Where a vertex that rides a lip is now, and which way it faces. The new facing is the old one
  // pulled through the same shrinking, so it needs no second look at the field.
  function pose(r, out, facing) {
    const { lip, u, v, w, i } = r, f = lip.frame, e = 0.02;
    const d = lip.drawn(v, w), now = lip.after(u, d), k = u - now;        // u grows against the run
    for (let a = 0; a < 3; a++) out[a] = P[i * 3 + a] + f.A[a] * k;
    const at = q => lip.before(q[0], lip.drawn(q[1], q[2]));
    const du = (at([now + e, v, w]) - at([now - e, v, w])) / (2 * e), dv = (at([now, v + e, w]) - at([now, v - e, w])) / (2 * e), dw = (at([now, v, w + e]) - at([now, v, w - e])) / (2 * e);
    const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    const nu = -(nx * f.A[0] + ny * f.A[1] + nz * f.A[2]), nv = nx * f.V[0] + ny * f.V[1] + nz * f.V[2], nw = nx * f.B[0] + ny * f.B[1] + nz * f.B[2];
    const gu = nu * du, gv = nv + nu * dv, gw = nw + nu * dw, l = len3(gu, gv, gw) || 1;
    for (let a = 0; a < 3; a++) facing[a] = (-gu * f.A[a] + gv * f.V[a] + gw * f.B[a]) / l;
  }

  // ---- meshes: static slices, one piece for what moves, and the cut faces only an outside camera sees
  const colour = Object.fromEntries(Object.entries(PARTS).map(([k, p]) => [k, new THREE.Color(p.colour)]));
  const sets = new Map(), put = (key, a, b, c, cast) => { let s = sets.get(key); if (!s) sets.set(key, s = { cast: [], rest: [] }); (cast ? s.cast : s.rest).push(a, b, c); };
  const I = net.index, inner = room.kind === 'cellar' ? 0.9 : 0, high = Math.min(H - 0.5, L.top + 0.2);
  let triangles = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    if (hidden[a] && hidden[b] && hidden[c]) { put('cut', a, b, c, false); continue; }
    triangles++;
    // what lies along the ceiling, or lines the walls of a passage, throws no shadow: the key light comes
    // from beyond the roof, and a lining must not darken the room for one variant and not for another
    const x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2], cast = y < high && (!inner || (Math.min(x - B.x0, B.x1 - x) > inner && y > 0.2));
    put(ride[a] >= 0 || ride[b] >= 0 || ride[c] >= 0 ? 'lip' : `slice ${Math.floor((z - B.z0) / CFG.slice)}`, a, b, c, cast);
  }
  const leaks = lips.filter(l => !l.down && !l.pair).map(lip => {
    const N1 = 10, N2 = 6, floor = new THREE.BufferGeometry(), at = [], col = [], idx = [];
    const grid = (fn, base) => { for (let i = 0; i <= N1; i++) for (let j = 0; j <= N2; j++) { const [p, k] = fn(i / N1, j / N2); at.push(...p); col.push(k, k, k); if (i < N1 && j < N2) { const a = base + i * (N2 + 1) + j, b = a + N2 + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } } };
    const draw = (width, power) => {
      at.length = col.length = idx.length = 0;
      grid((s, t) => { const u = t * mix(width, width + LEAK.wide, s); return [from(lip.frame, C.length - u, 0.012, lip.front * (lip.half - 0.25 + s * (LEAK.reach + 0.25))), power * (1 - s) ** 1.6 * (1 - t ** 3)]; }, 0);
      grid((s, t) => [from(lip.frame, C.length - 0.012, t * (lip.top - 0.1), lip.front * (s * (2 * lip.half + LEAK.wall) - lip.half)), power * (1 - ramp(2 * lip.half, 2 * lip.half + LEAK.wall, s * (2 * lip.half + LEAK.wall))) * 0.7 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.7], (N1 + 1) * (N2 + 1));
      floor.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); floor.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); floor.setIndex(idx);
    };
    draw(lip.rest, LEAK.rest);
    const mesh = new THREE.Mesh(floor, leakLight); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.name = 'light through the slit'; group.add(mesh);
    return { lip, draw };
  });
  const meshes = [], cuts = [], moving = { map: null, mesh: null };
  for (const [key, s] of sets) {
    const order = [...s.cast, ...s.rest], map = new Map(), ids = [], index = new Uint32Array(order.length);
    order.forEach((v, k) => { let q = map.get(v); if (q === undefined) { map.set(v, q = ids.length); ids.push(v); } index[k] = q; });
    const pick = (src, size) => { const out = new Float32Array(ids.length * size); ids.forEach((v, k) => { for (let a = 0; a < size; a++) out[k * size + a] = src[v * size + a]; }); return out; };
    const geo = new THREE.BufferGeometry(), attr = (name, arr, size) => geo.setAttribute(name, new THREE.BufferAttribute(arr, size));
    attr('position', pick(P, 3), 3); attr('normal', pick(N, 3), 3); attr('aRest', pick(P, 3), 3); attr('aAO', pick(AO, 1), 1); attr('aEdge', pick(edge, 1), 1);
    attr('aDry', new Float32Array(ids.length), 1); attr('aScar', new Float32Array(ids.length), 1);
    const tint = new Float32Array(ids.length * 3);
    ids.forEach((v, k) => { const p = parts[owner[v]], c = colour[p.type], j = 0.86 + 0.28 * ((p.id * 0.618) % 1); tint.set([c.r * j, c.g * j, c.b * j], k * 3); });
    attr('color', tint, 3);
    geo.setIndex(new THREE.BufferAttribute(index, 1)); geo.computeBoundingSphere();
    if (geo.boundingSphere) geo.boundingSphere.radius += 0.6;
    const mesh = new THREE.Mesh(geo, skinned);
    mesh.receiveShadow = true; mesh.castShadow = s.cast.length > 0; mesh.name = `growth ${key}`;
    // the same mesh, but only its first triangles throw a shadow
    const casters = s.cast.length;
    mesh.onBeforeShadow = () => geo.setDrawRange(0, casters); mesh.onAfterShadow = () => geo.setDrawRange(0, Infinity);
    mesh.userData.ids = ids;
    group.add(mesh);
    (key === 'cut' ? cuts : meshes).push(mesh);
    if (key === 'lip') moving.mesh = mesh;
  }
  if (moving.mesh) R.forEach(r => { r.k = -1; }), moving.mesh.userData.ids.forEach((v, k) => { if (ride[v] >= 0) R[ride[v]].k = k; });
  const riders = R.filter(r => r.k >= 0);
  const scars = new Float32Array(R.length);                              // raised pale skin where the blade went

  // ---- how wide each slit is: the edge of the body at rest, sampled along the depth
  for (const lip of lips) {
    const count = lip.open.length, heights = lip.down ? [0.9, 1.3, 1.7] : [0.45, 0.8, 1.15, 1.5];
    lip.edge = new Float32Array(count);
    for (let j = 0; j < count; j++) {
      const w = (j / (count - 1) * 2 - 1) * lip.reach; let u = 9;
      for (const v of heights) for (let s = 0.02, was = 1; s < 1.6 && s < u; s += 0.02) { const p = from(lip.frame, C.length - s, v, w), d = rest(p[0], p[1], p[2]); if (d < 0) { u = s - 0.02 * -d / (was - d); break; } was = d; }
      lip.edge[j] = u;
    }
    lip.gapAt = w => { const s = clamp(lip.at(w), 0, count - 1), j = Math.min(count - 2, s | 0), u = mix(lip.edge[j], lip.edge[j + 1], s - j); return u > lip.root ? u : lip.after(u, lip.drawn(lip.down ? 1.3 : 1, w)); };
  }
  // where along its depth the slit really pinches: folds move its ends a little
  for (const lip of lips) {
    const tight = w => lip.gapAt(w) < (lip.down ? M.character.crouch : M.gap.squeeze * (lip.pair ? 0.5 : 1));
    lip.lo = lip.hi = 0;                                  // outward from the middle, so that a panel further along the wall is not taken for the slit
    while (lip.lo > -lip.reach && tight(lip.lo - 0.02)) lip.lo -= 0.02;
    while (lip.hi < lip.reach && tight(lip.hi + 0.02)) lip.hi += 0.02;
    lip.pinch = Math.round((lip.hi - lip.lo) * 100) / 100;
  }
  const within = (lip, w) => clamp(w, Math.max(lip.lo, -lip.half) + 0.15, Math.min(lip.hi, lip.half) - 0.15);
  const other = lip => lip.partner;
  // the whole width of the way at depth w, and where its middle lies, measured from lip toward its own body
  function way(lip, w) { const mine = lip.gapAt(w), o = other(lip); if (!o) return { width: mine, mid: mine / 2 }; const his = o.gapAt(-w); return { width: mine + his, mid: (mine - his) / 2 }; }
  const slitWidth = lip => { let least = Infinity; for (let w = -lip.half; w <= lip.half + 1e-6; w += CFG.grid) least = Math.min(least, way(lip, w).width); return least; };

  stain({ group, room, rest });

  // ------------------------------------------------------------ what happens to it
  const local = (lip, p) => { to(lip.frame, p.x, p.y, p.z, m); return { u: C.length - m[0], v: m[1], w: m[2] }; };
  // which lip a touched point belongs to, if any
  function lipAt(p) {
    let best = null;
    for (const lip of lips) { const q = local(lip, p); if (q.u < (lip.pair ? 0 : -0.15) || q.u > lip.root + 0.1 || abs(q.w) > lip.half + 0.35 || q.v > (lip.top ? C.heat : lip.H) || q.v < -0.1) continue; if (!best || q.u < best.q.u) best = { lip, q }; }
    return best;
  }
  const group2 = lip => [lip, other(lip)].filter(Boolean);
  const self = {
    rest, live, triangles, now: { pressed: null }, ms: Math.round(performance.now() - t0), samples: net.samples,
    // a burst that landed at p, thrown by someone standing at `by`. Opens the slit from the side it came from.
    // met: it landed on something. A slit the flame flies through on its way is heated first, even if the flame lands beyond it.
    burn(p, by, met = true) {
      let hit = null;
      for (let k = 0.04; !hit && k < 1; k += 0.04) {
        const t = lipAt({ x: mix(by.x, p.x, k), y: p.y, z: mix(by.z, p.z, k) });
        if (t && abs(t.q.w) < t.lip.half + 0.1 && t.q.u < way(t.lip, within(t.lip, t.q.w)).width + 0.1) hit = t;
      }
      hit = hit || lipAt(p);
      // near enough counts: a burst against the wall or the body right beside a slit reaches it too
      if (!hit && met) for (const l of lips) { if (l.down) continue; const q = local(l, p); if (abs(q.w) < l.half + C.beside && q.u > -0.3 && q.u < C.length) { hit = { lip: l, q }; break; } }
      if (!hit) { if (met) fx.steam(p, 5, 0.12); return null; }
      const { lip } = hit;
      if (lip.sealed) { fx.steam(p, 6, 0.12); fx.say('Scar all the way through. It will not open again.'); return { lip: lip.name, sealed: true }; }
      const me = local(lip, { ...by, y: p.y }), side = me.w >= 0 ? 1 : -1, inside = abs(me.w) < lip.half + 0.15;
      const start = inside ? me.w : side * lip.half, dir = inside ? Math.sign(hit.q.w - me.w) || -side : -side;
      for (const l of group2(lip)) {
        const s = l === lip ? 1 : -1;                                   // the lip opposite counts its depth the other way
        for (let j = 0; j < l.open.length; j++) {
          const w = s * (j / (l.open.length - 1) * 2 - 1) * l.reach, into = (clamp(w, -l.half, l.half) - start) * dir;       // what swells past the end does as the end does
          const heat = into < 0 ? (inside ? 1 - ramp(C.behind, C.behind + C.fade, -into) : 1) : 1 - ramp(L.fireBite, L.fireBite + C.fade, into);
          if (heat < 0.02) continue;
          l.aim[j] = l.left[j] > 0 ? Math.max(l.aim[j], heat) : heat; l.left[j] = C.hold + C.warn;
        }
        l.moved = true;
      }
      const puff = from(lip.frame, C.length - 0.15, lip.down ? hit.q.v : 1.1, clamp(start + dir * 0.25, -lip.half, lip.half));
      fx.steam({ x: puff[0], y: puff[1], z: puff[2] }, 16, 0.22); fx.sound('sizzle');
      fx.say(lip.down ? 'It dries and draws up. Low enough to crouch under: C.' : 'It dries and shrinks back. Go, before it soaks up again.');
      return { lip: lip.name, sealed: false };
    },
    // the blade: it closes at once into a pale ridge. Enough of them and the lip is all scar.
    cut(p, dir) {
      fx.drops(p); fx.sound('cut');
      const hit = lipAt(p), tilt = 0.5;
      scar(p, dir, tilt);
      if (!hit) { fx.say('The cut closes into a pale ridge. Nothing else happens.'); return { lip: null }; }
      const both = group2(hit.lip);
      if (hit.lip.sealed) return { lip: hit.lip.name, cuts: hit.lip.cuts, sealed: true };
      for (const l of both) { l.cuts++; l.sealed = l.cuts >= C.cuts; l.moved = true; if (l.sealed) l.left.fill(0); }
      const left = C.cuts - hit.lip.cuts;
      fx.say(left > 0 ? `The cut closes into a pale ridge. It will open less from now on. (${hit.lip.cuts} of ${C.cuts})` : 'That was one cut too many. It has scarred shut for good.');
      return { lip: hit.lip.name, cuts: hit.lip.cuts, sealed: hit.lip.sealed };
    },
    // the slit nearest to (x, z), for steering: how far along it, how far from its middle, how wide it is
    slit(x, z) {
      let best = null;
      for (const lip of lips) {
        if (lip.down) continue;
        const { u, w } = local(lip, { x, y: 0, z });
        if (abs(w) > lip.half + 1 || u > 1.3 || u < (lip.pair ? -1.3 : -0.1)) continue;
        const e = within(lip, w), here = way(lip, e), away = Math.max(0, abs(w) - lip.half) + abs(u - here.mid);
        if (!best || away < best.away) best = { lip, u, w, half: lip.half, ...here, away, along: [lip.frame.B[0], lip.frame.B[2]], across: [-lip.frame.A[0], -lip.frame.A[2]], widthAt: q => way(lip, within(lip, q)).width };
      }
      return best;
    },
    // move the lips on. me: the figure, so that a closing lip presses on her and does not swallow her
    step(dt, time, me) {
      let busy = false; self.now.pressed = null;
      for (const lip of lips) {
        lip.time = time;
        const p = local(lip, me), inSlit = !lip.down && abs(p.w) < lip.half + 0.35 && p.u < 0.9 && p.u > (lip.pair ? -0.9 : -0.1), T = lip.travel();
        const low = lip.down && abs(p.w) < lip.half + 0.3;
        let least = 9, any = false, held = false, was = lip.seal;
        for (let j = 0; j < lip.open.length; j++) {
          const w = (j / (lip.open.length - 1) * 2 - 1) * lip.reach;
          if (lip.left[j] > 0) { lip.left[j] = Math.max(0, lip.left[j] - dt); least = Math.min(least, lip.left[j]); any = true; }
          const goal = lip.left[j] > 0 ? lip.aim[j] : 0, o = lip.open[j];
          let v = goal > o ? Math.min(goal, o + Math.max((goal - o) * 9, 0.4) * dt) : Math.max(goal, o - (0.35 + 0.9 * (1 - o)) / C.soak * dt * 1.35);
          if (T > 0 && o > 0.02) {
            const near = 1 - ramp(0.25, 0.55, abs(w - p.w));
            const need = inSlit ? (C.give * (lip.pair ? 0.5 : 1) - lip.rest) / T : low ? (me.y + me.h + 0.03 - lip.rest) / T : 0;
            if (near > 0 && need > 0 && need <= 1) { const keep = Math.min(need * near, o + C.yield * dt); if (keep > v) { v = keep; if (near > 0.98 && need - o > -0.02) held = true; } }
          }
          if (v !== o) { lip.open[j] = v; lip.moved = true; }
        }
        if (held) self.now.pressed = { along: [lip.frame.B[0], lip.frame.B[2]], w: p.w, half: lip.half, ahead: [-1, 1].map(way => abs(p.w + 0.4 * way) > lip.half ? 1 : lip.opened(p.w + 0.4 * way)) };
        lip.shake = any && least < C.warn ? ramp(C.warn, C.warn * 0.5, least) : 0;
        if (lip.shake > 0) lip.moved = true;
        lip.seal = clamp(lip.seal + (lip.sealed ? dt / 0.8 : 0), 0, 1);
        if (lip.seal !== was) lip.moved = true;
        busy = busy || lip.moved;
      }
      return busy;
    },
    // bring the picture up to date with the lips
    present(outside) {
      for (const c of cuts) c.visible = outside;
      if (!lips.some(l => l.moved) || !moving.mesh) return;
      const { position, normal: nor, aAO, aDry, aScar } = moving.mesh.geometry.attributes;
      riders.forEach(r => {
        if (!r.lip.moved) return;
        pose(r, place, normal);
        const k = r.k, o = r.lip.opened(r.w), s = Math.max(scars[ride[r.i]], r.lip.seal * ramp(0.75, 0.2, r.u));
        const lift = 0.018 * scars[ride[r.i]];
        position.setXYZ(k, place[0] + normal[0] * lift, place[1] + normal[1] * lift, place[2] + normal[2] * lift); nor.setXYZ(k, normal[0], normal[1], normal[2]);
        aAO.setX(k, mix(r.ao, r.aoOpen, o)); aDry.setX(k, o * ramp(1.05, 0.55, r.u) * ramp(r.lip.half + 0.4, r.lip.half, abs(r.w)) * (r.lip.top ? ramp(r.lip.top + 0.1, r.lip.top - 0.3, r.v) : 1)); aScar.setX(k, s);
      });
      for (const a of [position, nor, aAO, aDry, aScar]) a.needsUpdate = true;
      for (const { lip, draw } of leaks) if (lip.moved) { const o = lip.opened(0), w = Math.max(0, slitWidth(lip)); draw(Math.max(w, 0.02), w < 0.02 ? 0 : mix(LEAK.rest, LEAK.open, o)); }
      for (const l of lips) l.moved = false;
    },
    gaps: () => { const seen = new Set(); return lips.filter(l => { if (!l.pair) return true; if (seen.has(l.pair)) return false; seen.add(l.pair); return true; }).map(l => ({ name: l.name, kind: l.down ? 'hanging' : l.pair ? 'both sides' : 'one side', width: Math.round((l.down ? Math.min(...[...l.edge].map((_, j) => { const w = (j / (l.edge.length - 1) * 2 - 1) * l.reach; return abs(w) <= l.half ? l.gapAt(w) : 9; })) : slitWidth(l)) * 1000) / 1000, open: Math.round(Math.max(...l.open) * 100) / 100, left: Math.round(Math.max(...l.left) * 10) / 10, cuts: l.cuts, sealed: l.sealed, depth: l.depth, pinch: l.pinch })); },
    // put another material on the same body
    dress(material) { for (const q of [...meshes, ...cuts]) if (q.material === skinned) q.material = material; skinned = material; },
    meshes, cuts, tint(on, material) { for (const q of [...meshes, ...cuts]) q.material = on ? material : skinned; },
    // the parts drawn a little apart, so that they can be counted
    apart(material) {
      const out = new THREE.Group(), mid = new THREE.Vector3((B.x0 + B.x1) / 2, H / 2, (B.z0 + B.z1) / 2), buckets = parts.map(() => []);
      for (let t = 0; t < I.length; t += 3) { if (hidden[I[t]] && hidden[I[t + 1]] && hidden[I[t + 2]] ) continue; buckets[owner[I[t]]].push(I[t], I[t + 1], I[t + 2]); }
      for (const p of parts) {
        const tri = buckets[p.id]; if (!tri.length) continue;
        const pos = new Float32Array(tri.length * 3), nor = new Float32Array(tri.length * 3), c = colour[p.type], j = 0.86 + 0.28 * ((p.id * 0.618) % 1);
        tri.forEach((v, k) => { for (let a = 0; a < 3; a++) { pos[k * 3 + a] = P[v * 3 + a]; nor[k * 3 + a] = N[v * 3 + a]; } });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(tri.length * 3).map((_, k) => [c.r, c.g, c.b][k % 3] * j), 3));
        const mesh = new THREE.Mesh(geo, material), at = new THREE.Vector3((p.box.x0 + p.box.x1) / 2, (p.box.y0 + p.box.y1) / 2, (p.box.z0 + p.box.z1) / 2).sub(mid);
        mesh.position.set(at.x * CFG.apart * 0.5, p.type === 'hood' ? 0.7 : p.type === 'skirt' ? 0 : 0.02, at.z * CFG.apart * 0.5); mesh.castShadow = mesh.receiveShadow = true; out.add(mesh);
      }
      return out;
    },
  };

  // a pale raised line across the skin at p
  function scar(p, dir, tilt) {
    const l = Math.hypot(dir.x, dir.z) || 1, sx = -dir.z / l * 0.8, sy = tilt, sz = dir.x / l * 0.8, len = Math.hypot(sx, sy, sz);
    for (const mesh of meshes) {
      const pos = mesh.geometry.attributes.position, a = mesh.geometry.attributes.aScar, ids = mesh.userData.ids; let hit = false;
      if (mesh.geometry.boundingSphere && mesh.geometry.boundingSphere.center.distanceTo(p) > mesh.geometry.boundingSphere.radius) continue;
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k) - p.x, y = pos.getY(k) - p.y, z = pos.getZ(k) - p.z;
        if (x * x + y * y + z * z > 0.16) continue;
        const s = clamp((x * sx + y * sy + z * sz) / len, -0.27, 0.27), q = Math.hypot(x - sx / len * s, y - sy / len * s, z - sz / len * s), v = ramp(0.085, 0.02, q);
        if (v <= 0) continue;
        hit = true; a.setX(k, Math.max(a.getX(k), v));
        const r = ride[ids[k]]; if (r >= 0) { scars[r] = Math.max(scars[r], v); R[r].lip.moved = true; }
      }
      if (hit) a.needsUpdate = true;
    }
  }
  return self;
}

// ---------------------------------------------------------------- the damp dark around it
// A soft stain on every flat surface of the room, darkest where the body touches it.
function stain({ group, room, rest }) {
  const B = room.bounds, H = room.height, S = CFG.stain, lift = 0.008;
  const flats = [
    { o: [B.x0, lift, B.z1], u: [1, 0, 0], v: [0, 0, -1], a: B.x1 - B.x0, b: B.z1 - B.z0 }, { o: [B.x0, H - lift, B.z0], u: [1, 0, 0], v: [0, 0, 1], a: B.x1 - B.x0, b: B.z1 - B.z0, side: 'ceiling' },
    { o: [B.x0, 0, B.z0 + lift], u: [1, 0, 0], v: [0, 1, 0], a: B.x1 - B.x0, b: H, side: 'north' }, { o: [B.x1, 0, B.z1 - lift], u: [-1, 0, 0], v: [0, 1, 0], a: B.x1 - B.x0, b: H, side: 'south' },
    { o: [B.x0 + lift, 0, B.z1], u: [0, 0, -1], v: [0, 1, 0], a: B.z1 - B.z0, b: H, side: 'west' }, { o: [B.x1 - lift, 0, B.z0], u: [0, 0, 1], v: [0, 1, 0], a: B.z1 - B.z0, b: H, side: 'east' },
  ];
  for (const f of flats) {
    const w = Math.ceil(f.a / S.cell), h = Math.ceil(f.b / S.cell), data = new Uint8Array(w * h * 4); let some = false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const s = (i + 0.5) / w * f.a, t = (j + 0.5) / h * f.b, d = rest(f.o[0] + f.u[0] * s + f.v[0] * t, f.o[1] + f.u[1] * s + f.v[1] * t, f.o[2] + f.u[2] * s + f.v[2] * t);
      const k = d >= S.reach ? 0 : Math.pow(1 - Math.max(d, 0) / S.reach, 2.4) * S.dark;
      if (k > 0) some = true;
      data.set([20, 9, 6, k * 255], (j * w + i) * 4);
    }
    if (!some) continue;
    const map = new THREE.DataTexture(data, w, h); map.magFilter = map.minFilter = THREE.LinearFilter; map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
    const geo = new THREE.BufferGeometry(), c = (s, t) => [0, 1, 2].map(k => f.o[k] + f.u[k] * f.a * s + f.v[k] * f.b * t);
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...c(0, 0), ...c(1, 0), ...c(1, 1), ...c(0, 1)], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
    mesh.userData.stain = f.side || 'floor'; mesh.userData.map = map; mesh.renderOrder = -1;
    group.add(mesh);
  }
}
