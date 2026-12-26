// The Flesh, 09F: everything a scene can use. Before every picture reset() puts all of it back; then the scene says what is different
// at this second. So a scene is a plain function of time and can be scrubbed both ways.
import { THREE, clamp, lerp } from '../09-shared/stage.js';
import { figure } from '../09-shared/people.js';
import { createBits, createPuffs, createDrips, random } from '../09-shared/fx.js';
import { createPlace, P } from './room.js';
import { createGrowth, SLAB, SLAM, CUT, WALL } from './growth.js';
import { createGrain, createDoor, createStrap, createFall, createCracks, rubble, hatchet, own } from './kit.js';
import { bag, woods } from '../09-shared/house.js';

export const REST = -1.62;                                          // how far to the left the slab waits, inside the growth and the side wall
export function createWorld(st) {
  const { scene } = st, place = createPlace(scene), gr = createGrowth(scene), boy = figure('boy', { colour: 0x4f5f68 }), her = figure('her', { colour: 0x7a7468 }), r = random(3); scene.add(boy.group, her.group);
  const bits = createBits(scene, { n: 700, size: 0.019, floor: 0.012 }), corn = createBits(scene, { n: 2600, size: 0.0125, floor: 0.02 }), puffs = createPuffs(scene, { n: 260, size: 1.35 });
  const drips = createDrips(scene, [[0.52, 2.21, 0.38, 0], [0.16, 2.24, 0.37, 0], [-0.98, 1.70, 0.62, 0], [0.70, 2.20, 0.36, 0]], { onLand: () => w.onDrip?.() });
  // parts only one scene needs are made when it is first shown
  const lazy = {}, once = (k, f) => lazy[k] ||= (() => { const o = f(), g = o.group || o; if (!g.parent) scene.add(g); return o; })();
  const parts = {
    grain: () => once('grain', createGrain), door: () => once('door', createDoor), cracks: () => once('cracks', createCracks), strap: () => once('strap', () => createStrap([0.10, 1.38, 0.46])),
    axe: () => once('axe', () => { const h = hatchet(); h.scale.setScalar(1.3); h.traverse(o => { if (o.isMesh && o.material.metalness > 0.5) { o.material.color.set(0xa9adb2); o.material.metalness = 0.35; } }); return h; }),
    trunk: () => once('pivot', () => { const g = new THREE.Group(), t = gr.get('trunk'); g.position.set(...CUT.hinge); t.position.set(-CUT.hinge[0], -CUT.hinge[1], -CUT.hinge[2]); t.visible = true; g.add(t); return g; }),
    timber: () => once('timber', () => { const b = bag(woods().beam, 63); b.beam([-1.62, 0, 0], [1.62, 0, 0], 0.27, 0.27, { face: [0, 0, 1], rough: 0.016 }); return b.mesh(); }),
    fall: () => once('fall', () => createFall([
      { from: [0.02, 0.68], to: [-0.20, 0.98], at: 0.18, size: [0.36, 0.24, 0.32], spin: [1.4, 0.6, 0.5] }, { from: [0.36, 0.84], to: [0.52, 1.02], at: 0.30, size: [0.30, 0.26, 0.40], spin: [-1.2, 0.9, 0.4] }, { from: [-0.26, 1.14], to: [-0.62, 1.34], at: 0.42, size: [0.30, 0.22, 0.34], spin: [0.8, -0.7, 1.3] },
      { from: [0.14, 1.30], to: [0.14, 1.62], at: 0.62, size: [0.38, 0.28, 0.34], spin: [1.7, 0.4, -0.3] }, { from: [0.53, 0.42], to: [0.66, 0.66], at: 0.74, size: [0.24, 0.20, 0.24], spin: [0.5, 1.6, 0.9] }, { from: [0.05, 0.80], to: [0.10, 0.74], at: 0.95, size: [0.28, 0.22, 0.26], spin: [2.2, 0.3, 0.7] },
      { from: [-0.20, 1.02], to: [-0.44, 0.72], at: 1.10, size: [0.20, 0.17, 0.24], spin: [-0.9, 1.1, 1.8] }, { from: [0.30, 1.40], to: [0.44, 1.52], at: 1.30, size: [0.22, 0.18, 0.20], spin: [1.1, 2.0, 0.6] }, { from: [0.10, 1.10], to: [0.30, 1.28], at: 1.62, size: [0.17, 0.14, 0.18], spin: [2.6, 0.8, 1.4] } ])),
    rubble: k => once('rubble' + k, () => rubble(...[[0.1, 2.9, 1.15, 0.62, 21, 22], [-0.1, 5.4, 1.25, 0.80, 22, 26], [0.15, 7.7, 1.25, 0.95, 23, 28], [0, P.end + 0.35, 0.80, 1.35, 24, 30]][k])),
    ...Object.fromEntries([[2.9, 0], [5.4, 1], [7.7, 2], [P.end + 0.62, 3]].map(([z, k]) => ['drop' + k, () => once('drop' + k, () => createFall(Array.from({ length: k > 2 ? 9 : 7 }, (_, i) => { const q = i * 2.4 + k, x = 0.95 * Math.sin(q * 1.7), d = 0.45 * Math.cos(q * 2.3); return { from: [x * 0.8, z + d * 0.6], to: [x, z + d], at: 0.045 * i, size: [0.24 + 0.14 * Math.abs(Math.sin(q)), 0.18 + 0.08 * Math.abs(Math.cos(q)), 0.26 + 0.10 * Math.abs(Math.sin(q * 2))], spin: [2 * Math.sin(q), 1.5 * Math.cos(q), 1.6 * Math.sin(q * 1.3)] }; }), 200 + k * 20))])),
  };

  // ---------------------------------------------------------------- outlines round what really moves, and a picture of the camera
  const E = [0, 1, 1, 3, 3, 2, 2, 0, 4, 5, 5, 7, 7, 6, 6, 4, 0, 4, 1, 5, 2, 6, 3, 7], cube = (() => { const p = []; for (const i of E) p.push(i & 1, i >> 1 & 1, i >> 2 & 1); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); })(), inkOf = (c, o = 1) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false }), INK = { now: inkOf(0x8ff0d8), was: inkOf(0x8ff0d8, 0.35), eye: inkOf(0xffd9a0, 0.9) }, boxes = [], eyeAt = new THREE.BufferAttribute(new Float32Array(60), 3), eye = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', eyeAt), INK.eye); eye.renderOrder = 8; eye.frustumCulled = false; eye.visible = false; scene.add(eye);
  const box = (a, b, ink = 'now', on = null) => { let q = boxes.find(x => !x.used); if (!q) { q = { l: new THREE.LineSegments(cube, INK.now) }; q.l.matrixAutoUpdate = false; q.l.renderOrder = 8; q.l.frustumCulled = false; scene.add(q.l); boxes.push(q); } q.used = true; q.l.visible = true; q.l.material = INK[ink]; q.l.matrix.makeScale(b[0] - a[0], b[1] - a[1], b[2] - a[2]).setPosition(...a); if (on) { on.updateMatrixWorld(true); q.l.matrix.premultiply(on.matrixWorld); } };
  const showEye = (from, at, fov) => { const f = new THREE.Vector3(...from), d = new THREE.Vector3(...at).sub(f).normalize(), s = new THREE.Vector3(-d.z, 0, d.x).normalize(), u = new THREE.Vector3().crossVectors(s, d), h = Math.tan(fov * Math.PI / 360) * 0.75, w2 = h * 1.3, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => f.clone().addScaledVector(d, 0.75).addScaledVector(s, i * w2).addScaledVector(u, j * h)), p = []; for (let i = 0; i < 4; i++) p.push(...f.toArray(), ...c[i].toArray(), ...c[i].toArray(), ...c[(i + 1) % 4].toArray()); const t = c[2].clone().add(c[3]).multiplyScalar(0.5).addScaledVector(u, 0.14); p.push(...c[3].toArray(), ...t.toArray(), ...t.toArray(), ...c[2].toArray()); eyeAt.array.set(p); eyeAt.needsUpdate = true; eye.visible = true; };

  // the hatchet, jammed: where its head is, which way the handle runs up to it, which way the edge looks
  const Bx = new THREE.Vector3(), By = new THREE.Vector3(), Bz = new THREE.Vector3(), B4 = new THREE.Matrix4(); const jam = (head, up, edge) => { const o = w.use('axe'); By.set(...up).normalize(); Bz.set(...edge); Bz.addScaledVector(By, -Bz.dot(By)).normalize(); Bx.crossVectors(By, Bz); o.quaternion.setFromRotationMatrix(B4.makeBasis(Bx, By, Bz)); o.position.set(...head).addScaledVector(By, -0.325 * o.scale.x); return o; };
  const w = {
    st, place, jam, gr, boy, her, bits, corn, puffs, parts, r, P, L: {}, clock: 0, flame: 0,
    // ---- every picture starts from here
    reset(gate = false) {
      w.L = { hang: 0.62, near: 0.62, his: 1, ray: 1, lamp0: 1, lamp1: 1, day: 1, yard: 0, air: 1, swing: 0, work: 0 }; w.haze = 1; w.still = 0; w.glow = null; w.mood = 0.25; w.sweat = 0.25; w.drip = 0.7; w.tremble = 0; w.kick = 0;
      for (const o of Object.values(gr.made)) if (o.parent === scene) o.visible = false; for (const o of Object.values(lazy)) (o.group || o).visible = false; for (const q of boxes) { q.used = false; q.l.visible = false; } eye.visible = false;
      w.gate = gate; place.L.ray.decay = 2; place.his.visible = true; place.L.his.position.set(P.light[0] - 0.05, P.light[1] - 0.06, P.light[2] - 0.22); w.wall = !gate; boy.group.visible = her.group.visible = true; place.his.position.set(gate ? 0.40 : P.light[0], P.light[1], P.light[2]); w.show(gate ? 'gate' : 'front', 'cell', 'stump', 'trail'); w.use('trunk').rotation.set(0, 0, 0);
    },
    show(...names) { for (const n of names) gr.get(n).visible = true; },
    hide(...names) { for (const n of names) if (gr.made[n]) gr.made[n].visible = false; },
    use(name, k) { const o = parts[name](k); (o.group || o).visible = true; return o; },
    // a stiff piece of growth somewhere. key: when more than one of a kind is needed
    put(name, x = 0, y = 0, z = 0, key = name) { const o = gr.get(name, key); o.visible = true; o.position.set(x, y, z); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); return o; },
    // the slab: off is how far it still has to go, squash how much it gives when it hits
    slab(off, squash = 0) { const o = w.put('slam'), sx = 1 - squash; o.scale.set(sx, 1 + 0.02 * squash, 1 + 1.6 * squash); o.position.x = off + SLAM.x1 * (1 - sx); return o; },
    pose(who, p) { if (who === 'boy') boy.pose(p); else her.pose(p); },
    box, showEye,
    // ---- dust, chips, grain. at: the middle, wide: how far to each side
    dust(at, wide, n, { v = [0, 0, 0.5], any = 0.25, strong = 0.30, life = 2.4, colour = [0.25, 0.195, 0.145] } = {}) { const m = Math.max(1, Math.round(n * 2.4)); for (let i = 0; i < m; i++) puffs.put(...at.map((a, k) => a + r(-wide[k], wide[k]) * 1.15), v[0] + r(-any, any), v[1] + r(-any, any) * 0.6, v[2] + r(-any, any), { colour: colour.map(c => c * r(0.8, 1.15)), strong: 0.36 * strong * r(0.6, 1.3), life: life * r(0.7, 1.3) }); },
    chips(at, wide, n, { v = [0, 0.8, 0.8], any = 0.8, colours = [0x5b554a, 0x453e35, 0x6d6455], life = 2.2, drag = 0.3 } = {}) { for (let i = 0; i < n; i++) bits.put(...at.map((a, k) => a + r(-wide[k], wide[k])), v[0] + r(-any, any), v[1] + r(-any, any), v[2] + r(-any, any), colours[i % colours.length], life * r(0.6, 1.2), drag); },
    seeds(at, wide, n, { v = [0, -1.5, 0], any = 0.12, life = 1.1, dark = 1 } = {}) { const c = [0xc89a4c, 0xa87c38, 0xd8b060, 0x8c652c]; for (let i = 0; i < n; i++) corn.put(...at.map((a, k) => a + r(-wide[k], wide[k])), v[0] + r(-any, any), v[1] + r(-any, any) * 2, v[2] + r(-any, any), dark === 1 ? c[i % 4] : new THREE.Color(c[i % 4]).multiplyScalar(dark), life * r(0.7, 1.15), 0.1); },
    clearFx() { bits.clear(); corn.clear(); puffs.clear(); },
    stepFx(dt) { bits.step(dt); corn.step(dt); puffs.step(dt); },
    // ---- after the scene has spoken
    finish(dt, view) {
      const L = w.L, U = gr.skin.uniforms; w.flame += dt * (1 - w.still); place.set({ ...L, flick: w.flame }); puffs.object.material.color.setScalar(w.haze); bits.object.material.color.setScalar(0.3 + 0.7 * w.haze); corn.object.material.color.setScalar(0.35 + 0.65 * w.haze);
      gr.both(s => { s.update(w.clock); s.setAgitation(w.mood); s.danger({ sweat: w.sweat }); s.uniforms.uStill.value = w.still; s.uniforms.uWet.value = 0.66; }); const g = w.glow; U.uLamp.value = g ? g.k : 0; if (g) { U.uLampAt.value.set(...g.at); U.uLampR.value = g.r; }
      drips.rate(w.still > 0.5 ? 0 : w.drip); drips.step(dt * (1 - w.still)); const v = view.show || {}; place.show({ gate: w.gate, wall: w.wall && !w.gate, beam: w.wall && !w.gate, yard: true, ...v }); if (v['pass top'] === false) for (const o of [puffs.object]) o.visible = true;
    },
  };
  return w;
}
export { SLAB, SLAM, CUT, WALL, P, clamp, lerp, own };
