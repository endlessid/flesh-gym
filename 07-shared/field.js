// The Flesh, round 07: the body as a field. Shapes, folds and the mesher, carried over from 06B.
//
// The growth is one signed distance field: negative inside, positive outside, in metres.
// Every part of the kit adds a soft shape to it, a wide smooth union melts the shapes together,
// and the result is meshed once into a single skin. This file knows nothing about parts, lips or
// rooms: it has the shapes, the folds, and the mesher.

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const mix = (a, b, k) => a + (b - a) * k;
export const ramp = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };     // smooth 0 to 1

// Math.hypot is careful and slow; the field is asked a million times per layout.
export const len2 = (a, b) => Math.sqrt(a * a + b * b), len3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);

// A sine that is smooth and close enough, at a fraction of the price.
export function sin(x) { x *= 0.15915494309; x -= Math.floor(x + 0.5); const y = x * (8 - 16 * (x < 0 ? -x : x)); return y * (0.775 + 0.225 * (y < 0 ? -y : y)); }
// From 1 at nothing down to 0, like a falling exponential.
export const fall = t => { if (t < 0) t = 0; return 1 / (1 + t * (1 + t * (0.5 + t * 0.17))); };

// ---------------------------------------------------------------- joining
// Union and intersection with a soft seam k metres wide.
export function smin(a, b, k) { const h = k - Math.abs(a - b), m = a < b ? a : b; return h > 0 ? m - h * h * 0.25 / k : m; }
export function smax(a, b, k) { return -smin(-a, -b, k); }

// ---------------------------------------------------------------- shapes
// A hide of thickness t lying on a surface. h: height above that surface. d2: distance to the
// hide's outline measured along the surface, negative inside it. The edge ends in a round rim r.
export function hide(h, d2, t, r) {
  const q = d2 + r, k = h - (t - r);
  return (q > 0 && k > 0 ? len2(q, k) : q > k ? q : k) - r;
}
// A slab seen end on: half sizes a and b, corners rounded by r.
export function slab(x, y, a, b, r) {
  const q = Math.abs(x) - a + r, k = Math.abs(y) - b + r;
  return (q > 0 && k > 0 ? len2(q, k) : q > k ? q : k) - r;
}
// Distance to an axis-aligned box, negative inside.
export function boxDist(b, x, y, z) {
  const dx = b.x0 - x > x - b.x1 ? b.x0 - x : x - b.x1, dy = b.y0 - y > y - b.y1 ? b.y0 - y : y - b.y1, dz = b.z0 - z > z - b.z1 ? b.z0 - z : z - b.z1;
  if (dx <= 0 && dy <= 0 && dz <= 0) return Math.max(dx, dy, dz);
  return len3(dx > 0 ? dx : 0, dy > 0 ? dy : 0, dz > 0 ? dz : 0);
}

// ---------------------------------------------------------------- folds
const { abs } = Math;
// How the whole body is pushed about sideways, so that no outline runs straight. Writes into out.
export function drift(x, y, z, out) {
  out[0] = 0.085 * sin(1.7 * z + 0.9 * y + 0.4) + 0.045 * sin(3.1 * z - 1.7 * y + 2.1);
  out[1] = 0.07 * sin(1.5 * x + 1.2 * z + 1.1) + 0.03 * sin(3.3 * x - 2.3 * z);
  out[2] = 0.085 * sin(1.6 * x + 1.1 * y + 2.7) + 0.045 * sin(2.9 * x - 1.9 * y + 0.6);
}
// The relief of the hide. Positive pushes the surface out.
//   swells   broad and shallow, a metre and more across
//   bellies  the weight of it: the skin fills out on its way down, then tucks back under itself.
//            They wander and fade in and out, so that they never line up into rows
//   folds    a few long valleys that hang from what holds the body up
export function relief(x, y, z) {
  const swell = 0.045 * sin(1.7 * x + 1.3 * sin(1.1 * y + z) + 0.5) * sin(1.9 * z - 0.8 * y + 1.9);
  const way = 0.75 * sin(1.35 * x + 0.9 * sin(1.1 * z + 0.7) + 0.4) + 0.7 * sin(1.25 * z + 0.8 * sin(1.2 * x) + 2.2) + 0.3 * sin(2.3 * x - 1.9 * z + 1.0);
  let t = 0.3 - 0.95 * y + 0.6 * way; t -= Math.floor(t);             // 0 at the top of a belly, 1 where it tucks under
  const full = t < 0.76 ? ramp(0, 0.76, t) : 1 - ramp(0.76, 1, t);
  const strong = 0.08 + 0.92 * ramp(-0.55, 0.75, sin(1.7 * x + 1.1 * y + 0.6) * sin(1.5 * z - 0.9 * y + 2.0) + 0.35 * sin(2.3 * x - 1.6 * z + 0.4));
  const a = 1.5 * x + 1.35 * z + 1.0 * sin(1.0 * y + 0.7 * x) + 0.8 * sin(1.25 * z - 0.7 * y + 1.3), va = sin(a) / 0.24;
  const ma = 0.5 + 0.5 * sin(1.1 * y + 0.9 * z + 0.6 * x + 2.0);
  return swell + 0.11 * (full - 0.4) * strong - 0.06 * ma / (1 + va * va);
}

