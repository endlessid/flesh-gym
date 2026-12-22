// The Flesh, 07B: three ways to hold the boy, each with the place he strikes.
//
// Every idea is one mass that comes at him from a different side, measured against something hard:
//   the pen           from the side      measured by boards
//   the rising floor  from below         measured by a ladder and by the boy himself
//   the sagging roof  from above         measured by props
// None of them has an opening in the growth itself. What you look through is always the gap between hard, man-made things.
//
// build(ctx) makes the parts and returns { set(state) }. state: level 0 .. 5 (blows answered), give 0 .. 1 (the moment
// after a blow, when it seems to work), hit 1 .. 0 (the shock), up and down (the swing), time.
import { METRICS as M } from '../07-shared/metrics.js';
import { ROOM, noise } from '../06a-looks/body.js';
import { sheet, beam, clamp, lerp, smooth, THREE } from './shapes.js';

const W = ROOM.w / 2, bell = (x, w) => Math.exp(-(x / w) * (x / w)), at = (list, k) => { const i = Math.min(list.length - 2, Math.max(0, Math.floor(k))); return lerp(list[i], list[i + 1], clamp(k - i)); };
const vaultAt = x => ROOM.spring + (ROOM.h - ROOM.spring) * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));
const m = v => `${v.toFixed(2)} m`;
const mesh = (ctx, geometry, material) => { const o = new THREE.Mesh(geometry, material); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; ctx.group.add(o); return o; };

