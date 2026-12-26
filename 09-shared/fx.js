// The Flesh, round 09: small things that fly, fall and hang in the air. Cheap points, no simulation to speak of.
import * as THREE from '../vendor/three.module.js';
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const random = (seed = 7) => { let s = seed; return (a = 0, b = 1) => { s = Math.imul(s, 48271) % 2147483647; return a + (b - a) * (Math.abs(s) / 2147483647); }; };

// chips, grain, grit. put(x, y, z, vx, vy, vz, colour, seconds, drag). They stop on `floor`
export function createBits(scene, { n = 400, size = 0.021, floor = 0.01 } = {}) {
  const p = new Float32Array(n * 3).fill(-99), v = new Float32Array(n * 3), life = new Float32Array(n), drag = new Float32Array(n), col = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ size, vertexColors: true })); o.frustumCulled = false; scene.add(o); let next = 0; const c = new THREE.Color();
  return { object: o, put(x, y, z, vx, vy, vz, hex, t = 1.2, d = 0) { const j = next++ % n; p.set([x, y, z], j * 3); v.set([vx, vy, vz], j * 3); life[j] = t; drag[j] = d; c.set(hex); col.set([c.r, c.g, c.b], j * 3); g.attributes.color.needsUpdate = true; },
    step(dt) { for (let i = 0; i < n; i++) if (life[i] > 0) { life[i] -= dt; v[i * 3 + 1] -= 7.5 * dt; const k = Math.exp(-drag[i] * dt); for (let q = 0; q < 3; q++) { v[i * 3 + q] *= k; p[i * 3 + q] += v[i * 3 + q] * dt; } if (p[i * 3 + 1] < floor) { p[i * 3 + 1] = floor; v[i * 3] = v[i * 3 + 1] = v[i * 3 + 2] = 0; } if (life[i] <= 0) { life[i] = 0; p[i * 3 + 1] = -99; } } g.attributes.position.needsUpdate = true; },
    clear() { life.fill(0); p.fill(-99); g.attributes.position.needsUpdate = true; } };
}
// soft puffs of dust that spread and fade. put(x, y, z, vx, vy, vz, { colour: [r, g, b], strong, life, grow })
export function createPuffs(scene, { n = 60, size = 0.95 } = {}) {
  const p = new Float32Array(n * 3).fill(-99), c = new Float32Array(n * 4), v = new Float32Array(n * 3), life = new Float32Array(n), long = new Float32Array(n), strong = new Float32Array(n), d = new Uint8Array(32 * 32 * 4); for (let i = 0; i < 1024; i++) { const x = i % 32 - 15.5, y = (i / 32 | 0) - 15.5; d.set([255, 255, 255, 255 * smooth(1, 0, Math.hypot(x, y) / 15.5) ** 1.5], i * 4); }
  const t = new THREE.DataTexture(d, 32, 32); t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); const o = new THREE.Points(g, new THREE.PointsMaterial({ size, map: t, vertexColors: true, transparent: true, depthWrite: false })); o.frustumCulled = false; o.renderOrder = 6; scene.add(o); let next = 0;
  return { object: o, put(x, y, z, vx, vy, vz, { colour = [0.50, 0.42, 0.33], strong: s = 0.3, life: l = 2.2 } = {}) { const i = next++ % n; p.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); life[i] = 1; long[i] = l; strong[i] = s; c.set([...colour, 0], i * 4); },
    step(dt) { for (let i = 0; i < n; i++) if (life[i] > 0) { life[i] = Math.max(0, life[i] - dt / long[i]); const k = Math.exp(-0.9 * dt); for (let q = 0; q < 3; q++) { v[i * 3 + q] *= k; p[i * 3 + q] += v[i * 3 + q] * dt; } c[i * 4 + 3] = strong[i] * smooth(0, 0.6, life[i]) * smooth(1, 0.85, life[i]); } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; },
    clear() { life.fill(0); for (let i = 0; i < n; i++) c[i * 4 + 3] = 0; g.attributes.color.needsUpdate = true; } };
}
// drops that gather, let go and fall from fixed places: [[x, y, z, floorY], ...]. rate: drops a second each, 0 stops them
export function createDrips(scene, places, { colour = 0x4a1a12, onLand = null } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.12 }), list = places.map(([x, y, z, f = 0], i) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), m); o.visible = false; scene.add(o); return { o, x, y, z, f, t: (i * 0.37) % 1, v: 0, falling: false }; }); let rate = 0.6;
  return { rate(v) { rate = v; }, step(dt) { for (const d of list) { if (d.falling) { d.v += 9.8 * dt; d.o.position.y -= d.v * dt; if (d.o.position.y <= d.f) { d.falling = false; d.o.visible = false; d.t = 0; onLand?.(d.x, d.f, d.z); } continue; } if (rate <= 0) { d.o.visible = false; continue; } d.t += dt * rate; d.o.visible = d.t > 0.4; d.o.position.set(d.x, d.y - 0.012 * smooth(0.4, 1, d.t), d.z); d.o.scale.set(1, 1 + 0.9 * smooth(0.4, 1, d.t), 1); if (d.t >= 1) { d.falling = true; d.v = 0; } } } };
}
