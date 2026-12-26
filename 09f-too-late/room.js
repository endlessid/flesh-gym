// The Flesh, 09F: the place. Her passage, the wall between them with its one low opening, his cell, the arch and the steps.
// z runs along the passage: the front of the wall between them is at 0, he is at minus, the daylight at plus. y 0 is her floor.
import { THREE, PHONE } from '../09-shared/stage.js';
import { METRICS as M } from '../09-shared/metrics.js';
import { stoneRoom, stoneWall, rect, arch, stones, stoneBox, layStone, granite } from '../09-shared/cellar.js';
import { block } from '../07b-boy/cellar.js';
import { bag, woods } from '../09-shared/house.js';
import { lantern } from '../09-shared/people.js';
import { iron } from '../09-shared/props.js';
import { slate } from '../08-boy/build.js';

const W = (M.cellar.width + M.corridor.faceWall) / 4, H = M.ceiling.cellar, SPRING = M.passageEnd.spring, SILL = M.character.eye - 0.30, DOOR = M.door;
export const P = {
  w: W, h: H, spring: SPRING, vault: H - SPRING,                     // half the width of the passage (2.95 m in all), its height, where the vault begins
  slot: { x0: -0.70, x1: 0.80, y0: SILL, y1: SILL + M.opening.first },// the opening: 1.50 by 0.30 m, from her chest to her eyes. A boy fits, she does not
  wall: { skin: -0.28, back: -0.75 },                                // the wall is 0.75 m thick; from his side the opening is cut wider
  ledge: { t: 0.14, z: 0.40, x0: -0.80, x1: 0.90 },                  // a stone shelf under it
  beam: { y0: SILL + 0.64, y1: SILL + 0.92, z0: 0.01, z1: 0.31 },    // one heavy timber over it, from side to side
  pier: { x: 0.86, z: 0.46 },                                        // cut stone to the right of it: whatever comes from the left ends here
  rib: { z0: 1.75, z1: 2.10, x0: -0.82, x1: 1.30 },                  // a cross arch on two piers; the lantern hangs behind the left one
  hook: [-0.66, 2.66, 2.36], drop: 0.76,                             // her lantern: where it hangs from, and how long the chain is
  lamps: [5.25, 8.05],                                               // two more, further back
  end: 9.6, out: 10.1, steps: 8, going: M.stairs.going, rise: M.stairs.rise, stair: 0.78,
  cell: { z0: -3.0, floor: M.stairs.rise },                          // his floor is one step higher than hers, which brings his face and hands into the opening
  boy: [0.26, M.stairs.rise, -1.62], her: [0.92, 0, 1.50], light: [0.74, 1.54, -0.86],   // where he stands, where she stands, his lantern
  door: { x0: -0.60, x1: -0.60 + DOOR.width, y: 2.12 },              // the sixth scene: a doorway in place of the opening
};
P.top = P.steps * P.rise;                                            // the yard lies this much higher than her floor
export const vaultAt = x => SPRING + P.vault * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));
const own = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
// one dressed stone by its edges
let seed = 40, bare = null; const cut = () => { if (!bare) { bare = slate().clone(); bare.color.set(0xd9cdb8); } return bare; }, stone = (x0, x1, y0, y1, z0, z1, turn = 0) => { const o = block(x1 - x0, y1 - y0, z1 - z0, seed++, cut()); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.rotation.z = turn; return o; };

// a vault is seen only from inside, but it throws its shadow both ways
const inside = o => { o.material.side = THREE.FrontSide; o.material.shadowSide = THREE.DoubleSide; return o; };

