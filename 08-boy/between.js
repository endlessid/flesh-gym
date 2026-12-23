// The Flesh, 08: what stands between them. Three pieces of building she can see through and not get through.
//
// All stone, so neither her blade nor her fire helps. The gaps to look through are too small for the boy as well, and
// the lower ones are smaller still. Only when he is to come out toward her is there an opening he fits (PLACE.near).
// When he is not, it is not there at all: a loose cheese or a nailed hatch would only ask for her blade.
import { METRICS as M } from './metrics.js';
import { PLACE } from './place.js';
import { grown, corner, plug, creeper, strokes, wheel, stone, slate, pierced, section, box, beam, noise, clamp, lerp, smooth, THREE } from './build.js';
import { archStones } from '../07b-boy/cellar.js';

const { z0, z1 } = PLACE.between, zm = (z0 + z1) / 2, N = PLACE.near, O = M.opening, S = M.look.high;
const arched = (x0, x1, spring, rise) => { const o = [[x0, 0], [x1, 0], [x1, spring]]; for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI; o.push([(x0 + x1) / 2 + (x1 - x0) / 2 * Math.cos(a), spring + rise * Math.sin(a)]); } o.push([x0, spring]); return o; };
const parts = () => { const group = new THREE.Group(), near = new THREE.Group(), far = new THREE.Group(); group.add(near, far); return { group, near, far, add: (...l) => { group.add(...l); return l[0]; } }; };
const swell = { side: [0.020, 0.075], floor: [O.high - O.first, O.high - O.last] };     // the same amount in every design

