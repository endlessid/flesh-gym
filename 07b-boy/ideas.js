// The Flesh, 07B: three ways to shut the boy in, each built from what a cheese cellar already has.
//
// Stone and timber give the shape of the opening, and the growth supplies the force that closes it:
//   the propped arch   it presses a lintel down       the doorway gets lower
//   the sunken bay     it rises from below            the arch fills up
//   the cheese press   it hauls a beam down           a lid closes on a stone tank
// So the edge of every opening is something hard and straight, and the growth itself never has an opening.
//
// build(ctx) makes the parts and returns { set(state) }. state: level 0 .. 5 (blows answered), give 0 .. 1 (the moment
// after a blow, when it seems to work), hit 1 .. 0 (the shock), broken (blows landed), up and down (the swing), time.
import { METRICS as M } from '../07-shared/metrics.js';
import { noise } from '../06a-looks/body.js';
import { sheet, beam, clamp, lerp, smooth, THREE } from './shapes.js';
import { ROOM, vaultAt, block, shell, floorAt, slab, crossWall, archStones, rack } from './cellar.js';

const W = ROOM.w / 2, bell = (x, w) => Math.exp(-(x / w) * (x / w)), at = (list, k) => { const i = Math.min(list.length - 2, Math.max(0, Math.floor(k))); return lerp(list[i], list[i + 1], clamp(k - i)); };
const m = v => `${v.toFixed(2)} m`, CRAWL = M.gap.childCrawl;
const mesh = (ctx, geometry, material) => { const o = new THREE.Mesh(geometry, material); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; ctx.group.add(o); return o; };
const add = (ctx, ...list) => { ctx.group.add(...list); return list[0]; };
// he has to fit under what is left: how far the hips come down for this much headroom
const under = room => clamp((room - 0.32) / 1.06, 0.20, 1);
// a timber prop cut to one length: when the space gets shorter it breaks in the middle and folds outward
function prop(ctx, w, length, seed) { const a = add(ctx, beam(w, w, length / 2, 0.006, seed)), b = add(ctx, beam(w, w, length / 2, 0.006, seed + 9)); return (x, z, y0, y1, side, fwd = 0.6) => { const h = length / 2, half = Math.min(h, (y1 - y0) / 2), out = Math.sqrt(Math.max(0, h * h - half * half)), k = [x + side * out * Math.sqrt(1 - fwd * fwd), (y0 + y1) / 2, z + out * fwd]; a.span([x, y0 - 0.02, z], k); b.span(k, [x, y1, z]); }; }

// The growth behind it all: a broad skin over the end wall, round one corner and along the left wall, with a ragged hem.
// It leaves bare stone on the right, so it never makes a ring, and it has no folds that run together.
function behind(ctx, low, along) {
  const L1 = W * 2, c = 0.5, arc = 0.785, LEN = L1 - c + arc + along - c, path = d => { if (d < L1 - c) return [W - d, 0, 0, 1]; const a = clamp((d - L1 + c) / arc) * Math.PI / 2, b = Math.max(0, d - L1 + c - arc); return [-W + c - c * Math.sin(a), c - c * Math.cos(a) + b, Math.sin(a), Math.cos(a)]; };
  const q = sheet(170, 90, (u, v, s, o) => {
    const d = u * LEN, [x, z, nx, nz] = path(d), side = smooth(0.5, 0.9, nx), top = lerp(vaultAt(clamp(x, -W, W)), ROOM.spring + 0.12, side), y = lerp(low - 0.02, top + 0.03, v), h = y - low;
    const e = Math.min(d - 0.30 - 0.55 * smooth(0.5, 2.6, h) + 0.34 * noise(h * 1.4, 2, 7), LEN - 0.15 - d + 0.35 * noise(h * 1.3, 5, 2) - 0.5 * smooth(0.9, 2.0, h)), n = noise(x * 1.1 + 5, h * 1.1, z * 1.1);
    const k = e < 0 ? -0.04 : 0.05 * smooth(0, 0.1, e) + smooth(0, 0.9, e) * (0.15 + 0.16 * n + 0.04 * noise(x * 4, h * 4, z * 4) + 0.16 * smooth(0.7, 0, h)); o.p[0] = x + nx * k; o.p[1] = y - 0.10 * k; o.p[2] = z + nz * k; o.edge = clamp(0.35 + e / 0.9); o.ao = 0.65 + 0.35 * smooth(-0.25, 0.25, n);
  }, { flip: true }); q.update({}); mesh(ctx, q.geometry, ctx.skin);
}