// ================================================================ the pen
export const PEN = {
  z: 2.62, board: { h: 0.15, d: 0.045 }, rows: [0.525, 0.915, 1.305, 1.695],       // the middle of every board; between them, gaps 0.24 m high
  beam: 2.13, posts: [-1.5, 0.28, 1.38], post: 0.15, gate: [0.37, 1.30],
  front: [-0.55, -0.15, 0.18, 0.52, 0.86, 1.24],                                    // how far across the growth has come, after each blow
  bulge: 0.12, strap: { y: 1.11, w: [0.25, 0.28, 0.32, 0.37, 0.43, 0.50], t: [0.075, 0.09, 0.105, 0.12, 0.14, 0.16] },
};
const pen = {
  id: 'pen', name: 'The pen', side: 'From the side',
  holds: 'He crept into a storage pen through the gap under its gate. The growth is pushing in from the left, through the boards. Every blow lets it take another stretch.',
  strikes: 'A tight strap of growth ties the gate to its post. It is already cut half through, and cutting it would plainly open the gate.',
  works: 'The strap gives. The gate jumps open by a hand.',
  truth: 'The strap pulls the gate shut again, thicker than before, and the growth behind the boards has moved closer to him.',
  gauge: 'Read it by the gaps between the boards: they fill from left to right.',
  she: 'The gap under the gate is 0.45 m high: enough for a boy, not for her. She can see him and reach the strap from outside.',
  view: { at: [1.12, 1.08, 2.62], turn: -0.22, lift: 0.06, far: 1.35, wide: 1.1 }, lamp: [0.62, 1.86, 1.75], boy: { at: [0.86, 0, 2.02], yaw: 0.30, step: [0.05, 0, 0.10] },
  exit(L) { const left = Math.max(0, PEN.gate[1] - Math.max(PEN.gate[0], at(PEN.front, L) - 0.22)); return left >= M.gap.childCrawlWidth ? `He can still crawl out under the gate: ${m(left)} of it is clear.` : 'He cannot get out any more: the gap under the gate is shut.'; },
  open: L => PEN.gate[1] - Math.max(PEN.gate[0], at(PEN.front, L) - 0.22) >= M.gap.childCrawlWidth,
  sizes: L => [[[-W, 2.42, PEN.z], [W, 2.42, PEN.z], `wall to wall ${m(ROOM.w)}`], [[1.56, 0, PEN.z + 0.12], [1.56, PEN.beam + 0.08, PEN.z + 0.12], `height ${m(PEN.beam + 0.08)}`], [[PEN.gate[0], 0.1, PEN.z + 0.16], [PEN.gate[1], 0.1, PEN.z + 0.16], `gate ${m(PEN.gate[1] - PEN.gate[0])}`], [[0.30, 0, PEN.z + 0.18], [0.30, 0.45, PEN.z + 0.18], 'crawl gap 0.45 m'], [[-1.2, 0.99, PEN.z + 0.2], [-1.2, 1.23, PEN.z + 0.2], 'gap 0.24 m'], [[-W, 0.02, 0.4], [-W, 0.02, PEN.z], `depth ${m(PEN.z - 0.4)}`]],
  build(ctx) {
    const { z, board, rows, posts, post, gate, beam: by } = PEN, B = [], put = (o) => { ctx.group.add(o); return o; };
    for (const [i, x] of posts.entries()) put(beam(post, post, by, 0.006, i + 3).span([x, -0.05, z - 0.03], [x + 0.01, by, z - 0.03]));
    put(beam(0.16, 0.16, 3.4, 0.008, 9).span([-W - 0.05, by, z - 0.03], [W + 0.05, by + 0.02, z - 0.03], [0, 1, 0]));
    rows.forEach((y, i) => B.push({ o: put(beam(board.h, board.d, 1.9, 0.006, i + 11)), a: [-W - 0.05, y + 0.012 * (i % 2 ? 1 : -1), z + 0.055], b: [posts[1] + 0.05, y - 0.012 * (i % 3), z + 0.055] }));
    const G = new THREE.Group(); G.position.set(gate[0], 0, z + 0.05); ctx.group.add(G); const w = gate[1] - gate[0];
    rows.forEach((y, i) => { const o = beam(board.h, board.d, 0.95, 0.006, i + 21); o.span([0.02, y, 0], [w - 0.02, y + 0.01 * (i % 2 ? -1 : 1), 0]); G.add(o); });
    for (const x of [0.045, w - 0.045]) { const o = beam(0.09, 0.04, 1.4, 0.005, 31 + x); o.span([x, 0.43, -0.045], [x, 1.80, -0.045]); G.add(o); }
    { const o = beam(0.10, 0.03, 1.6, 0.005, 41); o.span([0.06, 0.50, 0.038], [w - 0.08, 1.70, 0.038]); G.add(o); }
    // the mass behind and between the boards: how far it stands forward, at every place on the plane of the pen
    const nx = 170, ny = 128, y1 = 2.72, jag = (y) => 0.16 * noise(3, y * 2.6, 8) + 0.07 * noise(9, y * 7, 2);
    const mass = sheet(nx, ny, (u, v, s, o) => {
      const x = lerp(-W + 0.01, W - 0.01, u), y = v * y1, front = at(PEN.front, s.level) - 0.06 * s.give + 0.05 * s.hit;
      let g = 0, low = 0; const edges = [0, ...rows.flatMap(r => [r - board.h / 2, r + board.h / 2]), by - 0.08];
      for (let i = 0; i < edges.length; i += 2) if (y > edges[i] - 0.03 && y < edges[i + 1] + 0.03) { const c = clamp((y - edges[i]) / (edges[i + 1] - edges[i])); g = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(c, 0.72))), 0.6); low = i === 0 ? 1 : 0; }
      // every gap runs at its own pace, so the front is a row of steps and never one line
      const lag = -0.22 * low + 0.13 * Math.sin(2.1 * Math.floor((y - 0.6) / 0.39) + 1.0) * (1 - low), X = front + lag + jag(y), k = smooth(X + 0.16, X - 0.50, x), kk = Math.pow(k, 0.62);
      const far = 0.55 + 0.25 * noise(x * 1.3, y * 1.3, 4), n = noise(x * 2.4, y * 3.1, 7), swell = PEN.bulge * g * (0.65 + 0.6 * n) * smooth(X, X - 0.75, x);
      o.p[0] = x; o.p[1] = y - 0.05 * g * kk; o.p[2] = lerp(far, z + 0.01 + swell + 0.02 * noise(x * 7, y * 7, 1), kk);
      o.ao = clamp(0.30 + 0.75 * g) * lerp(0.5, 1, kk); o.edge = 0.35 + 0.65 * smooth(X, X - 0.5, x);
    });
    mesh(ctx, mass.geometry, ctx.skin);
    // the strap: a flat band from the wall, round the edge of the gate, and back to the wall
    const path = new THREE.CatmullRomCurve3([[1.80, 1.06, z + 0.22], [1.52, 1.10, z + 0.165], [1.36, PEN.strap.y, z + 0.155], [1.20, PEN.strap.y - 0.01, z + 0.135], [1.10, PEN.strap.y - 0.01, z + 0.03], [1.19, PEN.strap.y, z - 0.10], [1.42, 1.12, z - 0.16], [1.80, 1.16, z - 0.16]].map(p => new THREE.Vector3(...p)), false, 'centripetal');
    const c = new THREE.Vector3(), t = new THREE.Vector3(), N1 = 120, pts = [...Array(N1)].map((_, i) => { path.getPointAt(i / (N1 - 1), c); path.getTangentAt(i / (N1 - 1), t); const nn = new THREE.Vector3(0, 1, 0).cross(t).normalize(); return { c: c.clone(), n: nn }; });
    const strap = sheet(56, N1, (u, v, s, o) => {
      const { c: C, n } = pts[Math.round(v * (N1 - 1))], a = u * Math.PI * 2, wide = at(PEN.strap.w, s.level) / 2, thick = at(PEN.strap.t, s.level) / 2, root = Math.max(smooth(1.42, 1.72, C.x), 0), cs = Math.cos(a), sn = Math.sin(a);
      const cut = (0.42 + 0.44 * s.give) * smooth(-0.02, 0.06, C.z - z) , dx = Math.abs(C.x - 1.315 + 0.02 * sn), lip = Math.max(0, 1 - dx / (0.052 + 0.05 * s.give)) * cut;
      let up = wide * Math.sign(sn) * Math.pow(Math.abs(sn), 0.62) * (1 + 0.9 * root + 0.10 * noise(C.x * 5, a, C.z * 5)), out = thick * Math.sign(cs) * Math.pow(Math.abs(cs), 0.62) * (1 + 1.2 * root); const raw = up;
      up = Math.min(up, wide * (1 - 2 * lip)); out *= 1 - 0.10 * bell(dx, 0.10) - 0.25 * s.give * bell(dx, 0.12);
      out += 0.010 * Math.sin(raw * 95 + 4 * noise(C.x * 3, raw * 9, 1)) * (1 - root) * (cs > 0 ? 1 : 0.4);                            // stretched tight: the pull runs along it
      o.p[0] = C.x + n.x * out - 0.03 * s.give * bell(dx, 0.2); o.p[1] = C.y + up - 0.02 * s.give; o.p[2] = C.z + n.z * out + 0.03 * s.hit * bell(dx, 0.15);
      o.spot = lip > 0.02 ? smooth(0.0, 0.02, raw - up) : 0; o.pale = 0.6 * smooth(0.4, 3, s.level) * bell(dx - 0.085, 0.025) * (raw > 0 ? 1 : 0) + 0.45 * bell(C.x - 1.13, 0.09) + 0.22 * bell(C.x - 1.32, 0.16); o.ao = lerp(1, 0.5, root) * (C.z < z ? 0.6 : 1); o.edge = 0.55 + 0.45 * root;
    }, { round: true });
    mesh(ctx, strap.geometry, ctx.cutSkin);
    return { set(s) {
      mass.update(s); strap.update(s); const front = at(PEN.front, s.level);
      for (const b of B) { const push = 0.03 * smooth(0, 5, s.level); b.o.span([b.a[0], b.a[1], b.a[2]], [b.b[0], b.b[1], b.b[2] + push]); }
      G.rotation.y = -0.10 * s.give + 0.02 * s.hit - 0.012 * front;
    } };
  },
  pose: s => ({ hips: 1 - 0.06 * s.down, lean: 0.14, up: s.up, down: s.down }),
  stand: s => [lerp(0.86, 1.10, smooth(2.4, 5, s.level)), 0, lerp(2.02, 2.16, smooth(3, 5, s.level))],
};