// ================================================================ stone shelves
const T = 0.055, S3 = 1.70 - S, S2 = S3 - T - S, S1 = S2 - T - S;           // the floors of the three gaps she looks through, top one first
const shelves = {
  id: 'shelves', name: 'Stone shelves',
  what: 'Slabs of slate on stone piers, built into the arch. Cheeses dried here, with the air passing through between two rooms. She sees him between the shelves. Lower down the growth has already filled whole bins: the wall shows what is coming.',
  gaps: [[[-0.18, S2, z1 + 0.04], [-0.18, S2 + S, z1 + 0.04]]],
  build(skins) {
    const b = parts(), X = 1.20, low = N.y1 + 0.055;
    b.add(pierced(z0, z1, section(), [arched(-X, X, 1.73, 0.12)]));
    [[0, 0.06, 1], [0.32, N.y0, 1], [N.y1, low, 1], [S1 - T, S1, 0], [S2 - T, S2, 0], [S3 - T, S3, 0], [1.70, 1.86, 1]].forEach(([a, c, deep], i) => b.add(stone(-X - 0.02, X + 0.02, a, c, z0 + (deep ? 0.02 : 0.10), z1 + 0.010 * Math.sin(i * 2.3) + (deep ? 0.012 : -0.01), 0, slate())));
    const up = (y0, y1, ...xs) => { for (const [x, w] of xs) b.add(stone(x - w / 2, x + w / 2, y0 - 0.01, y1 + 0.01, z0 + 0.10, z1 - 0.03, 0, slate())); };
    up(0.06, 0.32, [-0.85, 0.11], [-0.36, 0.10], [0.20, 0.12], [0.72, 0.10]); up(N.y0, N.y1, [-0.83, 0.10], [-0.37, 0.10], [0.09, 0.10], [N.x0 - 0.05, 0.10], [N.x1 + 0.05, 0.10]);
    up(low, S1 - T, [-0.62, 0.11], [0.96, 0.10]); up(S1, S1 + S, [-0.92, 0.09], [0.94, 0.09]); up(S2, S2 + S, [1.02, 0.09]); up(S3, 1.70, [-1.02, 0.09], [0.90, 0.09]);
    // how far it has come: full below and to the left, thinner upward
    for (const [x0, x1, y0, y1, sd] of [[-1.2, -0.90, 0.06, 0.32, 1], [-0.80, -0.41, 0.06, 0.32, 2], [-1.2, -0.88, N.y0, N.y1, 3], [-1.2, -0.67, low, S1 - T, 4]]) b.add(plug({ x0, x1, y0, y1 }, z1 - 0.06, skins.body, sd));
    b.add(corner({ x0: -0.31, x1: 0.14, y0: 0.06, y1: 0.32 }, z0, z1 - 0.05, { side: [0.17, 0.17], floor: [0.15, 0.15], steps: 0, seed: 5 }, skins.body), corner({ x0: -0.78, x1: -0.42, y0: N.y0, y1: N.y1 }, z0, z1 - 0.05, { side: [0.14, 0.14], floor: [0.19, 0.19], steps: 0, seed: 8 }, skins.body), corner({ x0: -0.32, x1: 0.04, y0: N.y0, y1: N.y1 }, z0, z1 - 0.05, { side: [0.10, 0.10], floor: [0.16, 0.16], steps: 0, seed: 2 }, skins.body));
    b.add(creeper({ x0: -1.22, y0: S1, y1: S1 + S }, z0 + 0.08, z1 - 0.05, [-0.93, -0.93], skins.body, 4), creeper({ x0: -1.22, y0: S3, y1: 1.70 }, z0 + 0.08, z1 - 0.05, [-1.09, -1.09], skins.body, 6));
    for (const [x, y, r, h, k] of [[-0.22, low, 0.13, 0.09, 0], [0.08, low, 0.12, 0.09, 1], [1.06, low, 0.09, 0.09, 3], [0.46, 0.06, 0.16, 0.12, 1], [0.46, 0.18, 0.15, 0.11, 0], [0.98, 0.06, 0.16, 0.12, 2], [0.27, N.y0, 0.12, 0.10, 2], [0.27, N.y0 + 0.10, 0.115, 0.09, 0], [1.04, N.y0, 0.09, 0.09, 3], [1.08, S1, 0.09, 0.09, 1], [1.05, S3, 0.10, 0.09, 0], [0.74, S2, 0.095, 0.085, 2], [-0.12, S3, 0.09, 0.08, 1], [-0.33, S3, 0.10, 0.09, 3], [0.40, S1, 0.12, 0.09, 0]]) b.add(wheel(x, y, zm + 0.02, r, h, k));
    // the front that somebody has been marking, day by day
    const meter = b.add(creeper({ x0: -1.22, y0: S2, y1: S2 + S }, z0 + 0.08, z1 - 0.03, [-0.66, -0.56], skins.edge, 9)), marks = b.add(strokes([-0.96, -0.94, -0.915, -0.89, -0.86, -0.825, -0.78, -0.73, -0.66], S2 - T / 2, 0.046, z1 + 0.006));
    b.near.add(corner(N, z0 - 0.02, z1 - 0.045, { ...swell, seed: 6 }, skins.edge), wheel(0.98, 0, 3.42, 0.16, 0.12, 1));
    b.far.add(stone(0.62, 0.74, N.y0 - 0.01, N.y1 + 0.01, z0 + 0.10, z1 - 0.03, 0, slate()));
    return { ...b, meter, marks, moves: 'growth' };
  },
};

