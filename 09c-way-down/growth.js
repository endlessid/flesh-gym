// The Flesh, 09C: the growth in a slice of the house. One body through both floors: it stands in the cellar, comes up where
// the granary floor is broken, and goes on above. A way says only what shape it has; this file gives it the accepted surface,
// cuts it off at walls and boards, keeps clear what has to stay clear, and saws it open for the cutaway.
import { THREE, M, CELLAR, UNDER, BEAM, SLICE } from './build.js';
import { grow, bodyMesh, cutFace, smin, smax, clamp, ramp, sin, len2, len3, relief, drift, steps, ball, block, trunk, cover, mix } from '../09-shared/body.js';
export { smin, smax, clamp, ramp, sin, len2, len3, ball, block, trunk, cover, mix };

export const END = 0.02, MEAT = [134, 60, 52];           // how far inside its left end the slice is sawn, and the colour of the plain meat inside
const d3 = [0, 0, 0];
// the accepted surface laid over a shape: pushed about a little, with swells and sagging bellies, quieter near floors and ceilings
const skinned = (shape, amount, step) => (x, y, z) => {
  drift(x, y, z, d3); const calm = y > -0.15 ? ramp(-0.05, 0.40, y) : ramp(CELLAR, CELLAR + 0.45, y) * ramp(UNDER + 0.05, UNDER - 0.45, y);
  return shape(x + d3[0] * 0.8, y + d3[1] * 0.4 * calm, z + d3[2] * 0.8) - relief(x, y, z) * amount * calm - steps(y, x, z, 0.55, step) * calm;
};
const box2 = (k, x, z) => Math.max(k.x0 - x, x - k.x1, k.z0 - z, z - k.z1);

// shape(x, y, z): the growth, negative inside. breaks: [{ x0, x1, z0, z1 }] where it goes through the floor.
// free(x, y, z): negative wherever nothing may grow. solid: the same for things it only touches, with no soft seam
export function field({ shape, breaks = [], free = null, solid = null, room = SLICE, below = room, top = BEAM + 0.18, amount = 0.72, step = 0.03, seam = 0.12 }) {
  const s = skinned(shape, amount, step);
  return (x, y, z) => {
    let f = s(x, y, z), b = 9; if (free) f = smax(f, -free(x, y, z), seam); if (solid) f = Math.max(f, -solid(x, y, z)); for (const k of breaks) b = Math.min(b, box2(k, x, z));
    const r = y > -0.12 ? room : below, e = 0.02;
    return Math.max(f, r.x0 - e - x, x - r.x1 - e, r.z0 - e - z, z - r.z1 - e, y - top, CELLAR - e - y, Math.min(-0.02 - y, y - UNDER - 0.08, b));
  };
}
// how near the thin, pale margin a point is: where the body lies on a floor, a wall or a ceiling and is about to end
const margins = (f, room, below) => {
  const walls = r => [[-1, 0, 0, -r.x1], [0, 0, 1, r.z0], [0, 0, -1, -r.z1]], up = [[0, 1, 0, 0], ...walls(room)], down = [[0, 1, 0, CELLAR], [0, -1, 0, -UNDER], ...walls(below)];
  return (x, y, z) => { let e = 1; for (const [a, b, c, d] of y > -0.12 ? up : down) { const h = x * a + y * b + z * c - d; if (h > 0.7) continue; const k = 0.04; e = Math.min(e, Math.max(0, -f(x - a * (h - k), y - b * (h - k), z - c * (h - k))) * 1.1 + Math.max(0, h) * 1.5); } return e; };
};
// spec: what field() wants, and salve(x, y, z) 0 .. 1, pale(x, y, z) 0 .. 1. cut: where the cutaway saws it
export function createBody(spec, material, cell, cut) {
  const f = field(spec), room = spec.room || SLICE, below = spec.below || room, box = { x0: Math.min(room.x0, below.x0) - 0.1, x1: Math.max(room.x1, below.x1) + 0.1, y0: CELLAR - 0.1, y1: (spec.top ?? BEAM + 0.18) + 0.1, z0: Math.min(room.z0, below.z0) - 0.1, z1: Math.max(room.z1, below.z1) + 0.1 };
  const g = grow({ f, box, cell, steep: spec.steep || 2.4, edge: margins(f, room, below), salve: spec.salve || null, pale: spec.pale || null, mark: spec.mark || null });
  const mesh = bodyMesh(g, material), films = spec.film ? spec.film(f) : []; let face = null; mesh.visible = false; if (films.length) mesh.add(...films);
  // the two sawn faces, in front and at the left end, are only drawn when somebody looks at the cutaway
  return { mesh, f, films, face() { if (!face) { const b = { ...box, x0: SLICE.x0 + END, x1: Math.max(room.x1, below.x1), y0: CELLAR, y1: box.y1, z0: Math.min(room.z0, below.z0) }; face = new THREE.Group(); face.add(cutFace(f, 'z', cut, b, { px: 64, colour: MEAT }), cutFace(f, 'x', SLICE.x0 + END, { ...b, z1: cut }, { px: 48, colour: MEAT })); for (const o of face.children) o.receiveShadow = false; } return face; }, get sawn() { return face; } };
}

