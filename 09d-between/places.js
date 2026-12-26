// The Flesh, 09D: eight ways to put something between her and the boy. In every one the edges of the gap are stone or heavy timber,
// the growth has been scarred so often that fire no longer opens it, and one stiff piece can shut the gap for good.
//
// Her side is at z > 0, his behind it. Every place: build() gives { group, part, shut }, field(x, y, z) the growth, negative inside.
import * as THREE from '../vendor/three.module.js';
import { stoneRoom, stoneWall, rect, arch, logRow, post, millstone, stoneBox, granite, layStone, stones } from '../09-shared/cellar.js';
import { bag, woods } from '../09-shared/house.js';
import { ball, block, trunk, cover, smin, smax, clamp, ramp, sin, len2, relief, drift, steps } from '../09-shared/body.js';
const lerp = (a, b, k) => a + (b - a) * k;
import * as props from '../09-shared/props.js';

// the cellar: a vaulted passage. X: half its width
export const X = 1.6, HIGH = 2.5, VAULT = 0.8, LONG = 6.4;
export const vaultAt = (x, high = HIGH, floor = 0) => floor + high - VAULT + VAULT * Math.sqrt(Math.max(0, 1 - (x / X) * (x / X)));
const roomDist = (x, y, high = HIGH, floor = 0) => Math.min(X - Math.abs(x), (vaultAt(x, high, floor) - y) * 0.85);     // to the nearest wall or the vault
const d3 = [0, 0, 0];
// calm: from this height up the skin lies flatter. A ceiling with deep wet folds looks like the roof of a mouth
export const skinned = (shape, amount = 0.5, step = 0.028, calm = 1.85) => (x, y, z) => { const k = 1 - 0.72 * ramp(calm - 0.25, calm + 0.15, y); drift(x, y, z, d3); return shape(x + d3[0] * 0.45 * k, y + d3[1] * 0.35 * k, z + d3[2] * 0.45 * k) - relief(x, y, z) * amount * k - steps(y, x, z, 0.55, step); };
const box2 = (a, b, [ca, cb], [ha, hb], r = 0.03) => { a += 0.030 * sin(3.7 * b + 1.3 * ca) + 0.022 * sin(11.3 * b + 2); b += 0.030 * sin(2.6 * a + 2.2 * cb) + 0.022 * sin(9.7 * a + 1) + 0.010 * sin(23 * a); const p = Math.abs(a - ca) - ha + r, q = Math.abs(b - cb) - hb + r; return (p > 0 && q > 0 ? len2(p, q) : Math.max(p, q)) - r; };
// the lining of her passage: nothing by the door, an arm deep at the far end
const lining = (x, y, z, { deep = 0.42, from = 4.9, high = HIGH, floor = 0 } = {}) => smax(roomDist(x, y, high, floor) - 0.05 - deep * ramp(from - 0.3, 0.3, z) * (0.75 + 0.25 * sin(1.7 * z + 2.1 * y)), z - from + 0.5 * sin(1.9 * y + 1.3 * x), 0.25);
// what covers the front of the wall between them, `thick` deep, except where stone and timber show
const front = (x, y, z, thick, bare, k = 0.07) => smax(z - thick, -bare, k);
const cellLining = (x, y, z, { floor = 0, high = HIGH, deep = 0.34, back = -3.3, full = -2.15 } = {}) => Math.min(roomDist(x, y, high, floor) - deep - 0.10 * sin(2.3 * y + 1.1 * z), z - full - 0.08 * sin(2.1 * x + 1.7 * y));
// the same with straight edges, for the gaps themselves
const hard2 = (a, b, [ca, cb], [ha, hb]) => Math.max(Math.abs(a - ca) - ha, Math.abs(b - cb) - hb);
const free = (x, y, z, [cx, cy, cz], [rx, ry, rz]) => (Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2) - 1) * Math.min(rx, ry, rz);      // room kept clear: negative in it
const floorRim = (x, y, z, wide = 0.34) => cover(y, X - 0.02 - Math.abs(x) > 0 ? wide - (X - Math.abs(x)) > 0 ? -(wide - (X - Math.abs(x))) : (X - Math.abs(x)) - wide : -0.3, 0.16);
const own = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
const passage = (over = {}) => stoneRoom({ x0: -X, x1: X, z0: 0, z1: LONG, h: HIGH, vault: VAULT, open: 'bf', ...over });
// the parts of a place, by name, so that a cutaway can leave some out
const kit = () => { const group = new THREE.Group(), part = {}; return { group, part, put(name, ...o) { if (!part[name]) { part[name] = new THREE.Group(); group.add(part[name]); } part[name].add(...o); return o[0]; }, room(name, r) { for (const [k, p] of Object.entries(r.part)) { const n = `${name} ${k}`; part[n] = part[n] || new THREE.Group(); group.add(part[n]); part[n].add(p); } } }; };
const small = (a, b, face, k = 1) => (a - b) * face * k;

// a trunk from a to b, both in one upright plane, squared only here and there: round enough that one sees how thick it is
function oak(a, b, r, seed) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), g = new THREE.CylinderGeometry(r, r, l, 14, 16, false), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = Math.atan2(p.getZ(i), p.getX(i)), q = Math.hypot(p.getX(i), p.getZ(i)) < 0.01 ? 0 : 1, k = 1 + q * (0.030 * Math.sin(3 * t + 1.7 * y + seed) + 0.022 * Math.sin(7 * y + 2 * t) - 0.07 * Math.max(0, Math.cos(2 * t + 0.3)) ** 6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * l * 0.8); } g.computeVertexNormals(); const o = bag(woods().beam, seed); o.any(g, new THREE.Matrix4().makeRotationZ(Math.atan2(dy, dx) - Math.PI / 2).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]), 0.95); return o.mesh(); }
// a paler stone for what people have cut, so that it stands out from grown rock
let pale = null; const cutStone = () => { if (!pale) { pale = granite().clone(); pale.color.set(0xe2d3bb); } return pale; };
// a dressed block lying on something that leans
const blockOn = ([x, y, z], [w, h, d], tilt, mat = granite()) => { const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + 0.012 * Math.sin(p.getY(i) * 17 + x * 9), p.getY(i) + 0.012 * Math.sin(p.getX(i) * 13 + y * 7), p.getZ(i) + 0.010 * Math.sin(p.getX(i) * 11 + p.getY(i) * 9)); const o = layStone(g, mat); o.position.set(x, y, z); o.rotation.z = tilt; return o; };