// ================================================================ a wall with vents
// Two of them share one long slab, and between them show all three things: his face and the light behind him in the upper
// one, his hands and the place he strikes in the lower one.
const SLAB = { y0: 1.425, y1: 1.468 };
const vents = {
  id: 'vents', name: 'A wall with vents',
  what: 'A store for the best cheeses, walled off, with a few long, low vents to let the air through. In one she sees his face and the light behind him, in the other his hands and what he strikes. The rest is solid wall.',
  gaps: [[[0.60, SLAB.y1, z1 + 0.05], [0.60, SLAB.y1 + S, z1 + 0.05]]],
  build(skins) {
    const b = parts(), slots = [{ x0: -0.02, x1: 1.10, y0: SLAB.y1, y1: SLAB.y1 + S, sill: 0 }, { x0: -0.92, x1: 0.32, y0: SLAB.y0 - S, y1: SLAB.y0, top: 0 }, { x0: 0.44, x1: 1.14, y0: 0.90, y1: 0.90 + 0.16 }, { x0: -1.30, x1: -0.76, y0: 1.66, y1: 1.66 + 0.15 }];
    const rough = ({ x0, x1, y0, y1, sill = 1, top = 1 }) => { const o = [], n = 5; for (let i = 0; i <= n; i++) o.push([lerp(x0, x1, i / n), y0 + (i % n ? sill * 0.012 * Math.sin(i * 2.7 + x0 * 9) : 0)]); for (let i = n; i >= 0; i--) o.push([lerp(x0, x1, i / n), y1 - (i % n ? top * 0.010 * Math.sin(i * 1.9 + y0 * 7) : 0)]); return o; };
    // the same wall twice: with a hatch he fits through, and without one
    const cut = slots.map(rough); b.near.add(pierced(z0, z1, section(), [...cut, box(N.x0, N.x1, N.y0, N.y1)])); b.far.add(pierced(z0, z1, section(), cut));
    b.add(stone(-1.06, 1.24, SLAB.y0, SLAB.y1, z0 - 0.01, z1 + 0.022, 0, slate()));
    for (const i of [0, 2, 3]) { const h = slots[i]; b.add(stone(h.x0 - 0.10, h.x1 + 0.10, h.y1 + 0.004, h.y1 + 0.085, z1 - 0.14, z1 + 0.018 + 0.006 * i, 0.004 * Math.sin(i * 3), slate())); }
    b.add(creeper({ x0: slots[3].x0 - 0.01, y0: slots[3].y0, y1: slots[3].y1 }, z0, z1 - 0.06, [-0.96, -0.96], skins.body, 3));
    // where it has come through at the foot of the wall
    b.add(grown(70, 50, (u, v, L, o) => { const x = lerp(-1.66, -0.10, u), y = lerp(-0.02, 1.02, v), n = noise(x * 2.1, y * 2.1, 3), e = 0.62 - 0.55 * (x + 1.66) - 0.62 * y + 0.16 * n + 0.05 * noise(x * 7, y * 7, 2); o.p[0] = x; o.p[1] = y; o.p[2] = z1 + (e < 0 ? -0.33 : 0.04 * smooth(0, 0.05, e) + 0.10 * smooth(0, 0.6, e) * (1 + 0.6 * n) + 0.10 * smooth(0.3, 0, y) * smooth(0, 0.3, e)); o.edge = clamp(0.12 + e * 1.8); }, skins.body));
    const h = slots[1], meter = b.add(creeper({ x0: h.x0 - 0.01, y0: h.y0 - 0.01, y1: h.y1 + 0.01 }, z0, z1 - 0.03, [-0.68, -0.58], skins.edge, 9)), marks = b.add(strokes([-0.97, -0.95, -0.925, -0.895, -0.86, -0.82, -0.76, -0.68], (SLAB.y0 + SLAB.y1) / 2, 0.040, z1 + 0.030));
    // the hatch the wheels went in and out by, with its shutter hanging open
    for (const [x0, x1, y0, y1] of [[N.x0 - 0.13, N.x1 + 0.13, N.y0 - 0.12, N.y0 - 0.002], [N.x0 - 0.14, N.x1 + 0.14, N.y1 + 0.002, N.y1 + 0.095], [N.x0 - 0.10, N.x0 - 0.002, N.y0, N.y1], [N.x1 + 0.002, N.x1 + 0.10, N.y0, N.y1]]) b.near.add(stone(x0, x1, y0, y1, z1 - 0.10, z1 + 0.045, 0, slate()));
    { const l = new THREE.Group(); for (let i = 0; i < 3; i++) l.add(beam(0.115, 0.026, O.high + 0.02, 0.003, 700 + i).span([0.06 + i * 0.118, -O.high / 2, 0], [0.06 + i * 0.118, O.high / 2, 0])); for (const q of [-0.09, 0.09]) l.add(beam(0.05, 0.022, 0.36, 0.003, 710 + q * 9).span([0, q, 0.022], [0.36, q, 0.022])); l.position.set(N.x1 + 0.03, (N.y0 + N.y1) / 2, z1 + 0.07); l.rotation.y = 0.42; b.near.add(l); }
    b.near.add(corner(N, z0 - 0.02, z1 - 0.045, { ...swell, seed: 6 }, skins.edge));
    return { ...b, meter, marks, moves: 'growth' };
  },
};

