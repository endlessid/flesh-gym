// The Flesh, 09D: what stands between her and the boy. Eight principles, all more growth than building.
import { createStage, THREE, AUTO, PHONE, Q, clamp, lerp, smooth } from '../09-shared/stage.js';
import { cellarLight } from '../09-shared/cellar.js';
import { figure, stand, kneel, chop, blend, lantern } from '../09-shared/people.js';
import { grow, bodyMesh, cutFace } from '../09-shared/body.js';
import { createSkin } from '../09-shared/skin.js';
import { createBits, createPuffs, random } from '../09-shared/fx.js';
import { sound } from '../09-shared/sound.js';
import * as props from '../09-shared/props.js';
import { PLACES, X, HIGH, vaultAt } from './places.js';

const CFG = {
  cell: PHONE ? 0.075 : 0.062, every: 3.1,           // seconds between two blows
  torch: 24, lantern: 11, cold: 0.75,
  cut: 0.62,                                          // where the growth is cut open in the cutaway
  shut: 0.34,                                         // how fast the last piece moves, in seconds
};
const st = createStage({ title: '09D · Between them', exposure: 1.25, background: 0x070606, env: 0.20 }), { scene, ui } = st;
const L = cellarLight(scene, { torch: CFG.torch, lantern: CFG.lantern, cold: CFG.cold, from: [1.0, 1.82, 4.6], to: [-0.1, 0.85, -0.2], at: [0, 1, -1], reach: 5.2 }), door = new THREE.PointLight(0xcfdcf0, 5, 8, 1.6), deep = new THREE.PointLight(0xff8a4a, 2.2, 4, 2); scene.add(door, deep); const extra = new THREE.DirectionalLight(0xffe6cc, 0); extra.position.set(6, 4, 3); scene.add(extra, extra.target); door.position.set(0.2, 1.9, 6.2);
const lamp = lantern(3.2); scene.add(lamp);
const skin = createSkin(), her = figure('her'), boy = figure('boy'); scene.add(her.group, boy.group); skin.uniforms.uWet.value = 0.46; skin.uniforms.uFungus.value = 0.38; skin.setAgitation(0.25);
const bits = createBits(scene), puffs = createPuffs(scene), rnd = random(5);

