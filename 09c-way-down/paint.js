// The Flesh, 09C: thin things that lie on a surface. Ash, soot, dust, footprints, scrapes: drawn once on a small canvas, in metres.
import { THREE, rng } from './build.js';

// w by d metres. draw(g, w, d) gets a canvas already scaled to metres. on: 'floor' (canvas x is x, canvas y is z), 'back' (a wall
// that looks along +z: canvas y runs down), 'end' (a wall that looks along -x: canvas x is z)
const FINE = matchMedia('(pointer: coarse)').matches ? 0.72 : 1;                                  // a phone gets by with less
export function paint(w, d, draw, { px = 300, on = 'floor', roughness = 1, glow = 0, lift = 0.004 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.max(4, Math.round(w * px * FINE)); c.height = Math.max(4, Math.round(d * px * FINE)); const g = c.getContext('2d'); g.scale(c.width / w, c.height / d); draw(g, w, d);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); if (glow) { m.emissive.set(0xffffff); m.emissiveMap = t; m.emissiveIntensity = glow; }
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.receiveShadow = true; o.renderOrder = 1; if (on === 'floor') { o.rotation.x = -Math.PI / 2; o.geometry.translate(0, 0, lift); } else if (on === 'end') { o.rotation.y = -Math.PI / 2; o.geometry.translate(0, 0, lift); } else o.geometry.translate(0, 0, lift);
  return o;
}
export const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
export const blob = (g, x, y, r, c, a, squeeze = 1, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, squeeze); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, rgba(c, a)); k.addColorStop(0.55, rgba(c, a * 0.6)); k.addColorStop(1, rgba(c, 0)); g.fillStyle = k; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill(); g.restore(); };
// something strewn: hundreds of soft, uneven puffs inside a shape. inside(x, y) 0 .. 1
export function strew(g, w, d, inside, { colour = [203, 196, 182], n = 700, r = [0.03, 0.15], a = [0.10, 0.34], seed = 3 } = {}) { const q = rng(seed); for (let i = 0; i < n; i++) { const x = q() * w, y = q() * d, k = inside(x, y); if (k <= 0.02) continue; const s = 0.86 + 0.24 * q(); blob(g, x, y, r[0] + (r[1] - r[0]) * q() * q(), colour.map(v => v * s | 0), (a[0] + (a[1] - a[0]) * q()) * k, 0.6 + 0.4 * q(), q() * 3); } }
// break up what has been drawn so far, down to the grain: ash and dust are never as smooth as a brush. k: how much, 0 .. 1
export function grain(g, k = 0.6, seed = 5, cell = 7) {
  const c = g.canvas, w = c.width, h = c.height, D = g.getImageData(0, 0, w, h), d = D.data, q = rng(seed), n = 64, T = new Float32Array(n * n).map(() => q()), at = (a, b) => T[(b & 63) * 64 + (a & 63)], v = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y; return (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - b) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * b; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4 + 3; if (!d[i]) continue; const m = 0.5 * v(x / cell, y / cell) + 0.3 * v(x / 2.6, y / 2.6) + 0.35 * q(); d[i] = Math.max(0, Math.min(255, d[i] * (1 - k + 2 * k * m))); const s = 0.90 + 0.18 * m; d[i - 1] *= s; d[i - 2] *= s; d[i - 3] *= s; } g.putImageData(D, 0, 0);
}
// let it run out softly toward the edges, m metres wide. sides: left, right, top, bottom
export function fadeEdges(g, w, d, m = 0.12, sides = [1, 1, 1, 1]) { g.save(); g.globalCompositeOperation = 'destination-out'; const e = [[0, 0, m, 0, 0, 0, m, d], [w, 0, w - m, 0, w - m, 0, m, d], [0, 0, 0, m, 0, 0, w, m], [0, d, 0, d - m, 0, d - m, w, m]]; e.forEach(([x0, y0, x1, y1, a, b, c, h], i) => { if (!sides[i]) return; const k = g.createLinearGradient(x0, y0, x1, y1); k.addColorStop(0, 'rgba(0,0,0,1)'); k.addColorStop(0.25, 'rgba(0,0,0,0.9)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(a, b, c, h); }); g.restore(); }
// everything drawn inside f() takes away instead of adding
export const wipe = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); };

// The print of a small bare foot, 0.20 m long, at x, y, walking toward angle a (0 is along +x). left: which foot
export function sole(g, x, y, a, left, { size = 1, colour = [0, 0, 0], alpha = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(size, (left ? 1 : -1) * size); g.fillStyle = rgba(colour, alpha); const e = (u, v, p, q, t = 0) => { g.beginPath(); g.ellipse(u, v, p, q, t, 0, 6.3); g.fill(); };
  e(-0.068, 0.004, 0.034, 0.025); e(0.036, 0.0, 0.040, 0.036, 0.12); g.beginPath(); g.moveTo(-0.07, 0.026); g.quadraticCurveTo(-0.02, 0.014, 0.03, 0.034); g.lineTo(0.03, -0.022); g.quadraticCurveTo(-0.02, -0.004, -0.07, -0.018); g.fill();
  for (const [u, v, r] of [[0.096, -0.024, 0.0125], [0.101, -0.004, 0.0095], [0.097, 0.012, 0.0085], [0.089, 0.025, 0.008], [0.078, 0.036, 0.007]]) e(u, v, r * 1.12, r); g.restore();
}
// steps along a line of points [[x, y], ...]. Returns where the last one fell
export function tread(g, P, { stride = 0.31, apart = 0.052, first = 0, stop = 0, ...o } = {}) {
  let l = 0; const S = []; for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); S.push([l, d]); l += d; } let left = false;
  for (let s = first; s <= l - stop; s += stride) { let i = S.findIndex(([a, d]) => s < a + d); if (i < 0) i = S.length - 1; const k = (s - S[i][0]) / S[i][1], a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]), x = P[i][0] + (P[i + 1][0] - P[i][0]) * k, y = P[i][1] + (P[i + 1][1] - P[i][1]) * k, q = left ? -1 : 1; sole(g, x - Math.sin(a) * apart * q, y + Math.cos(a) * apart * q, a + 0.10 * q, left, o); left = !left; }
}
// a small hand pressed flat, fingers toward angle a
export function palm(g, x, y, a, left, { size = 1, colour = [20, 17, 15], alpha = 0.9 } = {}) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(size, (left ? -1 : 1) * size); g.fillStyle = rgba(colour, alpha); g.strokeStyle = rgba(colour, alpha); g.lineCap = 'round'; g.beginPath(); g.ellipse(-0.006, 0, 0.036, 0.034, 0, 0, 6.3); g.fill();
  for (const [t, l, w] of [[-0.34, 0.084, 0.0145], [-0.10, 0.094, 0.015], [0.13, 0.088, 0.0145], [0.38, 0.072, 0.012]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0.022 * Math.cos(t), 0.075 * Math.sin(t)); g.lineTo(0.010 + l * Math.cos(t), 0.030 * Math.sign(t) * Math.min(1, Math.abs(t) * 3) + l * Math.sin(t) * 0.8); g.stroke(); }
  g.lineWidth = 0.016; g.beginPath(); g.moveTo(-0.012, -0.022); g.lineTo(0.030, -0.068); g.stroke(); g.restore();
}
// a scratch, ragged along its edges
export function scrape(g, a, b, w, { colour = [0, 0, 0], alpha = 1, seed = 1, wander = 0.006 } = {}) { const q = rng(seed), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.03); g.strokeStyle = rgba(colour, alpha); g.lineCap = 'round'; let x = a[0], y = a[1]; for (let i = 1; i <= n; i++) { const k = i / n, u = a[0] + (b[0] - a[0]) * k + wander * (q() - 0.5) * 2, v = a[1] + (b[1] - a[1]) * k + wander * (q() - 0.5) * 2; g.lineWidth = w * (0.7 + 0.6 * q()); g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); x = u; y = v; } }