// ---------------------------------------------------------------- slope
const E = 0.025;
// The direction the field grows fastest, as a unit vector, written into out. Four samples.
export function slope(f, x, y, z, out, e = E) {
  const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
  const nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d, l = len3(nx, ny, nz) || 1;
  out[0] = nx / l; out[1] = ny / l; out[2] = nz / l;
  return l / (4 * e);
}

// ---------------------------------------------------------------- meshing
// Surface nets: one vertex in every cell the surface crosses, one quad for every crossed edge.
// Blocks of cells that are nowhere near the surface are skipped after one sample.
//   f(x, y, z)     the field
//   box            { x0, x1, y0, y1, z0, z1 } to search
// Returns { position: Float32Array, index: Uint32Array, count, samples }.
export function skin(f, box, cell) {
  const B = 4, X = Math.ceil((box.x1 - box.x0) / cell / B) * B, Y = Math.ceil((box.y1 - box.y0) / cell / B) * B, Z = Math.ceil((box.z1 - box.z0) / cell / B) * B;
  const sx = X + 1, sy = Y + 1, S = new Float32Array(sx * sy * (Z + 1)).fill(NaN), at = (i, j, k) => i + sx * (j + sy * k);
  const far = B * cell * 0.866 * 1.45 + cell, live = [];
  let samples = 0;
  for (let k = 0; k < Z; k += B) for (let j = 0; j < Y; j += B) for (let i = 0; i < X; i += B) {
    samples++;
    if (abs(f(box.x0 + (i + B / 2) * cell, box.y0 + (j + B / 2) * cell, box.z0 + (k + B / 2) * cell)) > far) continue;
    live.push([i, j, k]);
    for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) {
      const n = at(i + a, j + b, k + c);
      if (S[n] !== S[n]) { S[n] = f(box.x0 + (i + a) * cell, box.y0 + (j + b) * cell, box.z0 + (k + c) * cell); samples++; }
    }
  }
  const id = new Int32Array(sx * sy * (Z + 1)).fill(-1), pos = [], cells = [], v = new Float64Array(8);
  for (const [bi, bj, bk] of live) for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) {
    const i = bi + a, j = bj + b, k = bk + c;
    let mask = 0;
    for (let n = 0; n < 8; n++) { v[n] = S[at(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2))]; if (v[n] < 0) mask |= 1 << n; }
    if (mask === 0 || mask === 255) continue;
    let px = 0, py = 0, pz = 0, m = 0;
    for (let n = 0; n < 8; n++) for (let bit = 1; bit < 8; bit <<= 1) {
      if (n & bit) continue;
      const o = n | bit;
      if ((v[n] < 0) === (v[o] < 0)) continue;
      const t = v[n] / (v[n] - v[o]);
      px += (n & 1) + (bit === 1 ? t : 0); py += (n >> 1 & 1) + (bit === 2 ? t : 0); pz += (n >> 2) + (bit === 4 ? t : 0); m++;
    }
    id[at(i, j, k)] = pos.length / 3; cells.push(i, j, k);
    pos.push(box.x0 + (i + px / m) * cell, box.y0 + (j + py / m) * cell, box.z0 + (k + pz / m) * cell);
  }
  const index = [], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let n = 0; n < cells.length; n += 3) {
    const i = cells[n], j = cells[n + 1], k = cells[n + 2], in0 = S[at(i, j, k)] < 0;
    if (j && k && in0 !== S[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !in0);
    if (i && k && in0 !== S[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !in0);
    if (i && j && in0 !== S[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !in0);
  }
  return { position: new Float32Array(pos), index: new Uint32Array(index), count: pos.length / 3, samples };
}