// ---------------------------------------------------------------- shapes that several ways share
export const LANE = M.lane.wide / 2;
// The lane she walks in along: free from x = -9 to `to`, round line z = mid, and the wider place at its end round `at`, `end` across,
// with corners, because a round end reads as a hollow in a body.
// lean: how much it widens for every metre up
export const lane = (x, y, z, { to = 0, mid = 0, at = [to, mid], end = M.lane.end, wide = M.lane.wide, lean = 0.10, high = 9 } = {}) => {
  const yy = Math.max(0, y), a = Math.max(Math.abs(z - mid) - wide / 2, x - to), u = (x - at[0]) * 0.985 + (z - at[1]) * 0.174, v = (z - at[1]) * 0.985 - (x - at[0]) * 0.174, b = Math.max(Math.abs(u), Math.abs(v)) - end * 0.47; return Math.max(Math.min(a, b) - lean * yy, y - high, UNDER - y);
};
// a room-high mass whose face is given by d (negative inside), with a skirt that runs out flat over the floor
export const foot = (d, y, out = 0.22, high = 0.10) => smin(d, Math.max(d - out, y - high * ramp(out, 0, d)), 0.12);
// salve: broad strokes at the height a grown-up smears, on every face toward the lane
export const smeared = (y, low = 0.45, high = 1.85) => ramp(low - 0.2, low + 0.15, y) * ramp(high + 0.25, high - 0.15, y);

// ---------------------------------------------------------------- thin films that lie on the body itself: dust, salve
// A sheet let down along `dir` until it touches the body. at: its first corner; u, v: its two sides, as vectors; reach: how far it may fall.
// draw(g, w, d) paints it, in metres along u and v
export function film(f, { at, u, v, dir, reach = 1.5, cell = 0.05, lift = 0.012 }, draw, { px = 240, roughness = 1, edge = 0.10 } = {}) {
  const lu = Math.hypot(...u), lv = Math.hypot(...v), nu = Math.ceil(lu / cell), nv = Math.ceil(lv / cell), P = [], U = [], ok = [], depth = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = i / nu, b = j / nv, p = [0, 1, 2].map(k => at[k] + u[k] * a + v[k] * b), q = t => f(p[0] + dir[0] * t, p[1] + dir[1] * t, p[2] + dir[2] * t); let t = 0; while (t < reach && q(t) > 0) t += 0.04; const hit = t < reach && t > 0; if (hit) { let lo = t - 0.04, hi = t; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (q(m) > 0) lo = m; else hi = m; } t = lo; }
    ok.push(hit); depth.push(t); P.push(...[0, 1, 2].map(k => p[k] + dir[k] * (t - lift))); U.push(a, 1 - b);
  }
  const w = nu + 1, far = 2.4 * cell; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if (!(ok[a] && ok[b] && ok[c] && ok[d]) || Math.max(depth[a], depth[b], depth[c], depth[d]) - Math.min(depth[a], depth[b], depth[c], depth[d]) > far) continue; I.push(a, c, b, b, c, d); }
  // it thins out wherever the sheet ends: at a hole, a fold, or where the body curves away
  const A = new Float32Array((nu + 1) * (nv + 1) * 4).fill(1), used = new Uint8Array(ok.length), n = new Uint8Array(ok.length), soft = Math.max(2, Math.round(edge / cell)); for (const i of I) n[i]++; for (let i = 0; i < used.length; i++) used[i] = n[i] >= 6 ? 1 : 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { let m = soft; for (let b = -soft; b <= soft; b++) for (let a = -soft; a <= soft; a++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p > nu || q > nv || !used[q * w + p]) m = Math.min(m, Math.hypot(a, b)); } A[(j * w + i) * 4 + 3] = clamp((m - 0.5) / (soft - 0.5), 0, 1); }
  const c = document.createElement('canvas'); c.width = Math.round(lu * px); c.height = Math.round(lv * px); const g = c.getContext('2d'); g.scale(c.width / lu, c.height / lv); draw(g, lu, lv); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.BufferAttribute(A, 4)); geo.setIndex(I); geo.computeVertexNormals();
  const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, vertexColors: true, transparent: true, roughness, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); o.receiveShadow = true; o.renderOrder = 2; return o;
}