export const PLACES = [
  // ================================================================ across a trough
  {
    id: 'hatch', name: 'Across a trough', where: 'He is on the other side of a wall',
    idea: 'Between the two rooms stands the salting trough, cut from one stone, so that one could work at it from both sides. A second block has been set on it and walled in at both ends. The growth has come in from the left and over the top.',
    gap: 'One gap between the block and the lintel, 30 cm high, at the height of his face', push: 'Everything that is not growth is stone as thick as her arm is long, and the trough weighs three tonnes. Dust.', shutText: 'A flat piece of it slides across the stone from the left.',
    good: 'The calmest picture, and the best place to talk: like two people at a counter. No timber in it, so there is nothing to burn or to kick in.', bad: 'She sees no more of him than his head and his hands, and an opening in a wall is the most ordinary of the eight.', cost: 'Small. A trough and one block. The rest is the kit.',
    boy: { at: [0.20, 0.26, -1.12], yaw: 1.85, hit: [0.84, 1.18, -1.32] }, her: { at: [-0.46, 0, 1.02], yaw: Math.PI - 0.16, lean: 0.10 },
    views: { come: [[0.40, 1.74, 3.70], [0.10, 1.22, -0.8]], talk: [[0.42, 1.60, 1.55], [0.14, 1.34, -1.2]], side: [[8.2, 3.0, 2.2], [0, 1.05, -0.4]] },
    size: [[[0.74, 1.32, 0.10], [0.74, 1.62, 0.10], '0.30 m'], [[-0.60, 1.72, 0.12], [0.95, 1.72, 0.12], '1.55 m']], box: { x0: -1.72, x1: 1.72, y0: -0.05, y1: 2.62, z0: -3.12, z1: 5.3 },
    build() {
      const k = kit(); k.room('hers', passage()); k.room('his', stoneRoom({ x0: -X, x1: X, z0: -3.0, z1: -0.46, y: 0.26, h: HIGH - 0.26, vault: VAULT, open: 'f' }));
      k.put('wall', stoneWall({ from: -0.46, to: 0, outline: { a0: -X, a1: X, y0: 0, y1: HIGH, vault: VAULT }, holes: [rect(-0.95, 0.95, 0.02, 1.80)] })); k.put('stone', stoneBox([-0.95, 0, -0.42], [0.95, 0.64, 0.24], granite()), stoneBox([-1.22, 1.62, -0.42], [1.22, 1.98, 0.07], granite())); k.put('beam', stoneBox([-1.00, 0.62, -0.44], [1.00, 1.32, 0.07], cutStone())); return { ...k };
    },
    field: skinned((x, y, z) => {
      const bare = Math.min(box2(x, y, [0.52, 1.02], [1.08, 0.98]), hard2(x, y, [0.18, 1.13], [0.77, 0.50])), thick = 0.24 + 0.26 * ramp(-0.5, -1.4, x) + 0.10 * ramp(1.0, 0.2, y) + 0.14 * ramp(1.95, 2.4, y);
      let a = z > -0.20 ? smin(front(x, y, z, thick, bare), smax(lining(x, y, z), (x > 0 ? 0.55 : -9) - y + (x > 0 ? 1.35 * ramp(0.2, 1.4, z) * ramp(4.8, 3.6, z) - 0.2 : 0), 0.3), 0.35) : 9; a = Math.min(a, smax(hard2(x, y, [-0.80, 1.13], [0.17, 0.48]), Math.max(z - 0.05, -0.40 - z), 0.03));
      const b = z < -0.30 ? Math.max(smin(smin(cellLining(x, y, z, { floor: 0.26, high: HIGH - 0.26, back: -3.0 }), trunk(x, y, z, [1.20, 0.2, -1.62], [1.06, 2.5, -1.85], 0.58, 0.72), 0.4), cover(y - 0.26, len2((x - 1.0) / 1.0, (z + 1.7) / 0.9) - 1.12, 0.13), 0.35), z + 0.45, -free(x, y, z, [0.10, 1.2, -1.02], [0.94, 1.35, 0.70])) : 9; return Math.min(a, b);
    }, 0.42),
    shutBy: [{ kind: 'slab', at: [0.04, 1.50, 0.17], s: [1.02, 0.42, 0.10], from: [-2.4, 0, 0] }],
  },
  // ================================================================ past a millstone
  {
    id: 'stone', name: 'Past a millstone', where: 'He is behind a doorway that was blocked on purpose',
    idea: 'To shut the thing in, the farmer rolled an old millstone in front of the inner doorway and set two cornerstones against it. The growth has since closed round all three. One corner under the lintel is still open.',
    gap: 'A corner between a lintel, a door post and the round of the stone, 35 cm at its widest', push: 'A push from her side only seats the stone harder. It weighs more than a tonne.', shutText: 'The stone rolls on by a hand, and the growth behind it fills the corner.',
    good: 'It tells what people have already done, and that it was the wrong thing. The shape is unlike anything else in the house.', bad: 'She could ask why nobody rolls it back. One has to see how deep it is grown in.', cost: 'Small to medium. The stone is one good prop, and the same quarry serves for the hand mill upstairs.',
    boy: { at: [0.26, 0.42, -1.42], yaw: 2.0, hit: [0.84, 1.22, -1.80] }, her: { at: [-0.52, 0, 1.32], yaw: Math.PI - 0.32, lean: 0.06 },
    views: { come: [[0.66, 1.80, 3.85], [0.14, 1.22, -0.6]], talk: [[0.30, 1.72, 1.92], [0.24, 1.40, -1.3]], side: [[8.2, 3.0, 2.2], [0, 1.05, -0.4]] },
    size: [[[0.376, 1.353, 0.38], [0.529, 1.668, 0.38], '0.35 m']], box: { x0: -1.72, x1: 1.72, y0: -0.05, y1: 2.62, z0: -3.42, z1: 5.3 },
    build() {
      const k = kit(); k.room('hers', passage()); k.room('his', stoneRoom({ x0: -X, x1: X, z0: -3.3, z1: -0.65, y: 0.42, h: HIGH - 0.42, vault: VAULT, open: 'f' }));
      k.put('wall', stoneWall({ from: -0.65, to: 0, outline: { a0: -X, a1: X, y0: 0, y1: HIGH, vault: VAULT }, holes: [rect(-0.80, 0.80, 0.02, 2.10)] })); k.put('stone', stoneBox([-0.82, 0, -0.63], [-0.55, 1.75, 0.05], granite()), stoneBox([0.55, 0, -0.63], [0.82, 1.75, 0.05], granite()), stoneBox([-1.02, 1.75, -0.63], [1.02, 2.14, 0.07], granite()), stoneBox([-0.55, 0, -0.65], [0.55, 0.42, 0.0], granite()));
      const m = millstone({ r: 0.76, t: 0.28 }); m.position.set(-0.10, 0.775, 0.215); const roll = k.put('mill', m); k.put('blocks', blockOn([-0.74, 0.27, 0.56], [0.62, 0.54, 0.50], 0.03), blockOn([0.62, 0.22, 0.60], [0.56, 0.44, 0.46], -0.04)); return { ...k, moves: { roll } };
    },
    field: skinned((x, y, z) => {
      const disc = len2(x - 0.06, y - 0.80) - 0.62, bare = Math.min(disc, hard2(x, y, [0.42, 1.10], [0.20, 0.30]), box2(x, y, [0.20, 1.55], [0.38, 0.30]), box2(x, y, [0.34, 1.94], [0.62, 0.17]), box2(x, y, [0.67, 1.40], [0.16, 0.48])), thick = 0.34 + 0.24 * ramp(-0.1, -0.9, x) + 0.10 * ramp(0.8, 0.2, y) + 0.08 * ramp(0.7, 1.4, x);
      let a = z > -0.05 ? smin(front(x, y, z, thick, bare, 0.09), lining(x, y, z), 0.35) : 9; a = Math.min(a, smax(Math.max(Math.abs(x + 0.30) - 0.27, Math.abs(y - 1.6) - 0.17), Math.max(-0.58 - z, z - 0.40), 0.03));
      const b = z < -0.45 ? Math.max(smin(smin(cellLining(x, y, z, { floor: 0.42, high: HIGH - 0.42 }), trunk(x, y, z, [1.12, 0.3, -2.0], [1.0, 2.5, -2.3], 0.56, 0.70), 0.4), cover(y - 0.42, len2((x - 0.9) / 1.0, (z + 2.1) / 0.9) - 1.1, 0.13), 0.35), z + 0.62, -free(x, y, z, [0.10, 1.35, -1.25], [0.90, 1.25, 0.72])) : 9; return Math.min(a, b);
    }, 0.42),
    shutBy: [{ kind: 'move', what: 'roll', by: [0.24, 0, 0], turn: [0, 0, -0.32] }, { kind: 'slab', at: [0.12, 1.50, -0.16], s: [0.56, 0.30, 0.10], from: [-1.4, 0, 0] }],
  },
  // ================================================================ between beam and rock
  {
    id: 'slant', name: 'Under a fallen pillar', where: 'He is behind what came down',
    idea: 'The cellar was dug round a rock that nobody could move. The stone pillar beside it has come down on it, and the wall it carried lies on top. Between rock and pillar there is a slanting band of air.',
    gap: '26 cm between rock and pillar, a metre and a half long, rising from her waist to her eyes', push: 'The rock is part of the hill. The pillar weighs more than a tonne, and the wall lies on it, stone for stone.', shutText: 'The growth lets go of the pillar, and it drops on the rock.',
    good: 'The most dramatic. The slant fits a body that swings a hatchet: his face high, his hands low.', bad: 'Wreckage invites the player to look for a way through, and it has to be plain that there is none.', cost: 'Medium. The rock and the pillar are two large one-off pieces.',
    boy: { at: [0.10, 0.34, -1.14], yaw: 2.0, hit: [0.74, 1.26, -1.44] }, her: { at: [-0.62, 0, 1.12], yaw: Math.PI - 0.25, lean: 0.16 },
    views: { come: [[0.45, 1.78, 3.80], [0.08, 1.22, -0.6]], talk: [[0.16, 1.72, 1.55], [0.14, 1.18, -1.3]], side: [[8.2, 3.0, 2.2], [0, 1.05, -0.4]] },
    size: [[[0.02, 1.32, 0.02], [-0.11, 1.545, 0.02], '0.26 m']], box: { x0: -1.72, x1: 1.72, y0: -0.05, y1: 2.62, z0: -3.42, z1: 5.3 },
    build() {
      const k = kit(); k.room('hers', passage()); k.room('his', stoneRoom({ x0: -X, x1: X, z0: -3.3, z1: -0.6, y: 0.34, h: HIGH - 0.34, vault: VAULT, open: 'f' }));
      k.put('wall', stoneWall({ from: -0.62, to: 0, outline: { a0: -X, a1: X, y0: 0, y1: HIGH, vault: VAULT }, holes: [[[-1.45, 0.02], [1.45, 0.02], [1.45, 1.70], [1.05, 2.24], [-0.60, 2.24], [-1.45, 1.55]]] }));
      const s = new THREE.Shape(); [[-1.42, 0.0], [1.50, 0.0], [1.50, 1.98], [1.02, 1.89], [0.22, 1.43], [-0.52, 1.00], [-1.02, 0.66], [-1.42, 0.30]].forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.40, bevelEnabled: true, bevelSize: 0.0, bevelThickness: 0.16, bevelSegments: 3, bevelOffset: -0.02 }); g.translate(0, 0, -0.50); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 5.1 + z * 7) * Math.sin(y * 4.3 + 1) * 0.028; p.setXYZ(i, x + n, y - Math.abs(n) * 0.7, z + n * 1.6 + (z > -0.3 ? 0.05 * Math.sin(x * 2.3 + y * 3) : 0)); } } k.put('stone', layStone(g, granite()));
      const c = [-0.023, 1.80], u = [0.8625, 0.506], at = t => [c[0] + u[0] * t, c[1] + u[1] * t], beam = new THREE.Group(); { const M = at(-0.16), g2 = new THREE.BoxGeometry(3.52, 0.37, 0.40, 10, 2, 2), p2 = g2.attributes.position; for (let i = 0; i < p2.count; i++) { const x = p2.getX(i); p2.setXYZ(i, x, p2.getY(i) + 0.010 * Math.sin(x * 5) - 0.018 * (Math.abs(Math.sin(x * 2.3 + p2.getZ(i) * 4)) > 0.96 ? 1 : 0), p2.getZ(i) + 0.012 * Math.sin(x * 3.1 + p2.getY(i) * 9)); } const o2 = layStone(g2, cutStone()); o2.position.set(M[0], M[1], -0.23); o2.rotation.z = Math.atan2(u[1], u[0]); beam.add(o2); for (const [t, w, h, d, z] of [[-0.98, 0.60, 0.36, 0.50, -0.20], [-0.30, 0.68, 0.38, 0.54, -0.24], [0.42, 0.66, 0.36, 0.50, -0.18], [1.08, 0.58, 0.34, 0.50, -0.26]]) { const p = at(t), o = 0.17 + h / 2; beam.add(blockOn([p[0] - u[1] * o, p[1] + u[0] * o, z], [w, h, d], 0.53 + 0.04 * Math.sin(t * 9))); } } k.put('beam', beam); for (const [t, w] of [[-1.06, 0.36], [1.02, 0.34]]) { const m = at(t); k.put('stone', blockOn([m[0] + u[1] * 0.315, m[1] - u[0] * 0.315, -0.20], [w, 0.25, 0.36], 0.53, cutStone())); } return { ...k, moves: { beam } };
    },
    field: skinned((x, y, z) => {
      const u = 0.8625, v = 0.506, a0 = (x + 0.023) * u + (y - 1.80) * v, b0 = -(x + 0.023) * v + (y - 1.80) * u, bare = Math.min(hard2(a0, b0, [-0.02, -0.31], [0.86, 0.15]), box2(a0, b0, [0.62, -0.04], [1.50, 0.24]), box2(a0, b0, [0.62, 0.34], [0.95, 0.24]), box2(x, y, [0.62, 0.62], [1.12, 0.78]), box2(a0, b0, [0.30, -0.62], [1.12, 0.34])), thick = 0.20 + 0.28 * ramp(0.1, 1.0, b0) + 0.22 * ramp(0.5, 1.3, Math.abs(x)) + 0.14 * ramp(0.9, 0.1, y);
      let a = z > -0.10 ? smin(front(x, y, z, thick, bare, 0.08), lining(x, y, z), 0.35) : 9; 
      const b = z < -0.40 ? Math.max(smin(smin(cellLining(x, y, z, { floor: 0.34, high: HIGH - 0.34 }), trunk(x, y, z, [1.14, 0.0, -1.78], [0.98, 2.5, -2.05], 0.58, 0.72), 0.4), cover(y - 0.34, len2((x - 0.9) / 1.0, (z + 2.1) / 0.9) - 1.15, 0.13), 0.35), z + 0.60, -free(x, y, z, [0.02, 1.25, -1.2], [0.92, 1.35, 0.78])) : 9; return Math.min(a, b);
    }, 0.42),
    shutBy: [{ kind: 'move', what: 'beam', by: [0.13, -0.225, 0], turn: [0, 0, 0] }, { kind: 'slab', at: [-0.05, 1.42, -0.42], s: [0.95, 0.34, 0.07], from: [0, 1.4, 0], tilt: 0.53 }],
  },
  // ================================================================ nothing but distance
  {
    id: 'gulf', name: 'Across a pit', where: 'There is no wall. There is no floor either',
    idea: 'The floor has fallen in, and the growth has taken the pit under it. He is on the pier in the middle, which used to carry the house. Somebody put a ladder down there, and it has swallowed half of it.',
    gap: '3.4 m without a floor, two metres down, under a vault she can touch', push: 'There is nothing to push over. It would only throw him off the pier.', shutText: 'What hangs from the vault lets go and comes down between them like a curtain.',
    good: 'She sees all of him, all the time, from the first step. Nothing looks as if a kick would open it.', bad: 'The player will try to jump. They have to talk across a room, not face to face.', cost: 'Medium to large. Players will jump, so she needs an edge that stops her or a way back up. And what shuts it falls in full view.',
    boy: { at: [-0.02, 0.10, -3.18], yaw: 1.75, hit: [0.66, 0.98, -3.34] }, her: { at: [-0.45, 0, 1.38], yaw: Math.PI - 0.12, lean: 0.06 },
    views: { come: [[0.50, 2.02, 3.55], [0.02, 0.20, -1.9]], talk: [[0.42, 1.68, 1.95], [0.02, 0.78, -2.8]], side: [[9.2, 3.4, 0.6], [0, 0.1, -1.0]] },
    size: [[[-0.9, 0.12, 0.86], [-0.9, 0.12, -2.52], '3.4 m']], box: { x0: -1.72, x1: 1.72, y0: -2.45, y1: 2.62, z0: -4.85, z1: 5.3 }, floorAt: -2.4,
    build() {
      const k = kit(), w = stones().wall; k.room('hers', passage({ z0: 0.86, floor: true })); k.room('his', stoneRoom({ x0: -X, x1: X, z0: -4.7, z1: 0.86, y: 0, h: HIGH, vault: VAULT, open: 'f' })); delete k.part['his floor']?.removeFromParent();
      k.put('his left', stoneBox([-X - 0.45, -2.5, -4.7], [-X, 0.05, 0.86], w)); k.put('his right', stoneBox([X, -2.5, -4.7], [X + 0.45, 0.05, 0.86], w)); k.put('his back', stoneBox([-X, -2.5, -5.1], [X, 0.05, -4.7], w)); k.put('edge', stoneBox([-X, -2.5, 0.86], [X, -0.01, 1.2], w), stoneBox([-X, -0.14, 0.72], [X, 0.012, 1.02], granite())); { const g = new THREE.PlaneGeometry(2 * X, 5.6); g.rotateX(-Math.PI / 2); g.translate(0, -2.4, -1.9); k.put('bottom', layStone(g, stones().flags, false)); }
      k.put('pier', stoneBox([-0.92, -2.4, -4.0], [0.98, -0.06, -2.56], w), stoneBox([-1.0, -0.08, -4.06], [1.06, 0.10, -2.48], granite())); const l = props.ladder({ l: 3.1, w: 0.46, rungs: 10 }); l.rotation.set(0.30, 0, 0.06); l.position.set(0.86, -2.42, -0.02); k.put('ladder', l); const b = bag(woods().old, 61); b.beam([-1.1, 0.03, 1.9], [-0.92, -0.10, -0.05], 0.26, 0.055, { face: [0, 1, 0] }); b.beam([-0.62, 0.03, 1.7], [-0.52, -0.16, 0.25], 0.26, 0.055, { face: [0, 1, 0] }); k.put('ladder', b.mesh()); return { ...k };
    },
    field: skinned((x, y, z) => {
      const right = (x > 0 ? 1.55 : -9) - y, hers = z > 0.6 ? smax(smax(lining(x, y, z, { deep: 0.34 }), right, 0.3), 0.86 - z - 0.4, 0.2) : 9, fill = Math.max(y + 1.72 + 0.14 * sin(2.1 * x + 1.3 * z) - 0.75 * ramp(0.95, 1.6, Math.abs(x)) - 0.55 * ramp(0.2, 0.85, z) - 0.45 * ramp(-2.2, -2.7, z), z - 0.84);
      const hang = smax(vaultAt(x) * 0.35 + 1.24 - 0.30 * ramp(-0.4, -1.3, z) * ramp(-2.9, -2.2, z) + 0.04 * sin(2.4 * x + z) - y, Math.max(z - 1.1, -4.72 - z), 0.12), side = roomDist(x, y) - 0.26 - 0.10 * sin(1.9 * z + 2 * y); let walls = z < 1.0 ? smax(smax(side, z - 0.95, 0.2), z > -1.9 ? right + 0.5 * ramp(-0.6, -1.8, z) : -9, 0.3) : 9;
      walls = smax(walls, -1.45 - z, 0.25); const pier = Math.max(Math.abs(x - 0.03) - 0.98, Math.abs(z + 3.27) - 0.74, y - 0.10), t = block(x, y, z, [1.46, 0.1, -4.02], [1.00, 3.2, 0.86], { round: 0.07, turn: -0.16, tiltX: -0.06 });
      const body = smin(smin(smin(fill, walls, 0.35), hang, 0.35), z < -1.8 ? t : 9, 0.35); return Math.min(hers, Math.max(body, -free(x, y, z, [-0.02, 0.95, -3.05], [0.86, 1.05, 0.60]), y > -0.1 ? -pier : -9));
    }, 0.42),
    shutBy: [{ kind: 'slab', at: [0, 0.75, -2.05], s: [1.62, 1.75, 0.17], from: [0, 3.2, 0] }],
  },
  // ================================================================ under her feet
  {
    id: 'pit', name: 'Under her feet', where: 'He is one floor lower than she is',
    idea: 'The old cistern, dry for years, is covered with two slabs of stone, a foot thick. The growth has pushed one of them aside and holds it there. She walks on the lid, and he is under it.',
    gap: '30 cm wide at the step and narrower further in. His floor is 2.6 m down, so their hands cannot quite meet', push: 'A push presses the slabs into their bed. Each weighs four tonnes.', shutText: 'The growth lets go of the slab, and it slides home.',
    good: 'His light shines up through the floor and draws her in. No wall at all, and the cheapest way to shut it.', bad: 'From further off she sees his light, not him. To talk she has to kneel, and she sees him from above.', cost: 'Smallest. Two slabs of stone and a pit.',
    boy: { at: [-0.24, -2.62, -1.32], yaw: 1.50, hit: [0.46, -1.66, -1.26] }, her: { at: [-0.72, 0, 0.50], yaw: 2.35, kneel: true, look: [0, -0.8, -0.6], reach: true },
    step: 0.29, views: { come: [[0.34, 1.62, 3.72], [0.02, -0.42, -0.2]], talk: [[0.16, 1.62, 1.62], [-0.05, -1.30, -0.95]], side: [[8.6, 2.2, 2.0], [0, -0.55, -0.5]] },
    size: [[[-0.146, 0.03, 1.30], [0.154, 0.03, 1.30], '0.30 m']], box: { x0: -1.72, x1: 1.72, y0: -2.7, y1: 2.62, z0: -2.62, z1: 5.3 }, floorAt: -2.62,
    build() {
      const k = kit(), w = stones().wall; k.room('hers', passage({ z0: 1.4, y: -0.29, h: HIGH + 0.29 })); k.room('far', stoneRoom({ x0: -X, x1: X, z0: -2.3, z1: 1.4, h: HIGH, vault: VAULT, open: 'f' })); k.part['far floor'].removeFromParent(); delete k.part['far floor'];
      k.room('his', stoneRoom({ x0: -1.36, x1: 1.36, z0: -2.45, z1: 1.2, y: -2.62, h: 2.37, vault: 0, top: false })); const slab = (x0, x1) => { const g = new THREE.BoxGeometry(x1 - x0, 0.285, 3.86, 4, 2, 10), p2 = g.attributes.position; for (let i = 0; i < p2.count; i++) { const a = p2.getX(i), z = p2.getZ(i); p2.setXYZ(i, a + 0.010 * Math.sin(z * 4.1 + a), p2.getY(i) + 0.008 * Math.sin(z * 3 + a * 5), z + 0.014 * Math.sin(a * 6 + 1)); } return layStone(g, cutStone()); }; const l1 = slab(-X, -0.146), loose = new THREE.Group(), r1 = slab(-0.727, 0.727); l1.position.set((-X - 0.146) / 2, -0.143, -0.47); k.put('slab', l1); loose.add(r1); loose.position.set(0.805, -0.105, -0.25); loose.rotation.set(0, 0.045, -0.035, 'YXZ'); k.put('loose', loose); return { ...k, moves: { loose } };
    },
    field: skinned((x, y, z) => {
      const yy = z > 1.46 ? y + 0.29 : y, back = z + 2.3 - 0.42 - 0.35 * ramp(1.2, 0.2, y) - 0.25 * ramp(0.4, 1.4, x), up = Math.min(roomDist(x, y), 9) - 0.10 - 0.42 * ramp(3.6, -0.6, z) * (0.8 + 0.2 * sin(1.8 * z + 2 * y)), end = z - 4.3 + 0.5 * sin(1.9 * y + 1.3 * x);
      const path = Math.max(-1.18 - x, x - 0.72) + 0.12 * sin(1.7 * z), over = z > 1.45 ? 9 : cover(yy, -Math.min(path, Math.max(-1.05 - z, z - 4.4) < 0 ? 9 : 0.4), 0.20), slot = Math.max(Math.abs(x - 0.02) - 0.22, -1.22 - z); let a = yy > -0.15 ? smin(smin(smax(up, end, 0.3), back, 0.4), Math.max(over, end), 0.25) : 9; a = Math.max(a, -slot);
      const plug = Math.max(Math.abs(x) - 0.17, Math.abs(y + 0.12) - 0.17, z + 1.22, -2.38 - z), c = y < -0.12 ? smin(smin(Math.min(1.36 - Math.abs(x), z + 2.45) - 0.20 - 0.10 * sin(2.3 * y + z), trunk(x, y, z, [1.02, -2.7, -1.45], [0.86, 0.2, -1.75], 0.52, 0.60), 0.35), cover(y + 2.62, len2((x - 0.9) / 1.0, (z + 1.5) / 1.0) - 1.05, 0.12), 0.3) : 9, d = z < -1.92 && y < -0.27 ? Math.max(z + 1.92 - 0.6, -2.65 - y, -9) :  Math.max(c, y + 0.27, z - 1.22, -free(x, y, z, [-0.05, -1.55, -0.7], [0.86, 1.50, 1.25])); return Math.min(a, plug, d);
    }, 0.42),
    shutBy: [{ kind: 'move', what: 'loose', to: [0.585, -0.143, -0.47], turnTo: [0, 0, 0] }],
  },
  // ================================================================ over her head
  {
    id: 'above', name: 'Over her head', where: 'He is one floor higher than she is',
    idea: 'There was a middle floor between granary and cellar. Most of it has come down. He is on what is left, a ledge with a kerb of stone, twice as high as she is. A pier of brick carries it, and wet growth leans out on both sides.',
    gap: 'No gap at all: 3.3 m straight up, and no hold', push: 'The kerb is one stone. If it broke, he would fall with everything that lies on it.', shutText: 'What hangs from the ceiling lets go and comes down in front of the ledge like a shutter.',
    good: 'She sees all of him against the light, and what he cuts off drops at her feet. To talk he crouches and leans over, so ten minutes need only a few poses.', bad: 'The camera has to look up the whole time. The player will try to climb and has to slide off once.', cost: 'Medium. A room twice as high, though it is only walls.',
    boy: { at: [-0.10, 3.32, -1.32], yaw: 1.45, hit: [0.52, 4.24, -1.30] }, her: { at: [-0.50, 0, 1.15], yaw: Math.PI - 0.22, lean: -0.12, head: [0, -0.62] },
    views: { come: [[0.62, 1.42, 4.05], [0.0, 2.75, -1.0]], talk: [[0.30, 1.20, 2.35], [-0.02, 3.55, -1.2]], side: [[9.8, 3.4, 2.6], [0, 2.05, -0.2]] },
    size: [[[-1.15, 0.02, -0.55], [-1.15, 3.30, -0.55], '3.30 m']], box: { x0: -1.72, x1: 1.72, y0: -0.05, y1: 5.45, z0: -2.62, z1: 4.4 }, tall: 5.4,
    build() {
      const k = kit(), w = stones().wall; k.room('hers', stoneRoom({ x0: -X, x1: X, z0: -2.4, z1: 4.3, h: 5.3, vault: 0, top: false, open: '' })); k.put('logs', logRow({ x0: -X, x1: X, z0: -2.4, z1: -0.78, y: 3.32, along: 'z', thick: 0.29, tilt: [{ i: 2, a: 0, b: -0.03 }, { i: 7, a: 0, b: -0.05 }], seed: 9 }), stoneBox([-X - 0.2, 2.98, -0.90], [X + 0.2, 3.335, -0.50], cutStone()), stoneBox([-0.62, 3.33, -0.90], [-0.32, 5.30, -0.60], cutStone())); k.put('ceiling', logRow({ x0: -X - 0.2, x1: X + 0.2, z0: -2.4, z1: 4.3, y: 5.42, along: 'x', thick: 0.30, seed: 14 }));
      const b = bag(woods().beam, 41); b.beam([-1.2, 0.10, 1.05], [0.55, 0.42, -0.95], 0.27, 0.27, { rough: 0.02 }); b.beam([1.35, 0.12, 1.55], [0.30, 0.16, -0.65], 0.27, 0.27, { rough: 0.02 }); k.put('fallen', b.mesh()); k.put('pier', stoneBox([-0.72, 0, -1.10], [0.06, 2.99, -0.46], w), stoneBox([-0.80, 2.80, -1.12], [0.14, 2.99, -0.42], granite())); return { ...k };
    },
    field: skinned((x, y, z) => {
      const side = X - Math.abs(x), wallD = x > 0 ? side - 0.10 - 0.34 * ramp(2.6, -0.6, z) - 0.10 * sin(1.7 * z + 1.3 * y) : 9, low = Math.max(z + 2.4 - 1.05 - (x < -0.33 ? 0.42 : 0.78) * ramp(0.6, 2.7, y) + 0.12 * sin(1.9 * x + 1.2 * y), y - lerp(1.05, 2.98, ramp(-0.62, -0.05, x)) + 0.12 * sin(4 * x)), foot = cover(y, z - 0.75 - 0.3 * sin(1.7 * x), 0.42, 0.15), end = z - 3.2 + 0.4 * sin(1.7 * y + x), right = (x > 0 ? 1.2 : -9) - y - (x > 0 ? 1.4 * ramp(0.4, -0.6, z) : 0);
      const up = y > 3.25 ? Math.max(smin(Math.min(smin(side - 0.28 - 0.08 * sin(2.3 * y + z), z + 2.4 - 0.55, 0.3), (5.12 - y) * 0.9 - 0.10 - 0.42 * ramp(-0.7, -1.4, z)), trunk(x, y, z, [1.06, 3.2, -1.42], [0.94, 5.2, -1.6], 0.52, 0.66), 0.35), -0.40 - x + 0.02 * sin(1.9 * y + 0.4), z + 0.62 - 0.12 * sin(3 * x), -free(x, y, z, [-0.22, 4.0, -1.05], [0.84, 0.98, 0.74]), 3.31 - y) : 9;
      const a = smin(smin(smax(smax(wallD, end, 0.3), right, 0.3), low, 0.4), foot, 0.35), logs = Math.max(Math.abs(y - 3.16) - 0.205, z + 0.47); return Math.min(Math.max(a, -logs, y > 3.0 ? z + 9 : -9, y > 3.0 && z < -0.6 ? 9 : -9), up);
    }, 0.26, 0.028, 9),
    shutBy: [{ kind: 'slab', at: [0, 4.15, -0.66], s: [1.55, 0.86, 0.12], from: [0, 1.9, 0] }],
  },
  // ================================================================ his own bar
  {
    id: 'bar', name: 'Behind a barred door', where: 'Nothing holds him in there. He has locked her out',
    idea: 'He has shut the cellar door behind him and laid the bar across, so that nobody can stop him. It is made of four squared timbers, a hand and a half thick, from the years of the war, and the growth has already taken one side of the frame. A cellar needs air, so it ends a hand and a half under the lintel.',
    gap: 'The air gap over the door, 32 cm high, at the height of his face', push: 'It was built to keep soldiers out. It does not even rattle, and he stops talking for a while.', shutText: 'The growth closes the gap over the door from behind. The bar is on his side, and nobody lifts it.',
    good: 'What stands between them is his own will. If she talks him round, he lifts the bar himself, and that is the picture everybody will remember.', bad: 'She sees little more than his face. The player must believe that this door cannot be broken, when others in the game can. It is the one barrier made of timber.', cost: 'Small to build. But his face is closer than anywhere else for the whole talk, and lifting the bar is an animation of its own.',
    boy: { at: [-0.02, 0.22, -1.00], yaw: 1.55, hit: [0.62, 1.18, -1.10] }, her: { at: [-0.44, 0, 0.92], yaw: Math.PI - 0.16, lean: 0.16 }, talks: { at: [0.06, 0.22, -0.66], yaw: 0.02 }, lampAt: [-0.50, 1.42, -1.62],
    views: { come: [[0.46, 1.74, 3.60], [0.04, 1.12, -0.4]], talk: [[0.40, 1.60, 1.42], [0.03, 1.36, -0.9]], side: [[8.2, 3.2, -0.6], [0, 1.05, -0.5]] },
    size: [[[0.48, 1.32, 0.03], [0.48, 1.62, 0.03], '0.30 m'], [[-0.48, 1.70, 0.10], [0.62, 1.70, 0.10], '1.10 m']], box: { x0: -1.72, x1: 1.72, y0: -0.05, y1: 2.62, z0: -3.12, z1: 5.3 },
    build() {
      const k = kit(); k.room('hers', passage()); k.room('his', stoneRoom({ x0: -X, x1: X, z0: -3.0, z1: -0.46, y: 0.22, h: HIGH - 0.22, vault: VAULT, open: 'f' }));
      k.put('wall', stoneWall({ from: -0.46, to: 0, outline: { a0: -X, a1: X, y0: 0, y1: HIGH, vault: VAULT }, holes: [rect(-0.90, 0.90, 0.02, 1.70)] })); k.put('stone', stoneBox([-0.92, 0, -0.44], [-0.62, 1.62, 0.06], granite()), stoneBox([0.62, 0, -0.44], [0.92, 1.62, 0.06], granite()), stoneBox([-1.10, 1.62, -0.44], [1.10, 2.04, 0.09], granite()));
      const d = bag(woods().beam, 35); for (let i = 0; i < 4; i++) d.beam([-0.615, 0.185 + i * 0.318, -0.13], [0.615, 0.185 + i * 0.318 + 0.006 * (i % 2), -0.13], 0.312, 0.20, { rough: 0.012 });
      d.beam([-0.92, 0.80, -0.315], [0.92, 0.80, -0.315], 0.16, 0.13, { rough: 0.008 }); k.put('door', d.mesh()); const iron = new THREE.MeshStandardMaterial({ color: 0x3b3a39, roughness: 0.6, metalness: 0.6 }); for (const x of [-0.40, 0.40]) k.put('door', own(new THREE.BoxGeometry(0.085, 1.22, 0.022).translate(x, 0.67, -0.022), iron)); k.put('step', stoneBox([-0.62, 0, -0.47], [0.62, 0.22, -0.31], granite())); return { ...k };
    },
    field: skinned((x, y, z) => {
      const hatch = hard2(x, y, [0.06, 1.46], [0.56, 0.16]), bare = Math.min(box2(x, y, [0.20, 0.80], [0.48, 0.64]), hatch - 0.06, box2(x, y, [0.36, 1.79], [0.66, 0.23]), box2(x, y, [0.77, 1.10], [0.16, 0.60])), thick = 0.20 + 0.26 * ramp(-0.15, -0.9, x) + 0.16 * ramp(0.75, 1.5, x) + 0.12 * ramp(2.0, 2.4, y) + 0.10 * ramp(0.35, 0.05, y);
      let a = z > -0.08 ? smin(front(x, y, z, thick, bare), lining(x, y, z), 0.35) : 9; a = Math.min(a, smax(Math.max(Math.abs(x + 0.60) - 0.10, y - 1.66), Math.abs(z + 0.08) - 0.16, 0.04));
      const b = z < -0.30 ? Math.max(smin(smin(cellLining(x, y, z, { floor: 0.22, high: HIGH - 0.22, back: -3.0 }), trunk(x, y, z, [1.02, 0.2, -1.38], [0.92, 2.5, -1.62], 0.56, 0.70), 0.4), cover(y - 0.22, len2((x - 1.0) / 1.0, (z + 1.6) / 0.9) - 1.08, 0.13), 0.35), z + 0.45, -free(x, y, z, [-0.12, 1.28, -1.05], [0.84, 1.4, 0.80])) : 9; return Math.min(a, b);
    }, 0.42),
    shutBy: [{ kind: 'slab', at: [0.02, 1.47, -0.30], s: [0.74, 0.25, 0.09], from: [0, 0.62, 0] }],
  },
  // ================================================================ his shadow
  {
    id: 'shadow', name: 'Only his shadow', where: 'He is right behind it',
    idea: 'The wall between the two rooms is older than the farm, and it still has its window, a low arch. A stone from the vault has come down across it, and the growth has closed the rest with a sheet as thick as a hand. His lantern shines through, and she sees his shadow, as large as life.',
    gap: 'One corner, as big as a loaf. Enough for a voice and an eye', push: 'The sheet takes the push like a drum skin. The stone weighs more than a horse and sits wedged in the arch, and neither corner beside it is wider than 40 cm. Since he stands right behind it, she will not burn it either.', shutText: 'Nothing moves. A second shadow comes down over his, and the light goes out.',
    good: 'The most growth and the least building, and he is in front of her from the first step. Its end costs next to nothing.', bad: 'She talks to a shadow, and his face is there only in the corner. It has to be plain why she does not simply cut the sheet open: a blade only makes it thicker. And a figure at a window is never far from a cell, so the stone has to lie aslant.', cost: 'Small, and the cheapest to act: most of the talk needs no face.',
    boy: { at: [-0.20, 0.02, -1.00], yaw: 1.60, hit: [0.36, 1.02, -1.06] }, her: { at: [-0.50, 0, 1.16], yaw: Math.PI - 0.22, lean: 0.08 }, lampAt: [-0.44, 0.46, -2.55], glow: true, cut: 0.34,
    views: { come: [[0.42, 1.76, 3.70], [0.0, 1.22, -0.4]], talk: [[0.36, 1.60, 1.95], [0.02, 1.32, -0.3]], side: [[8.2, 3.2, -0.6], [0, 1.05, -0.5]] },
    size: [[[-0.60, 1.90, 0.10], [0.60, 1.90, 0.10], '1.20 m'], [[0.05, 1.56, 0.10], [0.27, 1.89, 0.10], '0.40 m']], box: { x0: -1.72, x1: 1.72, y0: -0.05, y1: 2.62, z0: -3.12, z1: 5.3 },
    build() {
      const k = kit(); k.room('hers', passage()); k.room('his', stoneRoom({ x0: -X, x1: X, z0: -3.0, z1: -0.46, y: 0.02, h: HIGH - 0.02, vault: VAULT, open: 'f' }));
      k.put('wall', stoneWall({ from: -0.46, to: 0, outline: { a0: -X, a1: X, y0: 0, y1: HIGH, vault: VAULT }, holes: [arch(-0.62, 0.62, 1.0, 1.60, 0.36)] })); k.put('stone', stoneBox([-1.02, 0.90, -0.46], [1.02, 1.10, 0.14], granite()), stoneBox([0.60, 1.04, -0.44], [0.92, 2.0, 0.07], granite()), stoneBox([-0.92, 1.04, -0.44], [-0.60, 2.0, 0.07], granite())); for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 * Math.PI, c = Math.cos(t), n = Math.sin(t); k.put('stone', blockOn([0.70 * c, 1.60 + 0.46 * n, -0.19], [0.25, 0.20, 0.52], Math.atan2(n * 0.62, c * 0.40) - Math.PI / 2 + Math.PI / 2 * 0 , granite())); } { const g = new THREE.BoxGeometry(1.72, 0.40, 0.46, 9, 4, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), u = a / 0.86; p.setXYZ(i, a + 0.05 * Math.sin(b * 13 + c * 5) * Math.abs(u), b * (1.10 - 0.34 * u) + 0.022 * Math.sin(a * 9 + c * 6) - 0.03 * Math.max(0, Math.sin(a * 4.1 + 1)) * (b > 0 ? 1 : 0), c + 0.02 * Math.sin(a * 7 + b * 11)); } const o = layStone(g, cutStone()); o.position.set(-0.12, 1.42, -0.13); o.rotation.z = -0.60; k.put('slab', o, blockOn([-0.40, 1.185, 0.00], [0.24, 0.17, 0.20], 0.22), blockOn([-0.16, 1.16, 0.055], [0.17, 0.12, 0.14], -0.35, cutStone()), blockOn([-0.62, 1.17, 0.07], [0.15, 0.13, 0.13], 0.5)); } return { ...k };
    },
    field: skinned((x, y, z) => {
      const hole = hard2(x, y, [0.49, 1.78], [0.115, 0.135]), sheet = Math.max(Math.abs(z + 0.17 + 0.05 * sin(2.2 * y) * sin(1.7 * x + 1)) - 0.075, Math.abs(x) - 0.62, 1.03 - y, y - 2.02, -hole);
      const bare = Math.min(box2(x, y, [0.46, 1.08], [0.86, 1.22]), hard2(x, y, [0, 1.52], [0.60, 0.49])), thick = 0.22 + 0.26 * ramp(-0.5, -1.4, x) + 0.12 * ramp(0.9, 0.1, y) + 0.12 * ramp(2.1, 2.4, y);
      let a = z > -0.04 ? smin(front(x, y, z, thick, bare), smax(lining(x, y, z), (x > 0 ? 0.55 : -9) - y + (x > 0 ? 1.35 * ramp(0.2, 1.4, z) * ramp(4.8, 3.6, z) - 0.2 : 0), 0.3), 0.35) : 9; a = Math.min(a, sheet, smax(Math.max(Math.abs(x + 0.66) - 0.10, 0.96 - y, y - 2.05), Math.abs(z + 0.10) - 0.20, 0.04));
      const b = z < -0.30 ? Math.max(smin(cellLining(x, y, z, { floor: 0.02, high: HIGH - 0.02, back: -3.0, deep: 0.26, full: -2.9 }), trunk(x, y, z, [0.92, 0.0, -1.25], [0.86, 2.5, -1.4], 0.56, 0.70), 0.4), z + 0.45, -free(x, y, z, [-0.38, 1.1, -1.35], [0.74, 1.5, 1.35])) : 9; return Math.min(a, b);
    }, 0.42),
    shutBy: [],
  },
];