// ---------------------------------------------------------------- a place: its stone and timber, its growth, the piece that shuts it
const built = {}, solidClip = (P, f) => { const lo = P.floorAt ?? 0, hi = P.tall ? (x, y) => y - P.tall : (x, y) => (y - vaultAt(x) - 0.03) * 0.9; return (x, y, z) => Math.max(f(x, y, z), Math.abs(x) - X - 0.02, hi(x, y), lo - 0.03 - y, P.box.z0 + 0.05 - z, z - P.box.z1 + 0.05); };
function placeOf(P) {
  if (built[P.id]) return built[P.id]; const b = P.build(), f = solidClip(P, P.field); scene.add(b.group); b.f = f;
  const planes = [{ n: [0, 1, 0], d: P.floorAt ?? 0 }, { n: [0, 1, 0], d: 0 }, { n: [1, 0, 0], d: -X }, { n: [-1, 0, 0], d: -X }, ...(b.part.wall ? [{ n: [0, 0, 1], d: 0 }] : [])]; b.body = bodyMesh(grow({ f, box: P.box, cell: CFG.cell, planes, steep: 2.4 }), skin.material); b.group.add(b.body); b.face = null;
  // the sheet in the half-door is no margin: it is as red as the rest
  if (P.glow) { const q = b.body.geometry.attributes.position, e = b.body.geometry.attributes.aEdge; for (let i = 0; i < q.count; i++) if (Math.abs(q.getX(i)) < 0.68 && q.getY(i) > 1.0 && q.getY(i) < 2.06 && q.getZ(i) < 0.02 && q.getZ(i) > -0.32) e.setX(i, 0.95); }
  // the pieces that shut it. A slab is grown once, stiff, with the same skin
  b.shuts = (P.shutBy || []).map(s => { if (s.kind === 'move') { const o = b.moves[s.what]; return { ...s, o, p0: o.position.clone(), r0: o.rotation.clone() }; } const [w, h, d] = s.s, c = Math.cos(s.tilt || 0), sn = Math.sin(s.tilt || 0), g = grow({ f: (x, y, z) => { const u = x * c + y * sn, v = -x * sn + y * c, a = Math.abs(u) - w + 0.03, e = Math.abs(v) - h + 0.03, q = Math.abs(z) - d - 0.04 * Math.sin(3 * x + 2 * y); return Math.max(a, e, q) + 0.02 * Math.sin(7 * x + 5 * y) * Math.sin(6 * z + 3 * x); }, box: { x0: -w * 1.5 - 0.3, x1: w * 1.5 + 0.3, y0: -h - w * Math.abs(sn) - 0.2, y1: h + w * Math.abs(sn) + 0.2, z0: -d - 0.15, z1: d + 0.15 }, cell: Math.max(0.045, Math.min(CFG.cell, d * 0.6)), planes: [], edge: () => 0.8 }), o = bodyMesh(g, skin.material); o.position.set(...s.at); b.group.add(o); return { ...s, o, p0: new THREE.Vector3(...s.at).add(new THREE.Vector3(...s.from)), r0: new THREE.Euler(), to: s.at }; });
  return built[P.id] = b;
}
function shut(b, k) { for (const s of b.shuts) { const o = s.o; if (s.to) o.position.set(...s.p0.toArray().map((v, i) => lerp(v, s.to[i], k))); else o.position.copy(s.p0).add(new THREE.Vector3(...s.by).multiplyScalar(k)); if (s.turnTo) o.rotation.set(...['x', 'y', 'z'].map((a, i) => lerp(s.r0[a], s.turnTo[i], k))); else if (s.turn) o.rotation.set(s.r0.x + s.turn[0] * k, s.r0.y + s.turn[1] * k, s.r0.z + s.turn[2] * k); if (s.kind === 'slab') o.visible = k > 0.001 && S.growth; } }

// his shadow on the sheet: he alone, seen from his lantern, black on white
const shade = new THREE.WebGLRenderTarget(256, 256), eye = new THREE.PerspectiveCamera(58, 1, 0.1, 6), ink = new THREE.MeshBasicMaterial({ color: 0x000000 }), white = new THREE.Color(0xffffff), fall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.1), new THREE.MeshBasicMaterial({ color: 0x000000 })); eye.layers.set(1); boy.group.traverse(o => o.layers.enable(1)); lamp.traverse(o => o.layers.disable(1)); fall.layers.set(1); scene.add(fall); skin.uniforms.tShade.value = shade.texture;
function castShadow(P) { eye.position.set(...P.lampAt); eye.lookAt(P.lampAt[0] * 0.3, 1.45, 0); eye.updateMatrixWorld(); skin.uniforms.uShadeM.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse); fall.position.set(0.3 * Math.sin(3), lerp(3.6, 1.05, smooth(0, 0.8, S.shut)), -0.75); fall.rotation.z = 0.22; const r = st.renderer, bg = scene.background, en = scene.environment; scene.background = white; scene.environment = null; scene.overrideMaterial = ink; r.setRenderTarget(shade); r.clear(); r.render(scene, eye); r.setRenderTarget(null); scene.overrideMaterial = null; scene.background = bg; scene.environment = en; }