// ================================================================ the propped arch
export const ARCH = { z0: 2.36, z1: 2.78, main: { x0: -0.02, x1: 1.40, spring: 1.42, rise: 0.56 }, side: { x0: -1.28, x1: -0.50, spring: 1.36, rise: 0.30 }, low: [1.62, 1.38, 1.13, 0.89, 0.65, 0.41], beam: 0.20, props: [1.575, 1.64], crack: 0.86 };
const arch = {
  id: 'arch', name: 'The propped arch',
  holds: 'An old cross wall with a cracked arch, shored up with a lintel on two props. The growth is in the wall and sits on the lintel. Every blow brings the lintel down a step, and the doorway gets lower.',
  strikes: 'The cracked pillar beside the doorway. The growth has crept into the crack and grips the stones there; it is thin, dry and crumbling. It looks like the one place where it could be made to let go.',
  works: 'A lump of it breaks out of the crack, and the stones grind.',
  truth: 'It was the only mortar the pillar had left. The stones slip, the props buckle, and the growth pushes the lintel down into the space.',
  gauge: 'By the height of the doorway, and by the props: they were cut to one length.',
  she: 'At first she still could, stooping. After the second blow it is too low for her, and anyone who goes in is under it when it drops.',
  view: { at: [0.12, 0.74, 2.40], turn: 0.46, lift: -0.03, far: 1.95, wide: 1.35 }, lamp: [1.12, 0.34, 1.55], boy: { yaw: -1.20, step: [-0.08, 0, 0.03] },
  exit(L) { const y = at(ARCH.low, L); return y > 1.1 ? `He can still walk out, stooping: the doorway is ${m(y)} high.` : y >= CRAWL ? `He can still crawl out: the doorway is ${m(y)} high.` : `He cannot get out any more: the doorway is ${m(y)} high.`; },
  open: L => at(ARCH.low, L) >= CRAWL,
  sizes: L => [[[-W, 0.03, 3.3], [W, 0.03, 3.3], `passage ${m(ROOM.w)}`], [[ARCH.main.x0, 0.12, 3.0], [ARCH.main.x1, 0.12, 3.0], `doorway ${m(ARCH.main.x1 - ARCH.main.x0)} wide`], [[0.98, 0, 3.05], [0.98, at(ARCH.low, L), 3.05], `${m(at(ARCH.low, L))} high now`], [[1.55, 0, 2.95], [1.55, ARCH.main.spring + ARCH.main.rise, 2.95], `arch ${m(ARCH.main.spring + ARCH.main.rise)}`], [[-0.50, 0.5, 2.95], [-0.02, 0.5, 2.95], 'pillar 0.48 m'], [[-1.6, 1.0, ARCH.z0], [-1.6, 1.0, ARCH.z1], `wall ${m(ARCH.z1 - ARCH.z0)}`]],
  build(ctx) {
    const { z0, z1, main, side, crack } = ARCH, zm = (z0 + z1) / 2;
    add(ctx, shell(), floorAt(0, 0, ROOM.l), rack(W - 0.22, 4.15, 6.2)); behind(ctx, 0, ARCH.z0);
    // the wall itself; the pillar between the two openings is built stone by stone
    const wall = crossWall(z0, z1, [{ ...side, x1: main.x0 - 0.0005, x0: side.x0, spring: 1.36, rise: 0 }, main].map((o, i) => i ? o : { x0: side.x0, x1: main.x0 - 0.001, spring: 1.36, rise: 0.001 }), 0); add(ctx, wall);
    const ring = archStones(main, z0 - 0.03, z1 + 0.04, 9, 0.22), ring2 = archStones(side, z0 - 0.02, z1 + 0.03, 6, 0.18); add(ctx, ...ring, ...ring2);
    const pw = main.x0 - side.x1, px = (main.x0 + side.x1) / 2, rows = [[0.20, 0.40], [0.60, 0.38], [1.04, 0.34], [1.33, 0.24]].map(([y, h], i) => { const o = add(ctx, block(pw + 0.02 * (i % 2), h, z1 - z0 + 0.03, 31 + i)); o.position.set(px, y + (i > 1 ? 0.02 : 0), zm); o.userData.home = o.position.clone(); return o; });
    // the side opening was filled long ago: fallen stone with the growth for mortar
    { let k = 0; const r = [0.33, 0.30, 0.28, 0.30, 0.26]; let y = 0; for (const h of r) { const cut = 0.30 + 0.16 * Math.sin(k * 2.3); for (const [a, b] of [[side.x0, lerp(side.x0, side.x1, cut)], [lerp(side.x0, side.x1, cut), side.x1]]) { const o = add(ctx, block(b - a - 0.05, h - 0.05, 0.34, 51 + k)); o.position.set((a + b) / 2, y + h / 2, zm - 0.03 + 0.05 * Math.sin(k * 1.7)); o.rotation.set(0, 0.06 * Math.sin(k * 3), 0.05 * Math.sin(k * 1.3)); k++; } y += h; } }
    const fill = sheet(70, 90, (u, v, s, o) => { const x = lerp(side.x0 - 0.02, side.x1 + 0.02, u), y = lerp(-0.02, 1.68, v), n = noise(x * 3, y * 3, 4); o.p[0] = x; o.p[1] = y; o.p[2] = zm + 0.055 + 0.03 * n + 0.012 * noise(x * 9, y * 9, 1) + 0.02 * smooth(0, 5, s.level); o.ao = 0.55; o.edge = 0.8; }); mesh(ctx, fill.geometry, ctx.skin);
    // what sits on the lintel
    const jawY = (x, s) => at(ARCH.low, s.level) + 0.035 * s.give - 0.02 * s.hit + (x - 0.69) * (0.030 + 0.014 * s.level * Math.sin(s.level * 1.9));
    const load = sheet(110, 96, (u, v, s, o) => {
      const x = lerp(main.x0 - 0.16, main.x1 + 0.16, u), lo = jawY(x, s) + ARCH.beam - 0.02, hi = 2.32, y = lerp(lo, hi, v), n = noise(x * 1.7 + 3, y * 1.7, 2), rest = bell(v, 0.16), edge = smooth(main.x0 - 0.05, main.x0 + 0.12, x) * smooth(main.x1 + 0.05, main.x1 - 0.12, x);
      const crown = main.spring + main.rise * Math.sqrt(Math.max(0, 1 - ((x - 0.69) / 0.71) ** 2)), inside = smooth(crown + 0.02, crown - 0.22, y);
      o.p[0] = x; o.p[1] = y - 0.03 * n * v; o.p[2] = zm - 0.02 + edge * inside * (0.13 + 0.11 * n + 0.10 * rest + 0.03 * noise(x * 5, y * 5, 7)); o.ao = 0.45 + 0.55 * edge * inside; o.edge = 1;
    }); mesh(ctx, load.geometry, ctx.skin);
    const back = sheet(60, 70, (u, v, s, o) => { const x = lerp(main.x0 - 0.1, main.x1 + 0.1, u), lo = jawY(x, s) + 0.02; o.p[0] = x; o.p[1] = lerp(lo, 2.3, v); o.p[2] = z0 - 0.02 - 0.10 * noise(x * 2, v * 3, 3) - 0.10 * bell(v, 0.2); o.ao = 0.5; }, { flip: true }); mesh(ctx, back.geometry, ctx.skin);
    const sole = sheet(50, 14, (u, v, s, o) => { const x = lerp(main.x0 - 0.1, main.x1 + 0.1, u); o.p[0] = x; o.p[1] = jawY(x, s) + 0.02; o.p[2] = lerp(z0 - 0.05, z1, v); o.ao = 0.4; }); mesh(ctx, sole.geometry, ctx.skin);
    // two arch stones that have come loose and ride down on the lintel
    const riders = [ring[3], ring[4], ring[6]];
    const lintel = add(ctx, beam(ARCH.beam, 0.17, 2.1, 0.008, 5)), lintel2 = add(ctx, beam(ARCH.beam, 0.30, 1.4, 0.006, 6)), left = prop(ctx, 0.12, ARCH.props[0], 71), right = prop(ctx, 0.12, ARCH.props[1], 73);
    // the growth in the crack: a layer pressed out between two stones, with straight stone above and below
    const cw = pw / 2 + 0.012, cd = (z1 - z0) / 2 + 0.02, per = 4 * (cw + cd), around = t => { let d = t * per; const c = [[cw, cd, 0, -1, 1, 0], [cw, -cd, -1, 0, 0, -1], [-cw, -cd, 0, 1, -1, 0], [-cw, cd, 1, 0, 0, 1]], len = [2 * cd, 2 * cw, 2 * cd, 2 * cw]; let i = 0; while (i < 3 && d > len[i]) d -= len[i++]; const q = c[i]; return [q[0] + q[2] * d, q[1] + q[3] * d, q[4], q[5]]; };
    const seam = sheet(200, 18, (u, v, s, o) => {
      const [x, z, nx, nz] = around(u), h = 0.12 + 0.016 * s.level, q = Math.hypot(x - cw, z + 0.02), y = crack + 0.085 * smooth(-0.02, 0.02, x + 0.05) - 0.03 + 0.012 * noise(x * 20, z * 20, 6) + (v - 0.5) * h * (1 + 0.6 * noise(x * 6, z * 6, 3)), out = 0.030 + 0.006 * s.level + 0.008 * noise(x * 8 + 2, z * 8, 1) + 0.006 * noise(x * 21, z * 21, v * 3);
      const dug = smooth(0.26, 0.10, q + 0.05 * noise(x * 14, z * 14, 5)) * (0.35 + 0.75 * s.give); let k = Math.min(1, 6 * v, 6 * (1 - v)) * (0.45 + 0.75 * smooth(-0.25, 0.25, noise((x + z) * 13, y * 15, 8))) * out; k = lerp(k, -0.09, clamp(dug));
      o.p[0] = px + x + nx * k; o.p[1] = y; o.p[2] = zm + z + nz * k; o.edge = 1; o.ao = lerp(0.62, 0.2, clamp(dug));
    }, { round: true }); mesh(ctx, seam.geometry, ctx.crust);
    const film = sheet(200, 26, (u, v, s, o) => { const [x, z, nx, nz] = around(u), e = 0.13 + 0.10 * noise(x * 5 + 9, z * 5, 2) + 0.03 * s.level, y = crack + 0.02 + (v - 0.5) * 2 * e, k = 0.012 * (1 - Math.abs(v - 0.5) * 2) + 0.006 * noise(x * 15, y * 15, z * 15) - 0.004 - 0.05 * smooth(0.26, 0.12, Math.hypot(x - cw, z + 0.02)); o.p[0] = px + x + nx * k; o.p[1] = y; o.p[2] = zm + z + nz * k; o.edge = 1; o.ao = 0.62; }, { round: true }); mesh(ctx, film.geometry, ctx.crust);
    const rubble = [...Array(5)].map((_, i) => { const o = add(ctx, block(0.13 + 0.03 * (i % 3), 0.09 + 0.02 * (i % 2), 0.12, 91 + i)); o.position.set(-0.02 + 0.13 * i - 0.2 * (i % 2), 0.05, 2.98 + 0.13 * ((i * 2) % 3)); o.rotation.set(0.2 * i, 1.1 * i, 0.3 * (i % 2)); return o; });
    return { set(s) {
      for (const q of [fill, load, back, sole, seam, film]) q.update(s); const L = s.level;
      const a = jawY(main.x0 - 0.42, s), b = jawY(main.x1 + 0.10, s); lintel.span([main.x0 - 0.56, a + ARCH.beam / 2, z1 + 0.09], [main.x1 + 0.17, b + ARCH.beam / 2, z1 + 0.09]); lintel2.span([main.x0 + 0.01, a + ARCH.beam / 2 + 0.01, zm - 0.06], [main.x1 - 0.01, b + ARCH.beam / 2 + 0.01, zm - 0.06]);
      left(main.x0 - 0.46, z1 + 0.10, 0, a, -1, 0.80); right(main.x1 - 0.06, z1 + 0.10, 0, b, 1, 0.80);
      const drop = ARCH.low[0] - at(ARCH.low, L); riders.forEach((o, i) => { const h = o.userData.home; o.position.set(h.x + [0.02, 0.05, -0.10][i] * smooth(0, 2, L), h.y - drop * [0.62, 0.98, 0.45][i], h.z - 0.10 * smooth(0, 2, L)); o.rotation.z = [0.35, -0.25, 0.5][i] * smooth(0, 3, L); });
      rows.forEach((o, i) => { const h = o.userData.home, k = i > 1 ? 1 : 0; o.position.set(h.x + k * (0.012 + 0.010 * L), h.y - k * (0.010 * L + 0.015 * s.give), h.z + k * 0.012 * L); o.rotation.set(0, k * 0.012 * L * (i - 1), k * (0.012 + 0.007 * L) * (i === 2 ? 1 : 0.4)); });
      rubble.forEach((o, i) => { o.visible = s.broken > i + 0.4; });
    } };
  },
  pose: s => { const h = under(Math.min(1.6, at(ARCH.low, s.level) + 0.42)); return { hips: h, lean: 0.20 + 0.6 * (1 - h), up: s.up * (0.5 + 0.5 * h), down: s.down }; },
  stand: () => [0.58, 0, 2.12],
};

