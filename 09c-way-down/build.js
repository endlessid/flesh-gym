// The Flesh, 09C: the bit of house round each of the seven places. A slice about five by five metres with two floors: the end
// of the lane in the granary, and the cellar under it.
//
// x runs along the lane, the way she walks: left to right in the cutaway. z runs across it, toward whoever looks at the cutaway.
// y is up from the granary floor. The cutaway saws through everything at z = cut. So most pieces go into one of three groups:
//   both    behind the saw, always there
//   whole   as she sees it: pieces in front of the saw, and pieces that cross it in one length
//   half    only in the cutaway: the same crossing pieces, sawn off
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../09-shared/metrics.js';
import { bag, woods, stoneBox, layStone } from '../09-shared/house.js';
import { stones, granite } from '../09-shared/cellar.js';
export { THREE, M, stones, stoneBox, layStone, bag, woods };

export const H = M.house, CELLAR = H.cellarFloor, UNDER = -(H.plankThick + H.joistDeep);   // cellar floor, and the underside of the joists
export const BEAM = H.height - 0.11;                                                        // underside of the tie beams, as house.js lays them
export const SLICE = { x0: -2.5, x1: 2.5, z0: -2.0, z1: 2.0 };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export { rng };

let earthM = null;
// the ground the cellar is dug into: only ever seen sawn through
export const earth = () => { if (earthM) return earthM; earthM = granite().clone(); earthM.color.set(0xffc896); earthM.roughness = 1; return earthM; };

