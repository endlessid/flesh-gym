// The Flesh, 06B: the solid world.
//
// Walls, posts and props are axis-aligned boxes in metres. The growth is a field (growth.js):
// one distance, asked anywhere. The body, the camera, the fire and the blade all ask both here,
// so what blocks you is always what you see.
import { METRICS as M } from '../06-shared/metrics.js';
import { boxDist } from './field.js';

const AXES = ['x', 'y', 'z'];
const COMPASS = [0, 4, 8, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15];      // sixteenths of a turn: the four straight ways first
const HEAD = M.character.radius - M.character.squeezeRadius;                 // the head is this much slimmer than the shoulders
const CFG = { stride: 0.8, near: 0.004, tall: 0.3 };                         // ray step as a share of the distance; what counts as touching; spacing of the samples up a body

export function createWorld() {
  const boxes = [];
  const world = {
    boxes,
    field: null,       // the growth: { live(x, y, z) } gives the distance to it, negative inside
    bounds: null,      // { x0, x1, z0, z1 }: the floor of the room, set by the room
    spots: [],         // places where E does something: { x, z, radius, prompt, say, use, keep }

    // Add a box. Tags: body (stops the character), hit (stops fire and blade),
    // cam (stops the camera), keep (belongs to the room, survives a variant switch).
    add(b) {
      const box = { body: true, hit: true, cam: true, keep: false, off: false, kind: 'prop', name: '', ...b };
      boxes.push(box);
      return box;
    },
    // Drop everything a variant placed; with all = true drop the room too.
    clear(all = false) {
      for (let i = boxes.length - 1; i >= 0; i--) if (all || !boxes[i].keep) boxes.splice(i, 1);
      world.spots = world.spots.filter(s => !all && s.keep); world.field = null;
    },

    // The height of the ground at (x, z) for feet near y: low boxes and thin growth are walked over.
    // Returns null where the growth is too thick to step onto.
    ground(x, z, y) {
      let floor = 0; const step = M.character.step;
      for (const b of boxes) if (b.body && !b.off && b.y1 <= y + step && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) floor = Math.max(floor, b.y1);
      const f = world.field;
      if (f && f.live(x, 0.02, z) < 0) {
        let h = floor + step;
        if (f.live(x, h, z) < 0) return null;
        for (let n = 0; n < 8; n++) { const d = f.live(x, h, z); if (d < 0.01 || h <= floor) break; h -= Math.max(d * 0.85, 0.01); }
        floor = Math.max(floor, h);
      }
      return floor;
    },
    // Clearance: how far a body of height h, standing at (x, z) with its feet at y, is from anything
    // solid at its sides. Everything about where she can go is decided on this one number.
    clear(x, z, y, h) {
      const B = world.bounds, step = M.character.step;
      let c = B ? Math.min(x - B.x0, B.x1 - x, z - B.z0, B.z1 - z) : 9;
      for (const b of boxes) {
        if (!b.body || b.off || b.y1 <= y + step || b.y0 >= y + h) continue;
        const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1), d = dx * dx + dz * dz;
        if (d < c * c || c < 0) c = d === 0 ? Math.min(c, -Math.min(x - b.x0, b.x1 - x, z - b.z0, b.z1 - z)) : Math.min(c, Math.sqrt(d));
      }
      const f = world.field;
      if (f && c > -0.05) {
        const lo = step, hi = h - M.character.squeezeRadius, n = Math.max(1, Math.round((hi - lo) / CFG.tall));
        for (let i = 0; i <= n; i++) c = Math.min(c, f.live(x, y + lo + (hi - lo) * i / n, z) + (i === n ? HEAD : 0));
      }
      return c;
    },
    // How wide is the way through at (x, z)? The narrower of the free widths along x and along z.
    width(x, z, y, h) {
      const reach = 0.7, march = (dx, dz) => { let t = 0; for (let n = 0; n < 12 && t < reach; n++) { const c = world.clear(x + dx * t, z + dz * t, y, h); if (c < 0.012) break; t += c; } return Math.min(t, reach); };
      return Math.min(march(1, 0) + march(-1, 0), march(0, 1) + march(0, -1));
    },

    // The free stretch through point p along one axis: [from, to], among boxes only. Used to measure the room.
    span(axis, p, range = {}, only = b => b.body) {
      let lo = -Infinity, hi = Infinity;
      for (const b of boxes) {
        if (b.off || !only(b)) continue;
        let beside = false;
        for (const o of AXES) {
          if (o === axis) continue;
          const [from, to] = range[o] || [p[o], p[o]];
          if (b[o + '0'] >= to || b[o + '1'] <= from) beside = true;
        }
        if (beside) continue;
        if (b[axis + '1'] <= p[axis]) lo = Math.max(lo, b[axis + '1']);
        else if (b[axis + '0'] >= p[axis]) hi = Math.min(hi, b[axis + '0']);
        else return [p[axis], p[axis]];                    // p is inside a box
      }
      return [lo, hi];
    },

    // The first thing a ray meets within len: { t, box } for a box, { t, growth: true } for the growth, or null.
    // `pad` makes it a thick ray: the camera uses it to keep its distance from surfaces.
    // o and d are { x, y, z }, d is a unit vector.
    ray(o, d, len, pad = 0, only = b => b.hit) {
      let best = null;
      for (const b of boxes) {
        if (b.off || !only(b)) continue;
        let t0 = 0, t1 = len;
        for (const a of AXES) {
          const lo = b[a + '0'] - pad, hi = b[a + '1'] + pad;
          if (Math.abs(d[a]) < 1e-9) { if (o[a] <= lo || o[a] >= hi) { t0 = Infinity; break; } continue; }
          let ta = (lo - o[a]) / d[a], tb = (hi - o[a]) / d[a];
          if (ta > tb) [ta, tb] = [tb, ta];
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
          if (t0 > t1) { t0 = Infinity; break; }
        }
        if (t0 < Infinity && (!best || t0 < best.t)) best = { t: t0, box: b };
      }
      if (world.field) {
        const far = best ? best.t : len;
        for (let t = 0, n = 0; t < far && n < 90; n++) {
          const c = world.field.live(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t) - pad;
          if (c < CFG.near) return { t, growth: true };
          t += Math.max(c * CFG.stride, 0.006);
        }
      }
      return best;
    },

    // The nearest solid thing to a point: { d, box } or { d, growth: true }. d is 0 or less inside it.
    nearest(x, y, z, only = b => b.hit) {
      let best = { box: null, d: Infinity };
      for (const b of boxes) { if (b.off || !only(b)) continue; const d = boxDist(b, x, y, z); if (d < best.d) best = { box: b, d }; }
      if (world.field) { const d = world.field.live(x, y, z); if (d < best.d) best = { d, growth: true }; }
      return best;
    },
    // The nearest place to (x, z) where ok(x, z) is true, searching outward in rings.
    free(x, z, ok, reach = 4) {
      if (ok(x, z)) return [x, z];
      for (let d = 0.05; d <= reach; d += 0.05) for (const i of COMPASS) {
        const a = i / 16 * Math.PI * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
        if (ok(px, pz)) return [px, pz];
      }
      return null;
    },
  };
  return world;
}