// ================================================================ the rising floor
export const FLOOR = { boy: [0.08, 1.95], at: [0.44, 0.57, 0.70, 0.83, 0.95, 1.06], plate: 0.36, thick: 0.05, front: 3.85, slope: 2.25, ladder: { x: 1.22, z: 1.35, lean: 0.36, h: 2.35, rung: 0.27 } };
const floorY = (() => {
  return (x, z, s) => {
    const front = FLOOR.front + 0.32 * noise(x * 1.1 + 4, 2, 1) + 0.12 * noise(x * 3.1, 7, 3) + 0.10 * s.level, e = front - z, k = clamp(e / FLOOR.slope), h = at(FLOOR.at, s.level) / 0.97;
    const body = h * (0.10 + 0.90 * smooth(0, 1, k)) * smooth(-0.02, 0.10, e) + 0.05 * (1 - k) * smooth(0, 0.12, e) + 0.30 * smooth(1.5, 0.35, z);
    return { y: e <= 0 ? -0.05 : body + 0.05 * k * noise(x * 1.7, z * 1.7, 5) + 0.018 * k * noise(x * 5, z * 5, 2), e };
  };
})();
const floor = {
  id: 'floor', name: 'The rising floor', side: 'From below',
  holds: 'The growth has filled the end of the cellar like dough. He is sunk in it to the knees. Every blow makes it rise.',
  strikes: 'Its surface is a dead, cracked crust, like dried mud. It is brittle, it breaks off in plates, and he is breaking himself a way out.',
  works: 'A plate cracks and comes away. One more piece gone.',
  truth: 'The crust was holding it down. Where a plate is gone the wet flesh under it wells up, and he stands deeper than before.',
  gauge: 'Read it by the boy himself, and by the rungs of the ladder.',
  she: 'It carries a boy, not a grown woman: one step on the crust and she goes in as well.',
  view: { at: [0.20, 0.72, 2.25], turn: 0.30, lift: 0.52, far: 1.95, wide: 1.5 }, lamp: [-0.95, 1.55, 1.25], boy: { at: [FLOOR.boy[0], 0, FLOOR.boy[1]], yaw: 0.35, step: [0, 0, 0] },
  exit(L) { const y = at(FLOOR.at, L); return y < 0.62 ? `He could still wade out: it stands ${m(y)} deep round him.` : y < 1.0 ? `He cannot pull his legs out any more: it stands ${m(y)} deep round him.` : `Only his head and arms are free: it stands ${m(y)} deep round him.`; },
  open: L => at(FLOOR.at, L) < 0.62,
  sizes: L => [[[-W, 0.02, 4.25], [W, 0.02, 4.25], `width ${m(ROOM.w)}`], [[W - 0.02, 0.02, 0.4], [W - 0.02, 0.02, FLOOR.front], `depth ${m(FLOOR.front - 0.4)}`], [[-0.62, 0, FLOOR.boy[1]], [-0.62, at(FLOOR.at, L), FLOOR.boy[1]], `${m(at(FLOOR.at, L))} deep now`], [[-0.85, 0, FLOOR.boy[1]], [-0.85, FLOOR.at[5], FLOOR.boy[1]], `${m(FLOOR.at[5])} at the end`], [[0.45, 0, FLOOR.boy[1]], [0.45, M.child.height, FLOOR.boy[1]], `boy ${m(M.child.height)}`]],
  build(ctx) {
    const near = [];
    const mass = sheet(132, 150, (u, v, s, o) => { const x = lerp(-W + 0.01, W - 0.01, u), z = lerp(4.5, 0.32, v), q = floorY(x, z, s), d = Math.hypot(x - FLOOR.boy[0], z - FLOOR.boy[1]);
      o.p[0] = x; o.p[1] = q.y + 0.05 * s.give * bell(d - 0.45, 0.2) + 0.045 * bell(d - 0.17, 0.07) + 0.03 * s.hit * bell(d - 0.5, 0.2); o.p[2] = z; o.edge = clamp(q.e / 1.0); o.ao = 0.45 + 0.55 * smooth(0, 0.5, W - Math.abs(x));
      let raw = 0.42 * smooth(3.4, 2.9, z) * smooth(0.5, 0.8, z); for (const b of near) raw = Math.max(raw, clamp(s.broken - b.broke) * smooth(FLOOR.plate * 0.75, FLOOR.plate * 0.45, Math.hypot(x - b.a[0], z - b.a[1]))); o.spot = Math.max(raw, smooth(0.36, 0.24, d)); });
    mesh(ctx, mass.geometry, ctx.cutSkin);
    // the crust: a cracked sheet of plates, cut by hand-like straight cracks
    const sites = [], r = (() => { let q = 77; return () => (q = Math.imul(q, 48271) % 2147483647, Math.abs(q) / 2147483647); })(), P = FLOOR.plate;
    for (let j = -1; j < 10; j++) for (let i = -5; i < 6; i++) sites.push([(i + (j % 2) * 0.5) * P + (r() - 0.5) * P * 0.75, 0.55 + j * P * 0.88 + (r() - 0.5) * P * 0.7, r(), r(), r()]);
    const plates = [];
    for (const a of sites) {
      if (Math.abs(a[0]) > W - 0.12 || a[1] > 3.62 || a[1] < 0.75) continue; const d = Math.hypot(a[0] - FLOOR.boy[0], a[1] - FLOOR.boy[1]); if (d < 0.27) continue;
      let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [a[0] + x * P * 1.3, a[1] + y * P * 1.3]);
      for (const b of sites) { if (b === a) continue; const nx = b[0] - a[0], ny = b[1] - a[1], l = Math.hypot(nx, ny); if (l > P * 3) continue; const lim = l / 2 - 0.013, f = q => (q[0] - a[0]) * nx / l + (q[1] - a[1]) * ny / l - lim, next = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q); if (fp <= 0) next.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); next.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } } poly = next; if (!poly.length) break; }
      if (poly.length < 3) continue; const ring = [];
      poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.045)); for (let k = 0; k < n; k++) { const x = lerp(p[0], q[0], k / n), y = lerp(p[1], q[1], k / n), j = k ? 0.010 : 0.004; ring.push([x - a[0] + j * noise(x * 31, y * 31, 3) * 2, y - a[1] + j * noise(x * 31, y * 31, 9) * 2]); } });
      plates.push({ a, d, ring, tilt: (a[2] - 0.5) * 2, turn: (a[3] - 0.5) * 2, broke: -1, seed: a[4] });
    }
    // the plates he breaks, in order: the ones just in front of him, to his right first
    const dir = [Math.sin(0.35), Math.cos(0.35)], order = plates.filter(p => p.d < 0.95).sort((p, q) => { const k = o => o.d - 0.45 * ((o.a[0] - FLOOR.boy[0]) * dir[0] + (o.a[1] - FLOOR.boy[1]) * dir[1]) / o.d; return k(p) - k(q); }).slice(0, 5); near.push(...order); near.forEach((p, i) => { p.broke = i; });
    let n = 0; const start = []; for (const p of plates) { start.push(n); n += p.ring.length * 4 + 1; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), one = (v) => new Float32Array(n).fill(v), I = [], ao = one(1), spot = one(0);
    plates.forEach((p, k) => { const s0 = start[k], N = p.ring.length; for (let i = 0; i < N; i++) { const j = (i + 1) % N, T = s0 + 1 + i, T2 = s0 + 1 + j, A = s0 + 1 + N + i, A2 = s0 + 1 + N + j, C = s0 + 1 + 2 * N + i, C2 = s0 + 1 + 2 * N + j; I.push(s0, T2, T, A, A2, C, A2, C2, C); ao[C] = 0.25; spot[C] = 1; spot[A] = 0.1; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aAO', new THREE.BufferAttribute(ao, 1)); g.setAttribute('aEdge', new THREE.BufferAttribute(one(1), 1)); g.setAttribute('aSpot', new THREE.BufferAttribute(spot, 1)); g.setAttribute('aPale', new THREE.BufferAttribute(one(0), 1)); g.setIndex(I);
    mesh(ctx, g, ctx.crust);
    const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Nn = new THREE.Vector3(), E = new THREE.Euler(), up = new THREE.Vector3(0, 1, 0), T = FLOOR.thick;
    const lay = s => { plates.forEach((p, k) => {
      const [x, z] = p.a, h = 0.05, q = floorY(x, z, s), dx = (floorY(x + h, z, s).y - floorY(x - h, z, s).y) / (2 * h), dz = (floorY(x, z + h, s).y - floorY(x, z - h, s).y) / (2 * h); Nn.set(-dx, 1, -dz).normalize(); Q.setFromUnitVectors(up, Nn);
      const gone = p.broke < 0 ? 0 : clamp(s.broken - p.broke), wild = (0.05 + 0.05 * s.level * smooth(1.3, 0.3, p.d)), away = gone * (0.40 + 0.22 * p.seed), ax = (x - FLOOR.boy[0]) / p.d, az = (z - FLOOR.boy[1]) / p.d, sink = smooth(3.75, 3.25, z);
      E.set(p.tilt * wild + 0.42 * gone * az, p.turn * 0.25 * gone, p.turn * wild - 0.42 * gone * ax); Q.multiply(new THREE.Quaternion().setFromEuler(E));
      const cy = q.y + 0.004 + 0.02 * p.seed + 0.10 * Math.sin(Math.PI * gone) + 0.055 * gone - 0.05 * (1 - sink), cx = x + ax * away, cz = z + az * away, s0 = start[k], N = p.ring.length, side = 1 - 0.12 * gone;
      const place = (i, X, Y, Z, nx, ny, nz) => { V.set(X, Y, Z).applyQuaternion(Q); pos[i * 3] = cx + V.x; pos[i * 3 + 1] = cy + V.y; pos[i * 3 + 2] = cz + V.z; V.set(nx, ny, nz).applyQuaternion(Q); nor[i * 3] = V.x; nor[i * 3 + 1] = V.y; nor[i * 3 + 2] = V.z; };
      place(s0, 0, T * 0.62, 0, 0, 1, 0); p.ring.forEach(([X, Z], i) => { const l = Math.hypot(X, Z) || 1; X *= side; Z *= side; place(s0 + 1 + i, X, T * 0.5, Z, X / l * 0.25, 1, Z / l * 0.25); place(s0 + 1 + N + i, X, T * 0.5, Z, X / l, 0.3, Z / l); place(s0 + 1 + 2 * N + i, X * 0.93, -T * 0.8, Z * 0.93, X / l, -0.2, Z / l); });
    }); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
    // a ladder somebody left: its rungs go under one by one
    { const L = FLOOR.ladder, foot = i => [L.x, -0.04, L.z + i * 0.19 + 0.36], head = i => [L.x + 0.30, L.h, L.z + i * 0.19 - 0.20]; for (const i of [-1, 1]) ctx.group.add(beam(0.055, 0.045, 2.4, 0.004, 51 + i).span(foot(i), head(i), [1, 0, 0])); for (let k = 1; k * L.rung < L.h; k++) { const t = k * L.rung / L.h, p = i => foot(i).map((v, q) => lerp(v, head(i)[q], t)); ctx.group.add(beam(0.035, 0.035, 0.4, 0.003, 60 + k).span(p(-1), p(1), [1, 0, 0])); } }
    return { set(s) { mass.update(s); lay(s); } };
  },
  pose: s => ({ hips: 1, lean: 0.30 - 0.22 * smooth(2, 4.5, s.level), up: s.up, down: s.down, raise: 0.55 * smooth(2.2, 4.8, s.level), look: 0.1 }),
  stand: () => [FLOOR.boy[0], 0, FLOOR.boy[1]],
};

// ================================================================ the sagging roof
export const ROOF = { low: [1.62, 1.42, 1.21, 0.99, 0.75, 0.50], front: 4.05, slope: 1.75, pillar: { x: -0.40, z: 1.95, r: [0.235, 0.265, 0.30, 0.335, 0.37, 0.41], way: 0.98, cut: 0.25 },
  props: [[-1.12, 3.02, -1], [1.06, 2.96, 1], [0.95, 1.20, 1]], prop: 1.62, lintels: [[3.0, -1.50, 1.42, 0], [3.52, -1.25, 1.30, 0.05], [1.20, 0.10, 1.45, 0]] };
const roofY = (x, z, s) => {
  const low = at(ROOF.low, s.level) - 0.05 * s.give * bell(x - ROOF.pillar.x, 0.8) - 0.03 * s.hit, front = ROOF.front + 0.30 * noise(x * 1.2, 3, 6) + 0.10 * noise(x * 3.3, 1, 2) + 0.05 * s.level, e = front - z;
  const k = Math.pow(clamp(e / ROOF.slope), 0.62) * (1 - 0.10 * bell(e / ROOF.slope - 0.5 + 0.35 * noise(x * 0.9, 5, 2), 0.16)), side = 0.10 * x + 0.10 * Math.pow(Math.abs(x) / W, 3), belly = -0.09 * noise(x * 1.5 + 2, z * 1.5, 3) + 0.02 * noise(x * 5, z * 5, 7), top = vaultAt(x);
  let y = lerp(top + 0.03, low + side + belly + 0.06, k); for (const [lz, a, b, t] of ROOF.lintels) { const d = Math.max((a - x) / 0.10, (x - b) / 0.10, 0) + Math.abs(z - lz - t * x) / 0.13; y += 0.075 * k * bell(d, 0.75) - 0.045 * k * bell(d - 1.75, 0.8); }
  return { y: Math.min(y, top + 0.03), e, low };        // boards press into it and it bulges out on both sides of them
};
const roof = {
  id: 'roof', name: 'The sagging roof', side: 'From above',
  holds: 'The growth hangs from the vault, and the farmer has propped it up. He is under it. Every blow brings it lower.',
  strikes: 'One thick trunk of it stands from floor to roof, and somebody has begun to fell it like a tree. Anyone would want to finish the cut.',
  works: 'A wedge flies out. The cut goes deeper and the trunk groans.',
  truth: 'The trunk was carrying the roof. It comes down, a prop buckles, and the trunk swells shut round a cut that is no deeper than before.',
  gauge: 'Read it by the props: they were cut to one length, and they buckle as the roof comes down.',
  she: 'Two fallen beams cross the way in. A boy slips between them, a grown woman does not, and moving them would bring the roof down.',
  view: { at: [-0.10, 0.76, 2.0], turn: 0.10, lift: 0.03, far: 1.75, wide: 1.4 }, lamp: [0.98, 0.34, 1.85], boy: { at: [0.46, 0, 1.82], yaw: -1.50, step: [-0.10, 0, 0] },
  exit(L) { const y = at(ROOF.low, L); return y >= 1.0 ? `He can still walk out, stooping: ${m(y)} of headroom.` : y > 0.62 ? `He can still crawl out: ${m(y)} of headroom.` : `He cannot get out any more: ${m(y)} of headroom, and the props are in the way.`; },
  open: L => at(ROOF.low, L) > 0.62,
  sizes: L => [[[-W, 0.02, 4.05], [W, 0.02, 4.05], `width ${m(ROOM.w)}`], [[W - 0.02, 0.02, 0.4], [W - 0.02, 0.02, ROOF.front], `depth ${m(ROOF.front - 0.4)}`], [[0.42, 0, 2.75], [0.42, at(ROOF.low, L), 2.75], `${m(at(ROOF.low, L))} of headroom now`], [[1.45, 0, 2.95], [1.45, ROOF.low[0], 2.95], `prop ${m(ROOF.prop)}`], [[-0.42 - at(ROOF.pillar.r, L), 0.12, 2.35], [-0.42 + at(ROOF.pillar.r, L), 0.12, 2.35], `trunk ${m(2 * at(ROOF.pillar.r, L))}`]],
  build(ctx) {
    const mass = sheet(140, 140, (u, v, s, o) => { const x = lerp(-W + 0.005, W - 0.005, u), z = lerp(0.3, 4.4, v), q = roofY(x, z, s); o.p[0] = x; o.p[1] = q.y; o.p[2] = z; o.edge = clamp(q.e / 0.9); o.ao = 0.5 + 0.5 * smooth(0, 0.45, W - Math.abs(x)); });
    mesh(ctx, mass.geometry, ctx.skin);
    const props = ROOF.props.map(([x, z, s], i) => ({ x, z, s, a: ctx.group.add(beam(0.12, 0.12, 0.8, 0.006, 71 + i)) && ctx.group.children.at(-1), b: ctx.group.add(beam(0.12, 0.12, 0.8, 0.006, 81 + i)) && ctx.group.children.at(-1) }));
    const lintels = ROOF.lintels.map(([z, a, b, t], i) => ({ z, a, b, t, o: ctx.group.add(beam(0.20, 0.07, b - a, 0.007, 91 + i)) && ctx.group.children.at(-1) }));
    // two beams that have already come down across the front: a grown woman does not fit between them
    const down = [[[-1.62, 1.46, 3.18], [0.66, -0.02, 3.30]], [[1.62, 1.18, 3.12], [-0.70, -0.02, 3.42]]].map(([a, b], i) => { const o = beam(0.14, 0.13, 2.6, 0.008, 101 + i); ctx.group.add(o); return { o, a, b }; });
    const PL = ROOF.pillar, wayX = Math.sin(PL.way), wayZ = Math.cos(PL.way), HW = PL.cut;
    const trunk = sheet(96, 110, (u, v, s, o) => {
      const top = roofY(PL.x, PL.z, s).y + 0.10, y = lerp(-0.04, top, v), a = u * Math.PI * 2, R = at(PL.r, s.level), yc = Math.min(0.74, 0.50 * top), ca = Math.cos(a), sa = Math.sin(a), face = sa * wayX + ca * wayZ;
      const flare = (0.75 * bell(y, 0.20) + 0.95 * bell(top - y, 0.20)) * (1 + 1.1 * noise(ca * 0.9 + 7, 1, sa * 0.9)), lump = 0.22 * noise(ca * 0.8 + 1, y * 0.9 + 3, sa * 0.8) + 0.10 * noise(ca * 1.3 + 4, y * 2.1, sa * 1.3) + 0.05 * noise(ca * 3, y * 4, sa * 3) + 0.13 * noise(2, y * 1.4, 5);
      let r = R * (1 + flare + lump); const depth = (0.60 + 0.30 * s.give) , t = 1 - Math.abs(y - yc) / HW, keep = R * (1 - depth * 2 * clamp(t) * 0.92); let raw = 0;
      if (t > 0 && face > 0.02) { const lim = Math.max(0.03, keep) / face; if (lim < r) { raw = smooth(0, 0.012, r - lim); r = lim; } }
      const lean = 0.10 * (y / top) + 0.05 * s.give * smooth(yc, top, y);
      o.p[0] = PL.x + sa * r + lean; o.p[1] = y; o.p[2] = PL.z + ca * r; o.spot = raw; o.ao = raw ? 0.80 + 0.20 * (1 - clamp(t)) : 1 - 0.35 * bell(y, 0.15) - 0.45 * bell(top - y, 0.18);
      o.pale = raw ? 0 : 0.6 * smooth(-0.25, 0.25, noise(ca * 2.2, y * 2, sa * 2.2)) * smooth(0.2, 2.5, s.level) * smooth(0.05, 0.4, face) * (bell(t + 0.10, 0.10) + 0.6 * bell(t + 0.42, 0.06) * smooth(1.5, 3, s.level));
    }, { round: true });
    mesh(ctx, trunk.geometry, ctx.cutSkin);
    // the wedges that fly out stay on the floor
    const chips = [...Array(5)].map((_, i) => { const g = new THREE.CylinderGeometry(0.13, 0.13, 0.10, 14, 1, false, 0, 1.9).toNonIndexed(), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const d = Math.hypot(p.getX(k), p.getZ(k)); p.setY(k, p.getY(k) * d / 0.13); } g.computeVertexNormals(); const n = p.count; g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); g.setAttribute('aSpot', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); g.setAttribute('aPale', new THREE.BufferAttribute(new Float32Array(n), 1)); const o = mesh(ctx, g, ctx.cutSkin); o.position.set(0.02 + 0.13 * i - 0.10 * (i % 2), 0.11, 2.30 + 0.14 * ((i * 2) % 3)); o.rotation.set(0.2 * i, 1.3 * i, 0.25 * (i % 2)); return o; });
    return { set(s) {
      mass.update(s); trunk.update(s); chips.forEach((c, i) => { c.visible = s.broken > i + 0.4; });
      props.forEach((p, i) => { const y = Math.min(ROOF.prop, roofY(p.x, p.z, s).y + 0.02), h = ROOF.prop / 2, out = Math.sqrt(Math.max(0, h * h - (y / 2) ** 2)), k = [p.x - p.s * out * 0.75, y / 2, p.z + out * 0.66]; p.a.span([p.x, -0.02, p.z], k); p.b.span(k, [p.x, y, p.z]); });
      for (const { z, a, b, t, o } of lintels) { const A = roofY(a + 0.2, z + t * a, s).y, B = roofY(b - 0.2, z + t * b, s).y, e = 0.06, S = (roofY(0, z + e, s).y - roofY(0, z - e, s).y) / (2 * e); o.span([a, A - 0.015, z + t * a], [b, B - 0.015, z + t * b], [0, 1, -S]); }
      const k = at(ROOF.low, s.level) / ROOF.low[0]; for (const { o, a, b } of down) { const t = Math.min(1, k * 1.08); o.span([a[0], Math.max(0.1, a[1] * t - 0.03), a[2]], [b[0], b[1] + 0.05, b[2]]); }
    } };
  },
  // he has to fit under what is left
  pose: s => { const room = Math.min(at(ROOF.low, s.level), roofY(0.45, 1.82, s).y, roofY(0.15, 1.82, s).y) - 0.07, hips = clamp((room - 0.32) / 1.06, 0.20, 1); return { hips, lean: 0.22 + 0.85 * (1 - hips), up: s.up * (0.35 + 0.65 * hips), down: s.down, look: 0.25 * (1 - hips), spread: 0.07 + 0.05 * (1 - hips) }; },
  stand: s => [0.46 + 0.12 * smooth(1, 4, s.level), 0, 1.82],
};

export const IDEAS = [pen, floor, roof];