export function createSite({ cut = 0.30, seed = 5 } = {}) {
  const group = new THREE.Group(), part = { both: new THREE.Group(), whole: new THREE.Group(), half: new THREE.Group() }; group.add(part.both, part.whole, part.half);
  const bags = new Map(), r = rng(seed * 977), into = (where, name) => { const k = `${where} ${name}`; if (!bags.has(k)) bags.set(k, bag(woods()[name], seed * 31 + bags.size)); return bags.get(k); };
  const mid = p => (p[0] + p[1]) / 2, len = p => p[1] - p[0];
  // one timber filling the box x, y, z; its grain runs along `axis`
  const lay = (b, axis, x, y, z, o) => axis === 'x' ? b.beam([x[0], mid(y), mid(z)], [x[1], mid(y), mid(z)], len(z), len(y), { face: [0, 1, 0], ...o }) : axis === 'z' ? b.beam([mid(x), mid(y), z[0]], [mid(x), mid(y), z[1]], len(x), len(y), { face: [0, 1, 0], ...o }) : b.beam([mid(x), y[0], mid(z)], [mid(x), y[1], mid(z)], len(x), len(z), { face: [0, 0, 1], ...o });
  const site = {
    group, part, cut, r, when: [],
    // things that are there only on some moments (night, morning, back), or in one view (userData.view)
    put(moments, ...objects) { for (const o of objects) { if (moments) o.userData.when = moments; site.when.push(o); part.both.add(o); } return site; },
    // a thin layer on the floor, made twice: make(z, holes) gets how far it reaches and what to leave out. bay: as in floor()
    layer(moments, z, holes, bay, make) { for (const w of ['whole', 'half']) { const o = new THREE.Group(); o.userData.sawn = w === 'half'; o.userData.make = () => w === 'whole' ? make(z, holes) : make([z[0], Math.min(z[1], cut)], [...holes, ...(bay ? [{ x0: bay[0], x1: bay[1], z0: holes.length ? Math.max(...holes.map(h => h.z1)) - 0.03 : 0, z1: 9 }] : [])]); if (moments) o.userData.when = moments; site.when.push(o); part[w].add(o); } return site; },
    // kind: log plank beam old. front: leave it out of the cutaway even though it lies behind the saw
    wood(kind, axis, x, y, z, { front = false, rough = 0.004, shade = 0.80 + 0.30 * r(), at = cut } = {}) {
      const o = { rough, shade };
      if (front || z[0] >= at - 1e-4) lay(into('whole', kind), axis, x, y, z, o);
      else if (z[1] <= at + 1e-4) lay(into('both', kind), axis, x, y, z, o);
      else { lay(into('whole', kind), axis, x, y, z, o); lay(into('half', kind), axis, x, y, [z[0], at], o); }
      return site;
    },
    // a timber that lies any way it likes, always there unless told otherwise
    beam(kind, a, b, w, d, o = {}, where = 'both') { into(where, kind).beam(a, b, w, d, o); return site; },
    stone(x, y, z, mat = stones().wall, { front = false, at = cut, where = null } = {}) {
      const put = (w, q) => part[w].add(stoneBox([x[0], y[0], q[0]], [x[1], y[1], q[1]], mat));
      if (where) put(where, z); else if (front || z[0] >= at - 1e-4) put('whole', z); else if (z[1] <= at + 1e-4) put('both', z); else { put('whole', z); put('half', [z[0], at]); } return site;
    },
    add(where, ...objects) { part[where].add(...objects); return site; },

    // The granary floor: boards along x on joists along z. holes: [{ x0, x1, z0, z1 }] with their long sides on a joint between two
    // boards. bay: [x0, x1], where the cutaway leaves the floor open toward the viewer, so that one can look into the hole.
    // torn: beyond this x the floor is broken away, because the growth came up there
    floor({ x = [SLICE.x0, SLICE.x1], z = [SLICE.z0, SLICE.z1], holes = [], bay = null, torn = null, joists = [], width = H.plank, joints = null } = {}) {
      let zs = joints ? [...joints] : holes.length ? [...new Set(holes.flatMap(h => [h.z0, h.z1]))].sort((a, b) => a - b) : [0.10];
      zs = zs.flatMap((v, i) => { const n = i ? Math.max(1, Math.round((v - zs[i - 1]) / width)) : 1; return i ? Array.from({ length: n }, (_, k) => zs[i - 1] + (v - zs[i - 1]) * (k + 1) / n) : [v]; });
      while (zs[0] > z[0] + 0.02) zs.unshift(zs[0] - width < z[0] + 0.08 ? z[0] : zs[0] - width); while (zs[zs.length - 1] < z[1] - 0.02) zs.push(zs[zs.length - 1] + width > z[1] - 0.08 ? z[1] : zs[zs.length - 1] + width);
      const y = [-H.plankThick, 0], front = holes.length ? Math.max(...holes.map(h => h.z1)) : null;
      for (let i = 0; i < zs.length - 1; i++) {
        const a = zs[i] + 0.004, b = zs[i + 1] - 0.004, m = (a + b) / 2, end = torn == null ? x[1] : Math.min(x[1], torn + 0.26 * (r() - 0.35)), butt = x[0] + (x[1] - x[0]) * (0.16 + 0.22 * r()) + (i % 2 ? 0 : 0.45);
        let runs = [[x[0], butt - 0.003], [butt + 0.003, end]]; for (const h of holes) if (m > h.z0 && m < h.z1) runs = runs.flatMap(([p, q]) => h.x1 <= p || h.x0 >= q ? [[p, q]] : [[p, h.x0], [h.x1, q]].filter(([s, t]) => t - s > 0.03));
        const s = 0.82 + 0.28 * r();
        for (const [p, q] of runs) { if (bay && front != null && a >= front - 0.02 && a < cut) { const cutUp = [[p, Math.min(q, bay[0]), false], [Math.max(p, bay[0]), Math.min(q, bay[1]), true], [Math.max(p, bay[1]), q, false]]; site.wood('plank', 'x', [p, q], y, [a, b], { shade: s, front: true }); for (const [u, v, f] of cutUp) if (v - u > 0.03 && !f) lay(into('half', 'plank'), 'x', [u, v], y, [a, Math.min(b, cut)], { rough: 0.004, shade: s }); } else site.wood('plank', 'x', [p, q], y, [a, b], { shade: s }); }
      }
      for (const j of joists) { let runs = [[z[0], z[1]]]; for (const h of holes) if (j > h.x0 - 0.10 && j < h.x1 + 0.10) runs = runs.flatMap(([p, q]) => h.z1 <= p || h.z0 >= q ? [[p, q]] : [[p, h.z0], [h.z1, q]]); for (const [p, q] of runs) site.wood('beam', 'z', [j - H.joist / 2, j + H.joist / 2], [UNDER, -H.plankThick], [p, q], { rough: 0.008, front: bay ? p >= (front ?? 9) - 0.01 && j > bay[0] && j < bay[1] : false }); }
      return site;
    },
    // A wall of squared logs. axis 'x': along the lane, on her left, its face at z = at. axis 'z': across the end, its face at x = at
    logs({ axis = 'x', at, from, to, y0 = UNDER, y1 = H.height + 0.05, gap = 0.012, dark = null, skip = null }) {
      const t = H.log; for (let i = 0, y = y0; y < y1 - 0.05; i++, y += t) { if (skip?.(i, y)) continue; const k = (0.84 + 0.26 * r()) * (dark ? dark(y + t / 2) : 1), yy = [y + gap / 2, y + t - gap / 2], e = 0.05 * r(); axis === 'x' ? site.wood('log', 'x', [from - e, to + e], yy, [at - t * 0.96, at - 0.008 * r()], { rough: 0.007, shade: k }) : site.wood('log', 'z', [at + 0.008 * r(), at + t * 0.96], yy, [from, to], { rough: 0.007, shade: k }); }
      return site;
    },
    // tie beams across the lane, and boards of a loft on them if wanted
    ties(xs, { z = [SLICE.z0, SLICE.z1], loft = null, at = cut } = {}) { for (const x of xs) site.wood('beam', 'z', [x - 0.12, x + 0.12], [BEAM, BEAM + 0.26], z, { rough: 0.010, at }); if (loft) for (let q = z[0]; q < z[1] - 0.05; q += 0.32) site.wood('plank', 'x', loft, [BEAM + 0.26, BEAM + 0.31], [q + 0.004, Math.min(z[1], q + 0.316)]); return site; },
    // The cellar under it: flags, a back wall and an end wall of field stone, and the ground it is dug into. back, end: where the faces are
    cellar({ x = [SLICE.x0, SLICE.x1], z = [SLICE.z0, SLICE.z1], back = SLICE.z0, end = SLICE.x1, thick = 0.5, right = true, ground = true } = {}) {
      const top = UNDER - 0.02, deep = CELLAR - 0.42, flags = (zz, w) => { const g = new THREE.PlaneGeometry(x[1] - x[0], zz[1] - zz[0]); g.rotateX(-Math.PI / 2); g.translate(mid(x), CELLAR, mid(zz)); part[w].add(layStone(g, stones().flags, false)); };
      flags([back, z[1]], 'whole'); flags([back, cut], 'half'); if (back != null) site.stone([x[0], right ? end + thick : end], [CELLAR, top], [back - thick, back], stones().wall);
      if (right) site.stone([end, end + thick], [CELLAR, top], [back, z[1]], stones().wall);
      if (ground) { const e = earth(); site.stone([x[0], end + thick + 0.55], [deep, CELLAR - 0.006], [back - thick, cut], e, { where: 'half' }); if (right) site.stone([end + thick, end + thick + 0.55], [CELLAR - 0.006, -0.52], [back - thick, cut], e, { where: 'half' }); }
      return site;
    },
    done() { for (const [k, b] of bags) if (!b.empty) part[k.split(' ')[0]].add(b.mesh()); bags.clear(); return site; },
    // sawn: the cutaway
    show(sawn) { part.whole.visible = !sawn; part.half.visible = sawn; },
  };
  return site;
}