// ---------------------------------------------------------------- state
const S = { P: null, b: null, t: 0.9, growth: true, sizes: false, shut: 0, shutting: 0, push: -9, blows: 0, time: 0 };
const viewsOf = P => { const v = P.views, off = { off: true, free: 3, show: { cut: true } }; return { come: { label: 'As she comes in', from: v.come[0], at: v.come[1], fov: 50, wide: 2.3, free: 0.6 }, talk: { label: 'Where they talk', from: v.talk[0], at: v.talk[1], fov: 50, wide: 1.55, free: 0.8 }, his: { label: 'From his side', from: [-0.90, (P.boy.at[1] + 1.55), P.boy.at[2] - 0.75], at: [0.25, P.boy.at[1] + 1.0, P.boy.at[2] + 1.6], fov: 66, wide: 1.6, off: true, free: 1.2, show: { his: true } }, side: { label: 'Cutaway', from: v.side[0], at: v.side[1], fov: 36, wide: 6.2, ...off } }; };
function apply(id) {
  if (S.b) S.b.group.visible = false; S.P = PLACES.find(p => p.id === id); S.b = placeOf(S.P); S.b.group.visible = true; S.shut = S.shutting = 0; S.push = -9; bits.clear(); puffs.clear(); acts?.shut.setAttribute('aria-pressed', 'false');
  const B = S.P.boy, l = S.P.lampAt || [B.at[0] - 0.62, B.at[1] + (S.P.id === 'pit' ? 0.55 : 0.98), B.at[2] + (S.P.id === 'hatch' ? 0.05 : 0.30)]; skin.uniforms.uShade.value = S.P.glow ? 1 : 0; skin.uniforms.uLamp.value = 0; skin.uniforms.uLampAt.value.set(0, 1.42, -0.15); skin.uniforms.uLampR.value = 1.05; L.lantern.position.set(l[0] + 0.05, l[1] + 0.02, l[2] + 0.05); lamp.position.set(l[0], l[1] + 0.14, l[2]); skin.uniforms.uWound.value.set(...B.hit); deep.position.set(B.hit[0] - 0.1, B.at[1] + 0.35, B.hit[2] + 0.5);
  shut(S.b, 0); st.setViews(viewsOf(S.P), 'come'); say(); show(); people(); st.fresh();
}
function show() {
  const v = st.look.name, cut = v === 'side', b = S.b; for (const [k, p] of Object.entries(b.part)) p.visible = !(cut && (k.endsWith('right') || k.endsWith('top') || k === 'ceiling')) && !(v === 'his' && (k === 'his back' || k === 'far back')); b.body.visible = S.growth; if (b.face) b.face.visible = false; skin.material.clippingPlanes = null;
  if (cut && S.growth) { if (!b.face) { b.face = cutFace(b.f, 'x', S.P.cut ?? CFG.cut, S.P.box); b.group.add(b.face); } b.face.visible = true; knife.constant = S.P.cut ?? CFG.cut; skin.material.clippingPlanes = [knife]; } shut(b, S.shut); extra.intensity = v === 'side' ? 1.6 : 0; L.cold.intensity = CFG.cold * (v === 'side' ? 2.6 : 1);
  st.label({ sizes: S.sizes ? S.P.size : [], words: cut ? [[[S.P.her.at[0], (S.P.her.kneel ? 1.35 : 1.85), v === 'side' ? 2.4 : 1], 'she'], [[S.P.boy.at[0], S.P.boy.at[1] + 1.55, S.P.boy.at[2]], 'he']] : [] });
}
const knife = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.5);
function people() {
  const P = S.P, v = st.look.name, B = P.boy, H = P.her, t = S.t % CFG.every, talkTo = Math.atan2(H.at[0] - B.at[0], H.at[2] - B.at[2]), turn = clamp(((talkTo - B.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -1.15, 1.15), look = smooth(1.25, 1.65, t) * (1 - smooth(2.6, 3.0, t)), sad = S.shut > 0.5 ? 1 : 0;
  boy.pose(chop(boy.H, B.at, B.yaw, B.hit, sad ? 2 : t, { low: B.low || 0, tired: 0.4, head: [turn * look * 0.95 + (B.head?.[0] || 0) * look * 0.3, (B.head?.[1] || 0) * look + 0.05 * (1 - look) + (P.id === 'pit' ? -0.75 * look : 0)] }));
  if (P.talks && (v === 'talk' || v === 'his')) boy.pose({ ...stand(boy.H, P.talks.at, P.talks.yaw, { head: [0.10 * Math.sin(S.time * 0.7), -0.16 + 0.03 * Math.sin(S.time * 1.3)], breathe: S.time }), hands: [null, null] });
  const pushing = clamp(1 - Math.abs(S.time - S.push - 0.22) / 0.42), at = v === 'talk' || v === 'side' || v === 'his' ? H.at : [-0.58, -(P.step || 0), P.views.come[0][2] - 1.95], yaw = v === 'come' ? Math.PI - 0.10 : H.yaw, close = v !== 'come';
  let p = close && H.kneel ? kneel(her.H, at, yaw, { lean: 0.42, head: [0, 0.35] }) : stand(her.H, at, yaw, { lean: close ? H.lean || 0.08 : 0.06, head: close ? H.head || [0, 0.05] : [0, 0], breathe: S.time }); if (pushing > 0) { const f = [Math.sin(yaw), 0, Math.cos(yaw)], h = p.hip, r = i => [h[0] + f[0] * 0.52 + (i ? -1 : 1) * f[2] * -0.10, h[1] + (H.kneel && close ? 0.28 : 0.46), h[2] + f[2] * 0.52 + (i ? -1 : 1) * f[0] * 0.10], base = [0, 1].map(i => p.hands?.[i] || [h[0] + (i ? 1 : -1) * 0.2 * -f[2], h[1] - 0.03, h[2] + 0.05]); p = { ...p, lean: p.lean + 0.14 * pushing, hands: [0, 1].map(i => base[i].map((q, k) => lerp(q, r(i)[k], smooth(0, 0.7, pushing)))) }; } her.pose(p); her.group.visible = v !== 'his' || true;
}
function doPush() { S.push = S.time; sound.air?.(1); setTimeout(() => sound.air?.(0), 350); st.note('She pushes with all she has. ' + 'Nothing gives.', 3.2); if (AUTO) burst(); }
function burst() { const P = S.P, [cx, cy] = P.id === 'pit' ? [0, 0.1] : P.id === 'above' ? [0, 2.6] : P.id === 'gulf' ? [0, 0.4] : [0, 1.3]; for (let i = 0; i < 26; i++) puffs.put(cx + rnd(-1.2, 1.2), cy + rnd(-0.8, 0.8), P.id === 'gulf' ? rnd(-2, 0.4) : 0.35 + rnd(0, 0.3), rnd(-0.4, 0.4), rnd(0, 0.5), rnd(0.2, 0.9), { strong: 0.20, life: rnd(1.2, 2.4) }); for (let i = 0; i < 60; i++) bits.put(rnd(-1.4, 1.4), rnd(1.6, 2.3), rnd(0.1, 0.9), rnd(-0.2, 0.2), 0, rnd(0, 0.4), rnd() < 0.5 ? 0x8a7a66 : 0x4a3f36, 1.6); st.shake(0.05); sound.slam?.(0.5); S.wave = 0.01; }

// ---------------------------------------------------------------- panel
const pick = ui.pick({ name: 'place', label: 'What stands between them', columns: 2, options: PLACES.map(p => ({ id: p.id, label: p.name })), onPick: id => { sound.wake(); apply(id); } });
let acts = null; acts = ui.buttons([
  { name: 'push', label: 'Push it', strong: true, onClick: () => { sound.wake(); doPush(); } },
  { name: 'bare', label: 'Without growth', onClick: b => { S.growth = !S.growth; b.setAttribute('aria-pressed', String(!S.growth)); show(); st.fresh(); } },
  { name: 'shut', label: 'Shut it', onClick: b => { sound.wake(); if (S.shut > 0.5) { S.shut = S.shutting = 0; } else S.shutting = 1; b.setAttribute('aria-pressed', String(!!S.shutting)); if (AUTO) S.shut = S.shutting; show(); st.fresh(); } },
  { name: 'sizes', label: 'Sizes', onClick: b => { S.sizes = !S.sizes; b.setAttribute('aria-pressed', String(S.sizes)); show(); } },
]);
const where = ui.status(), idea = ui.text(''), gap = ui.text('What is open'), push = ui.text('What a push does'), shutT = ui.text('How it shuts'), good = ui.text('What speaks for it'), bad = ui.text('What speaks against it'), cost = ui.text('What it costs');
ui.text('')('For all of them: the growth here has been burnt, cut and healed so often that fire no longer opens it. And if one took all of it away, what people have built here would still keep her out.');
function say() { const P = S.P; where(P.where + '.'); idea(P.idea); gap(P.gap + '.'); push(P.push); shutT(P.shutText); good(P.good); bad(P.bad); cost(P.cost); }

st.onView(() => { if (!S.b) return; show(); people(); st.fresh(); });
st.onTick((dt, t) => {
  S.time = t; skin.update(t); const was = S.t % CFG.every; if (!AUTO || S.run) S.t += dt; const now = S.t % CFG.every;
  if (!S.shutting && was < 0.34 && now >= 0.34) { S.blows++; sound.chop?.(0.5); const h = S.P.boy.hit; for (let i = 0; i < 9; i++) bits.put(h[0], h[1], h[2] + 0.05, rnd(-1.1, 0.3), rnd(0.4, 1.8), rnd(-0.3, 1.1), rnd() < 0.6 ? 0x5a1a14 : 0xa05a48, 1.1); S.wave = 0.01; }
  if (S.wave) { S.wave += dt * 1.6; skin.uniforms.uWave.value = S.wave; skin.uniforms.uWaveAmt.value = 0.55 * Math.max(0, 1 - S.wave / 2.4); if (S.wave > 2.4) S.wave = 0; }
  if (S.time - S.push < 1 && S.time - S.push > 0.22 && S.last !== S.push) { S.last = S.push; burst(); }
  const target = S.shutting; if (S.shut !== target) { const k = S.shut; S.shut = target ? Math.min(1, S.shut + dt / (S.P.glow ? 2.2 : CFG.shut) * (0.35 + 1.6 * S.shut)) : 0; if (S.shut >= 1 && k < 1) { st.shake(0.09); sound.slam?.(1); burst(); } shut(S.b, S.shut); st.fresh(); }
  const flick = 1 + 0.06 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 14.1); L.lantern.intensity = CFG.lantern * flick * lerp(1, S.P.glow ? 0.0 : 0.9, S.P.glow ? smooth(0.6, 1, S.shut) : S.shut); if (S.P.glow) { skin.uniforms.uLamp.value = 0.52 * flick * (1 - smooth(0.55, 1, S.shut)); castShadow(S.P); lamp.userData.light.emissiveIntensity = 3.2 * (1 - smooth(0.6, 1, S.shut)); } else lamp.userData.light.emissiveIntensity = 3.2; L.torch.intensity = CFG.torch * (1 + (S.P.id === 'gulf' ? 2.6 : 0.7) * S.shut); bits.step(dt); puffs.step(dt); people();
});
document.body.addEventListener('pointerdown', () => sound.wake(), { once: true });
pick.set(PLACES.some(p => p.id === Q.get('place')) ? Q.get('place') : PLACES[0].id); if (Q.get('view')) st.view(Q.get('view'));
st.start();
Object.assign(window.__page, { S2: S, PLACES, go(place, view, t = 0.9, o = {}) { S.t = t; if (S.P.id !== place) pick.set(place); st.view(view); S.growth = !o.bare; S.sizes = !!o.sizes; S.shutting = S.shut = o.shut ? 1 : 0; show(); people(); __page.step(0.03); return st.look.name; } });