// ================================================================ a fallen stair
// Each level is two broken steps lying end to end. line(x): where their lower face runs.
// They lie higher on the left, where the growth is under them. The middle one stays clear of his hands and of the place he strikes.
const step = (y, slope) => x => y + slope * (x - 0.24), LOW = step(1.112, -0.034), MID = step(1.405, -0.052), TOP = step(1.688, -0.066), D1 = 0.095, D2 = 0.085, D3 = 0.12;
const stair = {
  id: 'stair', name: 'A fallen stair',
  what: 'The stair from the granary came down here, until the growth pushed it over: that is why nobody can simply walk down. She sees him between the fallen steps. What closes is not flesh: a loose stone sinks as the growth above it swells.',
  gaps: [[[-0.18, LOW(-0.18) + D1, z1 + 0.08], [-0.18, MID(-0.18), z1 + 0.08]]],
  build(skins) {
    const b = parts(), A = { x0: -1.18, x1: 1.24, spring: 1.36, rise: 0.78 };
    b.add(pierced(z0, z1, section(), [arched(A.x0, A.x1, A.spring, A.rise)])); archStones(A, z0 - 0.02, z1 + 0.03, 13, 0.20).forEach((o, i) => { if (i < 5 || i > 8) b.add(o); });
    // the steps
    for (const [line, d, cut, w, seed] of [[LOW, D1, 0.10, 0.34, 1], [MID, D2, -0.34, 0.28, 2], [TOP, D3, 0.44, 0.30, 3]]) for (const [x0, x1, k] of [[-1.32, cut - 0.012, 0], [cut + 0.012, 1.38, 1]]) { const xm = (x0 + x1) / 2, o = b.add(stone(x0, x1, -d / 2, d / 2, z1 - w + 0.03 * k, z1 + 0.05 * Math.sin(seed * 2.1 + k * 1.7) + 0.02, 0, slate())); o.position.y = line(xm) + d / 2 + (k ? 0.004 : -0.004); o.rotation.z = Math.atan(line(1) - line(0)) + 0.014 * Math.sin(seed * 5 + k * 3); o.rotation.y = 0.05 * Math.sin(seed * 3 + k * 2); o.rotation.x = 0.06 * Math.sin(seed * 4 + k * 5); }
    // two that came down on her side
    { const a = stone(-0.55, 0.55, -0.045, 0.045, -0.16, 0.16, 0, slate()), c = stone(-0.48, 0.48, -0.045, 0.045, -0.16, 0.16, 0, slate()); a.position.set(-0.42, 0.05, 3.42); a.rotation.set(0, 0.16, 0.01); c.position.set(-0.62, 0.27, 3.22); c.rotation.set(0.95, -0.10, 0.10); b.add(a, c); }
    // what holds them apart, at the ends and once in between
    for (const [x, w, under, d, over, dz] of [[-1.06, 0.22, LOW, D1, MID, 0.05], [1.12, 0.18, LOW, D1, MID, 0.07], [-1.08, 0.18, MID, D2, TOP, 0.06], [1.10, 0.22, MID, D2, TOP, 0.04], [-0.44, 0.13, LOW, D1, MID, 0.09]]) b.add(stone(x - w / 2, x + w / 2, under(x) + d - 0.01, over(x) + 0.01, z0 + dz + 0.05, z1 - dz + 0.03, 0.03));
    // the heap they lie on, with no upright gap in it: that shape means "burn it and pass". The opening is left between these
    for (const [x0, x1, y0, y1, dz, t] of [[-0.155, 0.105, 0.455, 0.74, 0.0, 0.03], [-0.095, 0.075, 0.75, 1.085, 0.05, -0.04], [-1.18, -0.50, 0, 0.45, 0.10, 0], [-0.48, 0.09, 0, 0.45, 0.04, 0], [-1.15, -0.62, 0.455, 1.10, 0.02, 0.02], [-0.60, -0.16, 0.455, 0.80, 0.07, -0.03], [-0.60, -0.10, 0.80, 1.09, 0.02, -0.03], [0.11, 0.66, 0, N.y0, 0.05, 0], [0.67, 1.24, 0, N.y0 - 0.005, 0.09, 0], [0.12, N.x0 - 0.02, N.y0 + 0.005, 0.74, 0.06, 0], [0.09, N.x0 - 0.015, 0.745, 1.075, 0.0, -0.03], [N.x1 + 0.02, 1.24, N.y0 + 0.005, 0.76, 0.03, 0], [N.x1 + 0.02, 1.22, 0.765, 1.06, 0.07, -0.03]]) b.add(stone(x0, x1, y0, y1, z0 + dz * 0.6, z1 + dz, t));
    b.add(plug({ x0: -1.17, x1: 1.23, y0: TOP(0) + 0.05, y1: 2.12 }, z0 + 0.27, skins.body, 3), plug({ x0: -0.16, x1: 0.12, y0: 0.44, y1: 1.02 }, z0 + 0.12, skins.body, 8));
    for (const [x0, x1, y, t] of [[-0.78, -0.22, 1.76, 0.10], [0.12, 0.74, 1.83, 0.07], [-0.30, 0.22, 1.98, -0.06]]) b.add(stone(x0, x1, y, y + 0.16, z0 + 0.10, z1 - 0.02, t));
    const meter = b.add(creeper({ x0: -1.16, y0: LOW(-0.8) + D1 - 0.03, y1: MID(-0.8) + 0.02 }, z0 + 0.06, z1 + 0.02, [-0.66, -0.56], skins.edge, 9)), marks = b.add(strokes([-0.95, -0.93, -0.905, -0.875, -0.84, -0.795, -0.735, -0.66], LOW(0) + D1 / 2, 0.055, z1 + 0.075, -0.034));
    // the loose stone, and the growth that follows it down
    const drop = O.first - O.last, loose = stone(N.x0 - 0.005, N.x1 + 0.005, 0, 0.25, z0 + 0.03, z1 + 0.055); b.near.add(loose); const home = N.y0 + O.first + 0.125;
    b.near.add(grown(40, 16, (u, v, L, o) => { const x = lerp(N.x0 - 0.03, N.x1 + 0.03, u), a = N.y0 + O.first + 0.23 - drop * L, c = LOW(x) + 0.01, n = noise(x * 8, v * 3, 5); o.p[0] = x; o.p[1] = lerp(a, c, v); o.p[2] = z1 + 0.01 + 0.03 * Math.sin(Math.PI * v) * (0.6 + L) + 0.012 * n; o.edge = 0.8; o.ao = 0.7; }, skins.edge));
    b.far.add(stone(N.x0 - 0.005, N.x1 + 0.005, N.y0 + 0.005, 0.80, z0 + 0.03, z1 + 0.03, 0.01), stone(N.x0 - 0.005, N.x1 + 0.005, 0.805, 1.075, z0 + 0.05, z1 + 0.05, -0.03));
    return { ...b, meter, marks, moves: 'stone', set(L, jolt) { loose.position.y = home - drop * L; loose.rotation.z = 0.02 + 0.03 * L; loose.position.x = (N.x0 + N.x1) / 2 + 0.004 * jolt; } };
  },
};

export const BETWEEN = [shelves, vents, stair];