// ---------------------------------------------------------------- the floor of the lane, the way she finds it
// Ash strewn on the boards in the evening, to see in the morning who has walked there. x, z: what it covers. steps: his way, in
// room metres. also(g): anything else drawn into the ash, in room metres, taking it away. holes: where there is no floor
// broad, dried strokes of the salve, brushed on by hand from side to side. inside(x, y) 0 .. 1
export function brushed(g, w, d, inside, { colour = [150, 140, 98], seed = 5, step = 0.075 } = {}) { const q = rng(seed); g.lineCap = 'round'; for (let y = 0.03; y < d; y += step) for (let x = -0.1; x < w;) { const l = 0.22 + 0.40 * q(), yy = y + 0.05 * (q() - 0.5), k = inside(x + l / 2, yy); if (k > 0.1 && q() < 0.93) for (let i = 0; i < 7; i++) { const t = 0.84 + 0.30 * q(); g.strokeStyle = `rgba(${colour.map(v => Math.min(255, v * t) | 0)}, ${(0.26 + 0.30 * q()) * k})`; g.lineWidth = 0.014 + 0.020 * q(); const o = (i / 6 - 0.5) * 0.095, b = 0.03 * (q() - 0.5); g.beginPath(); g.moveTo(x + 0.03 * q(), yy + o); g.quadraticCurveTo(x + l / 2, yy + o + b, x + l - 0.05 * q(), yy + o + 0.01); g.stroke(); } x += l * 0.86; } }
export const ash = (site, moments, { z, holes = [], bay = null, ...o }) => site.layer(moments, z, holes, bay, (zz, hh) => ashFloor({ ...o, z: zz, holes: hh }));
export function ashFloor({ x, z, steps = null, stop = 0, also = null, holes = [], seed = 3, over = null }) {
  const w = x[1] - x[0], d = z[1] - z[0], o = paint(w, d, g => {
    const edge = (u, v) => { const k = Math.min(u, w - u, v, d - v) / 0.16 + 0.35 * Math.sin(u * 5.1 + 2 * Math.sin(v * 4)); return Math.max(0, Math.min(1, k)); }; strew(g, w, d, edge, { n: Math.round(620 * w * d), a: [0.16, 0.42], r: [0.04, 0.17], seed }); grain(g, 0.62, seed);
    g.translate(-x[0], -z[0]); wipe(g, () => { if (steps) tread(g, steps, { stop, alpha: 0.95 }); also?.(g); g.fillStyle = '#000'; for (const h of holes) g.fillRect(h.x0 - 0.004, h.z0 - 0.004, h.x1 - h.x0 + 0.008, h.z1 - h.z0 + 0.008); }); over?.(g);
  }); o.position.set((x[0] + x[1]) / 2, 0, (z[0] + z[1]) / 2); return o;
}