// ================================================================ the sunken bay
export const BAY = { floor: -0.60, z0: 2.52, z1: 2.94, open: { x0: -1.12, x1: 1.22, spring: 0.66, rise: 0.72 }, steps: { n: 3, rise: 0.20, going: 0.32 }, boy: [0.10, 1.72], deep: [0.40, 0.55, 0.70, 0.84, 0.97, 1.07], heap: [0.0, 0.10, 0.24, 0.40, 0.58, 0.72], front: [3.12, 3.28, 3.46, 3.64, 3.80, 3.94], plate: 0.34, thick: 0.05 };
const ground = z => { const { rise, going, n } = BAY.steps, k = Math.floor((z - BAY.z1) / going + 1e-6); return z < BAY.z1 ? BAY.floor : Math.min(0, BAY.floor + rise * Math.min(n, Math.max(0, k))); };
const bayY = (x, z, s) => {
  const L = s.level, level = BAY.floor + at(BAY.deep, L), front = at(BAY.front, L) + 0.10 * noise(x * 1.6 + 4, 2, 1) + 0.05 * noise(x * 5, 7, 3), e = front - z, g = ground(z), lump = 0.05 * noise(x * 1.7, z * 1.7, 5) + 0.018 * noise(x * 5, z * 5, 2);
  const inside = level + at(BAY.heap, L) * bell(z - 2.60, 0.62) + 0.22 * smooth(1.2, 0.4, z), mouth = 1 - 0.35 * smooth(0.75, 1.35, Math.abs(x - 0.05)), outside = lerp(Math.min(level, 0.05), inside, Math.pow(smooth(BAY.z1 + 0.62, BAY.z1 - 0.12, z), 1.5) * mouth);
  const body = (z > BAY.z1 - 0.12 ? outside : inside) + lump, y = Math.max(z > BAY.z0 ? lerp(g + 0.04, body, smooth(0, 0.8, e)) : body, g + 0.04); return { y: lerp(g - 0.05, y, smooth(0, 0.22, e)), e };
};
const bay = {
  id: 'bay', name: 'The sunken bay',
  holds: 'Three steps lead down to the coldest bay, under a low stone arch. The growth stands in it like dough in a tin, and he is in it to the knees. Every blow makes it rise, and it heaps up under the arch.',
  strikes: 'Its surface is a dead, cracked crust, like dried mud. It is brittle, it breaks off in plates, and he is breaking himself a way out.',
  works: 'A plate cracks and comes away. One more piece gone.',
  truth: 'The crust was holding it down. Where a plate is gone the wet flesh under it wells up, and the arch has a little less air left.',
  gauge: 'By the steps, which go under one by one, and by the space left under the arch.',
  she: 'It carries a boy, not a grown woman. One step on the crust and she goes in as well.',
  view: { at: [0.16, 0.12, 2.0], turn: 0.24, lift: 0.50, far: 1.75, wide: 1.4 }, lamp: [-0.92, 0.86, 1.15], boy: { yaw: 0.35, step: [0, 0, 0] },
  exit(L) { const y = at(BAY.deep, L), gap = BAY.open.spring + BAY.open.rise - Math.max(bayY(0.05, 2.72, { level: L }).y, 0); return y < 0.62 ? `He could still wade out: it stands ${m(y)} deep round him.` : gap > CRAWL ? `He cannot pull his legs out any more: it stands ${m(y)} deep, with ${m(gap)} of air under the arch.` : `The arch is closing: ${m(gap)} of air is left.`; },
  open: L => at(BAY.deep, L) < 0.62,
  sizes: L => [[[BAY.open.x0, 0.05, 3.15], [BAY.open.x1, 0.05, 3.15], `arch ${m(BAY.open.x1 - BAY.open.x0)} wide`], [[1.42, BAY.floor, 3.05], [1.42, BAY.open.spring + BAY.open.rise, 3.05], `${m(BAY.open.spring + BAY.open.rise - BAY.floor)} high`], [[-1.45, BAY.floor, 3.3], [-1.45, 0, 3.3], `steps ${m(-BAY.floor)} down`], [[-0.45, BAY.floor, 1.72], [-0.45, BAY.floor + at(BAY.deep, L), 1.72], `${m(at(BAY.deep, L))} deep now`], [[0.55, BAY.floor, 1.72], [0.55, BAY.floor + M.child.height, 1.72], `boy ${m(M.child.height)}`], [[W - 0.05, BAY.floor + 0.05, 0.3], [W - 0.05, BAY.floor + 0.05, BAY.z0], `bay ${m(BAY.z0 - 0.3)} long`]],
  build(ctx) {
    const { z0, z1, open, steps } = BAY, near = []; behind(ctx, BAY.floor, z0);
    add(ctx, shell(BAY.floor - 0.1), floorAt(0, z1 + steps.going * steps.n, ROOM.l), floorAt(BAY.floor, 0, z1 + 0.02), crossWall(z0, z1, [open], BAY.floor - 0.1), ...archStones(open, z0 - 0.02, z1 + 0.04, 11, 0.24), rack(W - 0.22, 4.55, 6.4));
    for (let i = 1; i <= steps.n; i++) add(ctx, slab(-W, W, BAY.floor - 0.1, BAY.floor + steps.rise * i, z1 + steps.going * (i - 1), z1 + steps.going * i + 0.02));
    const boy = BAY.boy, [lx, ly, lz] = bay.lamp, hook = add(ctx, new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), new THREE.MeshStandardMaterial({ color: 0x2c2d2f, roughness: 0.6, metalness: 0.7 }))), hy = vaultAt(lx) + 0.05; hook.scale.y = hy - ly - 0.10; hook.position.set(lx, (hy + ly + 0.10) / 2, lz);      // what the lantern hangs from
    const mass = sheet(104, 124, (u, v, s, o) => { const x = lerp(-W + 0.01, W - 0.01, u), z = lerp(4.75, 0.3, v), q = bayY(x, z, s), d = Math.hypot(x - boy[0], z - boy[1]);
      o.p[0] = x; o.p[1] = q.y + 0.04 * bell(d - 0.17, 0.07) + 0.03 * s.hit * bell(d - 0.5, 0.2); o.p[2] = z; o.edge = clamp(q.e / 0.9); o.ao = 0.45 + 0.55 * smooth(0, 0.4, W - Math.abs(x)) * (1 - 0.5 * bell(z - 2.73, 0.25));
      let raw = 0.30 * smooth(0.5, 0.8, z); for (const b of near) raw = Math.max(raw, clamp(s.broken - b.broke) * smooth(BAY.plate * 0.75, BAY.plate * 0.45, Math.hypot(x - b.a[0], z - b.a[1]))); o.spot = Math.max(raw, smooth(0.34, 0.24, d)); });
    mesh(ctx, mass.geometry, ctx.cutSkin);
    // the crust: a cracked sheet of plates
    const sites = [], r = (() => { let q = 77; return () => (q = Math.imul(q, 48271) % 2147483647, Math.abs(q) / 2147483647); })(), P = BAY.plate;
    for (let j = -1; j < 14; j++) for (let i = -5; i < 6; i++) sites.push([(i + (j % 2) * 0.5) * P + (r() - 0.5) * P * 0.75, 0.45 + j * P * 0.88 + (r() - 0.5) * P * 0.7, r(), r(), r()]);
    const plates = [];
    for (const a of sites) {
      if (Math.abs(a[0]) > W - 0.14 || a[1] > 3.86 || a[1] < 0.6 || (a[1] > 2.35 && a[1] < 3.08 && (a[0] < open.x0 + 0.16 || a[0] > open.x1 - 0.16))) continue; const d = Math.hypot(a[0] - boy[0], a[1] - boy[1]); if (d < 0.26) continue;
      let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [a[0] + x * P * 1.3, a[1] + y * P * 1.3]);
      for (const b of sites) { if (b === a) continue; const nx = b[0] - a[0], ny = b[1] - a[1], l = Math.hypot(nx, ny); if (l > P * 3) continue; const lim = l / 2 - 0.013, f = q => (q[0] - a[0]) * nx / l + (q[1] - a[1]) * ny / l - lim, next = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q); if (fp <= 0) next.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); next.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } } poly = next; if (!poly.length) break; }
      if (poly.length < 3) continue; const ring = [];
      poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.045)); for (let k = 0; k < n; k++) { const x = lerp(p[0], q[0], k / n), y = lerp(p[1], q[1], k / n), j = k ? 0.010 : 0.004; ring.push([x - a[0] + j * noise(x * 31, y * 31, 3) * 2, y - a[1] + j * noise(x * 31, y * 31, 9) * 2]); } });
      plates.push({ a, d, ring, tilt: (a[2] - 0.5) * 2, turn: (a[3] - 0.5) * 2, broke: -1, seed: a[4] });
    }
    const dir = [Math.sin(0.35), Math.cos(0.35)], order = plates.filter(p => p.d < 0.95).sort((p, q) => { const k = o => o.d - 0.45 * ((o.a[0] - boy[0]) * dir[0] + (o.a[1] - boy[1]) * dir[1]) / o.d; return k(p) - k(q); }).slice(0, 5); near.push(...order); near.forEach((p, i) => { p.broke = i; });
    let n = 0; const start = []; for (const p of plates) { start.push(n); n += p.ring.length * 3 + 1; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), one = v => new Float32Array(n).fill(v), I = [], ao = one(1), spot = one(0);
    plates.forEach((p, k) => { const s0 = start[k], N = p.ring.length; for (let i = 0; i < N; i++) { const j = (i + 1) % N, T = s0 + 1 + i, T2 = s0 + 1 + j, A = T + N, A2 = T2 + N, C = A + N, C2 = A2 + N; I.push(s0, T2, T, A, A2, C, A2, C2, C); ao[C] = 0.25; spot[C] = 1; } });
    const g = new THREE.BufferGeometry(); for (const [name, arr, size] of [['position', pos, 3], ['normal', nor, 3], ['aAO', ao, 1], ['aEdge', one(1), 1], ['aSpot', spot, 1], ['aPale', one(0), 1]]) g.setAttribute(name, new THREE.BufferAttribute(arr, size)); g.setIndex(I); mesh(ctx, g, ctx.crust);
    const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Nn = new THREE.Vector3(), E = new THREE.Euler(), up = new THREE.Vector3(0, 1, 0), T = BAY.thick;
    const lay = s => { plates.forEach((p, k) => {
      const [x, z] = p.a, h = 0.06, y0 = bayY(x, z, s).y, dx = (bayY(x + h, z, s).y - bayY(x - h, z, s).y) / (2 * h), dz = (bayY(x, z + h, s).y - bayY(x, z - h, s).y) / (2 * h); Nn.set(-dx, 1, -dz).normalize(); Q.setFromUnitVectors(up, Nn);
      const gone = p.broke < 0 ? 0 : clamp(s.broken - p.broke), wild = 0.05 + 0.05 * s.level * smooth(1.4, 0.3, p.d), away = gone * (0.36 + 0.2 * p.seed), ax = (x - boy[0]) / p.d, az = (z - boy[1]) / p.d, sink = smooth(0.02, 0.26, bayY(x, z, s).e);
      E.set(p.tilt * wild + 0.42 * gone * az, p.turn * 0.25 * gone, p.turn * wild - 0.42 * gone * ax); Q.multiply(new THREE.Quaternion().setFromEuler(E));
      const cy = y0 + 0.004 + 0.02 * p.seed + 0.10 * Math.sin(Math.PI * gone) + 0.055 * gone - 0.14 * (1 - sink), cx = x + ax * away, cz = z + az * away, s0 = start[k], N = p.ring.length;
      const place = (i, X, Y, Z, nx, ny, nz) => { V.set(X, Y, Z).applyQuaternion(Q); pos[i * 3] = cx + V.x; pos[i * 3 + 1] = cy + V.y; pos[i * 3 + 2] = cz + V.z; V.set(nx, ny, nz).applyQuaternion(Q); nor[i * 3] = V.x; nor[i * 3 + 1] = V.y; nor[i * 3 + 2] = V.z; };
      place(s0, 0, T * 0.62, 0, 0, 1, 0); p.ring.forEach(([X, Z], i) => { const l = Math.hypot(X, Z) || 1; place(s0 + 1 + i, X, T * 0.5, Z, X / l * 0.25, 1, Z / l * 0.25); place(s0 + 1 + N + i, X, T * 0.5, Z, X / l, 0.3, Z / l); place(s0 + 1 + 2 * N + i, X * 0.93, -T * 0.8, Z * 0.93, X / l, -0.2, Z / l); });
    }); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
    return { set(s) { mass.update(s); lay(s); } };
  },
  pose: s => ({ hips: 1, lean: 0.30 - 0.22 * smooth(2, 4.5, s.level), up: s.up, down: s.down, raise: 0.55 * smooth(2.2, 4.8, s.level), look: 0.1 }),
  stand: () => [BAY.boy[0], BAY.floor, BAY.boy[1]],
};