export function createPlace(scene) {
  const all = new THREE.Group(), part = {}, put = (k, ...o) => { (part[k] ||= all.children.find(g => g.name === k) || Object.assign(new THREE.Group(), { name: k })).add(...o); all.add(part[k]); return o[0]; }; scene.add(all);
  const section = { a0: -W, a1: W, y0: -0.12, y1: H, vault: P.vault }, { slot: O, wall: T, beam: B } = P;

  // ---------------------------------------------------------------- her side
  const pass = stoneRoom({ x0: -W, x1: W, z0: 0, z1: P.end, h: H, vault: P.vault, open: 'bf' }); inside(pass.part.top.children[0]); for (const [k, o] of Object.entries(pass.part)) put('pass ' + k, o);
  put('rib', stoneWall({ from: P.rib.z0, to: P.rib.z1, outline: section, holes: [arch(P.rib.x0, P.rib.x1, 0, 1.75, 0.80)] }));
  { const w = stoneWall({ from: P.end, to: P.out, outline: section, holes: [arch(-DOOR.width / 2, DOOR.width / 2, 0, DOOR.height - 0.55, 0.55)] }); put('end', w); }

  // ---------------------------------------------------------------- his side
  const cell = stoneRoom({ x0: -W, x1: W, z0: P.cell.z0, z1: T.back, y: P.cell.floor, h: H - P.cell.floor, vault: P.vault, open: 'f' }); inside(cell.part.top.children[0]); for (const [k, o] of Object.entries(cell.part)) put('cell ' + k, o);

  // ---------------------------------------------------------------- the wall between them, with the opening
  put('wall', stoneWall({ from: T.skin, to: 0, outline: section, holes: [rect(O.x0, O.x1, O.y0, O.y1)] }), stoneWall({ from: T.back, to: T.skin, outline: section, holes: [rect(O.x0 - 0.30, O.x1 + 0.22, O.y0 - 0.36, O.y1 + 0.40)] }));
  put('wall', stone(O.x0 - 0.10, O.x1 + 0.09, O.y1, B.y0 + 0.01, T.skin + 0.02, 0.055, 0));                                    // the lintel, one long stone
  put('wall', stone(P.ledge.x0, P.ledge.x1, O.y0 - P.ledge.t, O.y0, -0.03, P.ledge.z)); for (const x of [-0.42, 0.52]) put('wall', stone(x - 0.09, x + 0.09, O.y0 - P.ledge.t - 0.20, O.y0 - P.ledge.t, 0, 0.26));
  const pier = [0, 0.42, 0.80, 1.16, 1.56, 1.95]; for (let i = 0; i < 5; i++) put('wall', stone(P.pier.x + (i % 2) * 0.018, W + 0.03, pier[i] + 0.004, pier[i + 1] - 0.004, -0.02, P.pier.z - (i % 2) * 0.02));
  const beam = bag(woods().beam, 61); beam.beam([-W - 0.05, (B.y0 + B.y1) / 2, (B.z0 + B.z1) / 2], [W + 0.05, (B.y0 + B.y1) / 2 + 0.035, (B.z0 + B.z1) / 2], B.z1 - B.z0, B.y1 - B.y0, { face: [0, 1, 0], rough: 0.016 }); put('beam', beam.mesh());

  // ---------------------------------------------------------------- the same wall with a doorway, for the last scene
  const D = P.door; put('gate', stoneWall({ from: T.back, to: 0, outline: section, holes: [rect(D.x0, D.x1, 0, D.y)] }));
  put('gate', stone(D.x0 - 0.30, D.x1 + 0.30, D.y, D.y + 0.30, -0.30, 0.07)); const jamb = [0, 0.46, 0.90, 1.32, 1.74, D.y]; for (let i = 0; i < 5; i++) { const e = i % 2 ? 0.20 : 0.30; put('gate', stone(D.x0 - e, D.x0 + 0.004, jamb[i] + 0.004, jamb[i + 1] - 0.004, -0.30, 0.05), stone(D.x1 - 0.004, D.x1 + e, jamb[i] + 0.004, jamb[i + 1] - 0.004, -0.30, 0.05)); }

  // ---------------------------------------------------------------- the arch from outside, the steps, the yard
  const mud = granite().clone(); mud.color.set(0x8f8062); const Z = P.out + 0.02, top = P.top;
  { const s = stoneWall({ from: P.out - 0.02, to: Z, outline: { a0: -11, a1: 11, y0: -0.12, y1: 2.72 }, holes: [arch(-DOOR.width / 2, DOOR.width / 2, 0, DOOR.height - 0.55, 0.55)] }); put('yard', s);
    const v = 9; for (let i = 0; i < v; i++) { const a0 = Math.PI * i / v + 0.012, a1 = Math.PI * (i + 1) / v - 0.012, at = (a, k) => [(DOOR.width / 2 + k) * Math.cos(a), DOOR.height - 0.55 + (0.55 + k) * Math.sin(a)], q = [at(a0, 0), at(a1, 0), at(a1, 0.24), at(a0, 0.24)], h = new THREE.Shape(); q.forEach((p, j) => j ? h.lineTo(...p) : h.moveTo(...p)); const g = new THREE.ExtrudeGeometry(h, { depth: 0.09, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }); g.translate(0, 0, Z); put('yard', layStone(g, stones().dressed)); }
    const logs = bag(woods().log, 24); for (let i = 0; i < 12; i++) logs.beam([-11, 2.86 + i * 0.30, Z - 0.05], [11, 2.86 + i * 0.30, Z - 0.05], 0.29, 0.28, { face: [0, 0, 1], rough: 0.012 }); put('yard', logs.mesh()); }
  for (let i = 0; i < P.steps; i++) put('yard', stoneBox([-P.stair, -0.1, Z + i * P.going], [P.stair, (i + 1) * P.rise, Z + (i + 1) * P.going + (i === P.steps - 1 ? 4.6 : 0.02)], stones().flags));
  for (const s of [-1, 1]) { put('yard', stoneBox([Math.min(s * P.stair, s * 1.16), -0.1, Z], [Math.max(s * P.stair, s * 1.16), top + 0.16, Z + P.steps * P.going + 0.1], stones().dressed)); put('yard', stoneBox([Math.min(s * 1.14, s * 11), -0.1, Z], [Math.max(s * 1.14, s * 11), top, Z + 7], mud)); }
  const sky = own(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ color: 0xaab3b8, side: THREE.DoubleSide }), false); sky.position.set(0, top + 4.3, Z + 6.9); put('yard', sky);

  // ---------------------------------------------------------------- lights and lanterns
  const L = {}, light = (k, o, ...more) => { L[k] = o; scene.add(o, ...more); return o; };
  light('air', new THREE.HemisphereLight(0xaebfd4, 0x4a3a30, 0.5));
  const spot = (colour, angle, soft, far, near = 0.12) => { const s = new THREE.SpotLight(colour, 0, 0, angle, soft, 2); s.castShadow = true; s.shadow.mapSize.set(PHONE ? 768 : 1024, PHONE ? 768 : 1024); s.shadow.camera.near = near; s.shadow.camera.far = far; s.shadow.bias = -0.0008; s.shadow.normalBias = 0.012; s.shadow.radius = 2.5; return s; };
  const hang = spot(0xffd2a0, 0.98, 0.55, 4.6, 0.06); light('hang', hang, hang.target); hang.target.position.set(-0.05, 1.20, 0);
  light('hangNear', new THREE.PointLight(0xffc48c, 0, 2.25, 1.6)); light('his', new THREE.PointLight(0xffa04e, 0, 2.05, 1.7));
  const ray = spot(0xffa24e, 0.86, 0.35, 9.5, 0.12); light('ray', ray, ray.target); ray.position.set(P.light[0] - 0.04, P.light[1] + 0.15, P.light[2] - 0.16); ray.target.position.set(-0.20, 1.00, 2.0);
  L.his.position.set(P.light[0] - 0.05, P.light[1] - 0.06, P.light[2] - 0.22);
  for (const [i, z] of P.lamps.entries()) { const p = light('lamp' + i, new THREE.PointLight(0xffc48c, 0, 3.4, 1.7)); p.position.set(i ? -0.72 : 0.72, 1.95, z); }
  const day = light('day', new THREE.SpotLight(0xd4e0ec, 0, 0, 0.42, 0.75, 1.4)); day.position.set(0.5, 4.6, Z + 5.2); day.target.position.set(0, 0.2, 8.4); scene.add(day.target);
  const yard = light('yard', new THREE.PointLight(0xd8e2ea, 0, 9, 1.2)); yard.position.set(0.4, 4.9, Z + 3.4);

  const work = light('work', new THREE.DirectionalLight(0xf2ead8, 0)); work.position.set(5, 6, 4); work.target.position.set(0, 0.8, -0.6); scene.add(work.target);
  const hanging = (x, z, drop = P.drop, y = P.hook[1]) => { const g = new THREE.Group(), l = lantern(2.8), c = own(new THREE.CylinderGeometry(0.006, 0.006, drop, 5), iron(), false); c.position.y = -drop / 2; l.position.y = -drop; const q = own(new THREE.BoxGeometry(0.05, 0.05, 0.05), iron(), false); g.add(c, l, q); g.position.set(x, y, z); g.lamp = l; return g; };
  const lamps = { hang: hanging(P.hook[0], P.hook[2]), lamp0: hanging(0.72, P.lamps[0], 0.55, 2.62), lamp1: hanging(-0.72, P.lamps[1], 0.55, 2.62) }; put('lamps', ...Object.values(lamps));
  const his = lantern(3.4), up = O.y1 + 0.40 - P.light[1], line = own(new THREE.CylinderGeometry(0.005, 0.005, up, 5), iron(), false); his.position.set(...P.light); line.position.set(P.light[0], P.light[1] + up / 2, P.light[2]); put('his', his, line);

  const V = new THREE.Vector3(), base = { hang: 13, near: 2.6, his: 9.5, ray: 34, lamp: 3.4, day: 46, yard: 26, air: 0.5 };
  // how bright each light is, 1 is normal. swing: how far her lantern hangs to the side, in radians. flick: a running clock for the flames
  const set = ({ hang: a = 1, near = a, his: h = 1, ray: r = h, lamp0 = 1, lamp1 = 1, day: d = 1, yard: y = 0, air = 1, swing = 0, flick = 0, work: wl = 0 } = {}) => {
    lamps.hang.rotation.z = swing; lamps.hang.updateMatrixWorld(true); V.set(0, -P.drop - 0.145, 0).applyMatrix4(lamps.hang.matrixWorld); hang.position.copy(V); L.hangNear.position.set(V.x, V.y - 0.02, V.z + 0.10);
    const f = 1 + 0.05 * Math.sin(flick * 9.1) + 0.04 * Math.sin(flick * 14.7), g = 1 + 0.06 * Math.sin(flick * 10.3 + 1) + 0.04 * Math.sin(flick * 17.1);
    hang.intensity = base.hang * a * f; L.hangNear.intensity = base.near * near * f; L.his.intensity = base.his * h * g; ray.intensity = base.ray * r * g; L.lamp0.intensity = base.lamp * lamp0 * g; L.lamp1.intensity = base.lamp * lamp1 * f; day.intensity = base.day * d; yard.intensity = base.yard * y; L.air.intensity = base.air * air; work.intensity = wl;
    lamps.hang.lamp.userData.light.emissiveIntensity = 2.8 * a; lamps.lamp0.lamp.userData.light.emissiveIntensity = 2.8 * lamp0; lamps.lamp1.lamp.userData.light.emissiveIntensity = 2.8 * lamp1; his.userData.light.emissiveIntensity = 3.4 * h;
  };
  return { group: all, part, L, lamps, his, base, set, show(o = {}) { for (const [k, g] of Object.entries(part)) g.visible = o[k] ?? true; } };
}
