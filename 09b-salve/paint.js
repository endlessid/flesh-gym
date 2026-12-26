// The Flesh, 09B: where the salve went on, and when. A small picture laid flat on the wall of growth, which the skin reads.
// red: 1 in the middle of a stroke, 0.65 at its edge, 0 a hand's width further. green: the second it was put on. blue: finger ridges
import * as THREE from '../vendor/three.module.js';
const half = THREE.DataUtils.toHalfFloat, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function createPaint({ x0, y0, wide, high, px = 170 }) {
  const W = Math.round(wide * px), H = Math.round(high * px), data = new Uint16Array(W * H * 4), amt = new Float32Array(W * H), when = new Float32Array(W * H), HALF = half(0.5);
  const texture = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType); texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.generateMipmaps = false;
  const clear = () => { amt.fill(0); when.fill(0); data.fill(0); for (let i = 0; i < W * H; i++) data[i * 4 + 2] = HALF; texture.needsUpdate = true; }; clear();
  // one straight piece of a stroke, from a to b, [x, y] on the wall. r: half a hand. soft: how far the skin round it still feels it
  function dab(a, b, t, { r = 0.052, soft = 0.21, seed = 0, press = 1 } = {}) {
    const ax = a[0] - x0, ay = a[1] - y0, bx = b[0] - x0, by = b[1] - y0, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1e-6, R = r + soft, i0 = clamp(Math.floor((Math.min(ax, bx) - R) * px), 0, W - 1), i1 = clamp(Math.ceil((Math.max(ax, bx) + R) * px), 0, W - 1), j0 = clamp(Math.floor((Math.min(ay, by) - R) * px), 0, H - 1), j1 = clamp(Math.ceil((Math.max(ay, by) + R) * px), 0, H - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) / px - ax, y = (j + 0.5) / px - ay, u = clamp((x * dx + y * dy) / (l * l), 0, 1), ex = x - dx * u, ey = y - dy * u, d = Math.hypot(ex, ey); if (d > R) continue; const k = j * W + i, v = (d < r ? 0.65 + 0.35 * Math.sqrt(1 - d / r) : 0.65 * (1 - (d - r) / soft)) * press;
      if (d < r * 1.05) { const side = (x * dy - y * dx) / l / r; data[k * 4 + 2] = half(0.5 + 0.5 * Math.cos(side * 12.6 + seed)); }
      if (v <= amt[k]) continue; if (amt[k] < 0.45 || when[k] === 0) { when[k] = Math.max(t, 0.001); data[k * 4 + 1] = half(when[k]); } amt[k] = v; data[k * 4] = half(v); }
    texture.needsUpdate = true;
  }
  return { texture, dab, clear, box: new THREE.Vector4(x0, y0, wide, high), at: (x, y) => { const i = Math.floor((x - x0) * px), j = Math.floor((y - y0) * px); return i < 0 || j < 0 || i >= W || j >= H ? 0 : amt[j * W + i]; } };
}

// A list of strokes laid on over time. Each: { a: [x, y], b: [x, y], who, t, long }. They bend a little, as an arm does.
export const PAUSE = 0.30;
export function strokePlan(list) { let t = { her: 0.4, him: 0.9 }; return list.map(([who, ax, ay, bx, by], i) => { const long = 0.38 + Math.hypot(bx - ax, by - ay) * 0.45, s = { who, a: [ax, ay], b: [bx, by], t: t[who], long, bow: 0.05 * Math.sin(i * 2.3 + 1), seed: i * 1.7, r: 0.079 + 0.013 * Math.sin(i * 4.1) }; t[who] += long + PAUSE; return s; }); }
export const along = (s, u) => [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u + s.bow * Math.sin(Math.PI * u)];
export const lasts = plan => Math.max(...plan.map(s => s.t + s.long));
// put on whatever falls between two moments
export function lay(paint, plan, from, to, stamp = null) { for (const s of plan) { const a = clamp((from - s.t) / s.long, 0, 1), b = clamp((to - s.t) / s.long, 0, 1); if (b <= a) continue; const n = Math.max(1, Math.ceil((b - a) * 9)); for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n; // a hand comes down hard and lifts off: the end of a stroke is thin and frayed, never round
      const lift = clamp((v - 0.45) / 0.55, 0, 1), w = 0.80 + 0.35 * Math.sin(s.seed * 5 + v * 7) * 0.5; paint.dab(along(s, u), along(s, v), stamp ?? s.t + s.long * v, { seed: s.seed, r: (s.r || 0.056) * w * (1 - 0.30 * lift * lift), press: 1 - 0.30 * lift * lift * lift }); } } }

// Two people at one wall. She wipes up to the right, he up to the left, across her strokes. Together they make one ragged patch
export function twoAtTheWall(seed = 5, { her = [-1.12, 0.22], him = [-0.25, 1.06], y = [0.46, 1.58], rows = 5 } = {}) {
  let q = seed; const r = (a = 0, b = 1) => { q = Math.imul(q, 48271) % 2147483647; return a + (b - a) * (Math.abs(q) / 2147483647); }, list = [];
  const one = (who, [x0, x1], n, turn, long) => { const out = []; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5 + r(-0.35, 0.35) + (j % 2) * 0.28) / (n + 0.28) * (x1 - x0), cy = y[1] - (j + 0.5 + r(-0.42, 0.42)) / rows * (y[1] - y[0]), a = r(...turn), l = r(...long) / 2, c = Math.cos(a) * l, s = Math.sin(a) * l, up = r() < 0.5 ? 1 : -1; out.push([who, cx - c * up, Math.min(y[1] + 0.10, Math.max(y[0] - 0.08, cy - s * up)), cx + c * up, Math.min(y[1] + 0.10, Math.max(y[0] - 0.08, cy + s * up))]); } return out; };
  const a = one('her', her, 2, [0.10, 0.80], [0.52, 0.80]), b = one('him', him, 2, [2.20, 2.95], [0.46, 0.74]); for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) list.push(a[i]); if (b[i]) list.push(b[i]); } return list;
}