// ================================================================ the cheese press
export const PRESS = { tank: { x0: -0.62, x1: 1.02, z0: 1.18, z1: 2.48, h: 0.74, t: 0.15 }, lid: [1.70, 1.56, 1.40, 1.23, 1.05, 0.85], pivot: [-1.72, 1.80], z: 1.84, lidX: 0.20, stem: 0.34, end: 1.50, web: { x0: 0.34, x1: 1.14 } };
const lidY = s => at(PRESS.lid, s.level) + 0.09 * s.give - 0.02 * s.hit, beamY = (x, s) => PRESS.pivot[1] + (x - PRESS.pivot[0]) * (lidY(s) + 0.10 + PRESS.stem + 0.12 - PRESS.pivot[1]) / (PRESS.lidX - PRESS.pivot[0]);
const press = {
  id: 'press', name: 'The cheese press',
  holds: 'A stone tank and the great press over it: one beam, a heavy lid, a stone for a weight. He climbed into the tank, and the growth in it has him by the feet. More of it hangs from the vault and leans on the beam, and the lid closes on him a step at a time.',
  strikes: 'A broad, flat sheet of growth ties the beam down to the rim of the tank, right beside him. It is stretched tight and already hacked half across. Cut it, and the beam ought to swing up.',
  works: 'The sheet tears further, and the beam jumps up by a hand.',
  truth: 'It takes hold again, shorter and thicker, and the beam comes down lower than it was.',
  gauge: 'By the space between the lid and the rim of the tank, and by the hanging stone.',
  she: 'She can walk right up to him. But the tank holds him by the feet, and the growth on the beam is heavier than one pair of hands.',
  view: { at: [0.36, 1.14, 2.2], turn: -0.20, lift: 0.08, far: 2.1, wide: 1.6 }, side: { label: 'Cutaway', at: [0, 0.95, 2.0], turn: 1.12, lift: 0.22, far: 4.9, wide: 4.0 }, lamp: [-0.98, 0.40, 2.75], boy: { yaw: 0.95, step: [0.05, 0, 0.03] },
  exit(L) { const g = at(PRESS.lid, L) - PRESS.tank.h; return g >= CRAWL ? `There is still room to pull him out: ${m(g)} between the lid and the rim.` : `There is no room to pull him out any more: ${m(g)} between the lid and the rim.`; },
  open: L => at(PRESS.lid, L) - PRESS.tank.h >= CRAWL,
  sizes: L => { const T = PRESS.tank; return [[[T.x0, 0.05, T.z1 + 0.12], [T.x1, 0.05, T.z1 + 0.12], `tank ${m(T.x1 - T.x0)}`], [[T.x0 - 0.1, 0, T.z1], [T.x0 - 0.1, T.h, T.z1], `rim ${m(T.h)}`], [[T.x1 + 0.08, 0.05, T.z0], [T.x1 + 0.08, 0.05, T.z1], m(T.z1 - T.z0)], [[-0.30, T.h, T.z1 + 0.05], [-0.30, at(PRESS.lid, L), T.z1 + 0.05], `${m(at(PRESS.lid, L) - T.h)} left`], [[PRESS.pivot[0] + 0.08, 2.35, PRESS.z], [PRESS.end, 2.35, PRESS.z], `beam ${m(PRESS.end - PRESS.pivot[0])}`]]; },
  build(ctx) {
    const T = PRESS.tank, t = T.t, Z = PRESS.z; add(ctx, shell(), floorAt(0, 0, ROOM.l), rack(W - 0.22, 4.15, 6.2));
    add(ctx, slab(T.x0, T.x1, 0, T.h, T.z1 - t, T.z1), slab(T.x0, T.x1, 0, T.h, T.z0, T.z0 + t), slab(T.x0, T.x0 + t, 0, T.h, T.z0, T.z1), slab(T.x1 - t, T.x1, 0, T.h, T.z0, T.z1), slab(T.x0, T.x1, -0.05, 0.08, T.z0, T.z1));
    // the press: a beam out of the wall, a stem, a lid of thick boards, a stone on a rope
    const bar = add(ctx, beam(0.25, 0.25, 3.2, 0.012, 7)), stem = add(ctx, beam(0.15, 0.15, 0.4, 0.004, 8)), lid = new THREE.Group(); ctx.group.add(lid); for (let i = 0; i < 4; i++) lid.add(beam(0.285, 0.09, 1.2, 0.006, 11 + i).span([T.x0 + t + 0.17 + 0.295 * i, 0.045, T.z0 + t + 0.03], [T.x0 + t + 0.17 + 0.295 * i, 0.045, T.z1 - t - 0.03], [0, 1, 0])); for (const z of [T.z0 + 0.42, T.z1 - 0.42]) lid.add(beam(0.12, 0.07, 1.2, 0.005, 17).span([T.x0 + t + 0.04, 0.12, z], [T.x1 - t - 0.04, 0.12, z], [0, 1, 0]));
    const weight = add(ctx, block(0.40, 0.44, 0.40, 23)), hemp = new THREE.MeshStandardMaterial({ color: 0x8f7a55, roughness: 1 }), ropes = [-1, 1].map(() => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), hemp); o.castShadow = true; ctx.group.add(o); return o; });
    add(ctx, slab(-W, -W + 0.20, 1.50, 2.12, Z - 0.34, Z - 0.14), slab(-W, -W + 0.20, 1.50, 2.12, Z + 0.14, Z + 0.34));      // the stone socket the beam turns in
    behind(ctx, 0, 3.0);
    // what hauls the beam down: the growth fills the space between vault and beam and leans on it with its whole width
    // It has split along its own weight into three uneven slabs, flat in front, with corners.
    const cutsAt = [-0.92, 0.20], face = [0.52, 1.02, 0.74], deep = [0.02, 0.24, 0.10], slabOf = x => x < cutsAt[0] ? 0 : x < cutsAt[1] ? 1 : 2, tri = t => Math.abs(((t % 1) + 1) % 1 - 0.5) * 4 - 1;
    const load = sheet(124, 74, (u, v, s, o) => {
      const x = lerp(-W + 0.16, W - 0.16, u), z = lerp(Z - 1.30, Z + 1.30, v), dz = z - Z, top = vaultAt(x) + 0.03, bed = beamY(clamp(x, -W, PRESS.end - 0.35), s) + 0.10, q = slabOf(x + 0.07 * tri(z * 0.9)), crack = Math.min(...cutsAt.map(c => Math.abs(x + 0.07 * tri(z * 0.9) - c)));
      const e = face[q] + 0.05 * tri(x * 1.3 + q * 0.4) + 0.02 * noise(x * 7, 2, 9) - Math.abs(dz), near = smooth(0.62, 0.16, Math.abs(dz)) * smooth(PRESS.end - 0.1, PRESS.end - 0.5, x), k = smooth(0, 0.10, e) * smooth(0, 0.10, W - 0.16 - Math.abs(x)) * (0.35 + 0.65 * smooth(0, 0.07, crack)), n = noise(x * 1.5 + 1, z * 1.5, 8);
      const low = lerp(Math.max(bed + 0.12, top - 0.22 - deep[q] - 0.10 * dz * (q - 1) - 0.05 * n), bed - 0.03, near); o.p[0] = x; o.p[1] = Math.min(top, lerp(top, low, k)) - 0.010 * noise(x * 6, z * 6, 2) * k; o.p[2] = z; o.edge = 0.8; o.ao = lerp(1, 0.4, near * k * 0.5) * (0.35 + 0.65 * smooth(0, 0.09, crack));
    }); mesh(ctx, load.geometry, ctx.skin);
    add(ctx, beam(0.17, 0.17, 3.3, 0.010, 41)).span([-W - 0.02, 2.30, Z + 0.80], [W + 0.02, 2.34, Z + 0.72]);
    // the web: one broad, flat sheet, nailed as it were along the beam above and along the rim below, hacked half across
    const web = [1, -1].map(side => { const q = sheet(104, 96, (u, v, s, o) => {
      const G = PRESS.web, L = s.level, k = v * 2 - 1, x0 = lerp(G.x0 + 0.05, G.x0 - 0.05, v) + 0.05 * (1 - k * k) + 0.025 * noise(v * 4, 1, 6), x1 = lerp(G.x1, G.x1 + 0.10, v) - 0.07 * (1 - k * k) + 0.025 * noise(v * 4, 8, 3), x = lerp(x0, x1, u), yb = beamY(x, s) + 0.12, foot = T.h - 0.10 - 0.012 * tri(x * 6), hem = Math.pow(1 - v, 14) * (0.06 - 0.13 * smooth(0.40, 0.44, u) + 0.08 * smooth(0.76, 0.80, u)), y = lerp(foot, yb, v) + hem;
      const cut = lerp(T.h, yb, 0.44) + 0.40 * (u - 0.3) * lerp(1, 0.5, L / 5) + 0.030 * tri(u * 4.3) + 0.012 * tri(u * 11), reach = 0.50 + 0.34 * s.give, gap = (0.020 + 0.030 * s.give) * smooth(reach, reach - 0.22, u), d = y - cut, open = Math.max(0, gap - Math.abs(d));
      const edge = Math.pow(clamp(Math.min(u, 1 - u) / 0.05), 0.5), thick = (0.016 + 0.005 * L + 0.035 * Math.pow(Math.abs(k), 5)) * edge, z = lerp(T.z1 + 0.012, Z + 0.15, smooth(0.10, 1, v)) + 0.012 * noise(x * 3, y * 3, 9);
      o.p[0] = x; o.p[1] = y + (d >= 0 ? 1 : -1) * open; o.p[2] = z + side * (thick * (open > 0 ? 0.3 : 1) + 0.006 * noise(x * 5, y * 3, 1) * edge); o.edge = 0.75; o.ao = open > 0 ? 0.04 : 0.85 + 0.15 * noise(x * 16, y * 2.5, 1); }, { flip: side < 0 }); mesh(ctx, q.geometry, ctx.skin); return q; });
    // what he stands in
    const pool = sheet(60, 50, (u, v, s, o) => { const x = lerp(T.x0 + t - 0.02, T.x1 - t + 0.02, u), z = lerp(T.z1 - t + 0.02, T.z0 + t - 0.02, v), d = Math.hypot(x + 0.08, z - 1.88); o.p[0] = x; o.p[1] = 0.34 + 0.05 * noise(x * 3, z * 3, 2) + 0.16 * smooth(0.1, -0.5, x) + 0.04 * bell(d - 0.18, 0.07) + 0.012 * s.level; o.p[2] = z; o.ao = 0.5; }); mesh(ctx, pool.geometry, ctx.skin);
    return { set(s) {
      for (const q of [load, ...web, pool]) q.update(s);
      const y = lidY(s); bar.span([PRESS.pivot[0], beamY(PRESS.pivot[0], s), Z], [PRESS.end, beamY(PRESS.end, s), Z]); stem.span([PRESS.lidX, y + 0.12, Z], [PRESS.lidX, beamY(PRESS.lidX, s), Z]); lid.position.y = y;
      const xw = PRESS.end - 0.16, yb = beamY(xw, s), drop = 0.42; weight.position.set(xw, yb - drop - 0.22, Z); weight.rotation.y = 0.3; ropes.forEach((o, i) => { const k = i ? 1 : -1, a = new THREE.Vector3(xw, yb + 0.12, Z + 0.14 * k), b = new THREE.Vector3(xw, yb - drop - 0.02, Z + 0.15 * k); o.position.addVectors(a, b).multiplyScalar(0.5); o.scale.y = a.distanceTo(b); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.sub(b).normalize()); });
    } };
  },
  pose: s => { const h = under(at(PRESS.lid, s.level) - 0.12 - 0.06); return { hips: h, lean: 0.16 + 0.60 * (1 - h), up: s.up * h * 0.8, down: s.down * h, look: 0.1 * (1 - h) }; },
  stand: () => [-0.08, 0.08, 1.90],
};

export const IDEAS = [arch, bay, press];
