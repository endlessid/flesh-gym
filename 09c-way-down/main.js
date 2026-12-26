// The Flesh, 09C: how the boy got down into the cellar. Seven ways, each in its own bit of house, on three moments: last night, when
// nobody saw it, the morning after, when she finds the place, and the way back, if he listens to her.
import { createStage, THREE, AUTO, PHONE, Q, clamp } from '../09-shared/stage.js';
import { METRICS as M } from '../09-shared/metrics.js';
import { figure, hatchet, lantern } from '../09-shared/people.js';
import { createSkin } from '../09-shared/skin.js';
import { createBits, createPuffs } from '../09-shared/fx.js';
import { sound } from '../09-shared/sound.js';
import { createBody, END } from './growth.js';
import { SLICE } from './build.js';
import { dashes, crossing, fitCard } from './things.js';
import { WAYS } from './ways.js';
import { check } from './sizes.js';

const CFG = {
  cell: PHONE ? 0.085 : 0.068,
  strike: 2.8,                                      // seconds between two of his blows, while she stands upstairs
  hold: 1.1,                                        // seconds he stands below before it gets dark and morning comes
  light: {                                          // sky, sun from the lane, front light of the cutaway, his light in the opening, his lantern
    night: { sky: 1.05, sun: 1.1, front: 1.0, fill: 0.35, hole: 0, lamp: 5.2, skyC: 0x9fb4d6, groundC: 0x4a4648, sunC: 0xa9bfe6 },
    day: { sky: 1.15, sun: 2.6, front: 1.1, fill: 0.55, hole: 1, lamp: 3.0, skyC: 0xc9d4e2, groundC: 0x5c4a38, sunC: 0xe6edf7 },
  },
  colour: { path: 0xa9e6d6, shut: 0xff6a4a },
};
const MOMENTS = [{ id: 'night', label: 'Last night' }, { id: 'morning', label: 'This morning' }, { id: 'back', label: 'If he listens' }];
const st = createStage({ title: '09C · How he got down', exposure: 1.32, background: 0x14120f, env: 0.40, fov: 52 }), { scene, ui } = st;

// ---------------------------------------------------------------- light
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1), sun = new THREE.DirectionalLight(0xffffff, 1), front = new THREE.DirectionalLight(0xfff1df, 1), hole = new THREE.PointLight(0xffa14d, 0, 4.2, 1.7), lamp = new THREE.PointLight(0xffb066, 0, 5.5, 1.8); scene.add(hemi, sun, sun.target, front, front.target, hole, lamp);
sun.position.set(-4.6, 6.4, 2.6); sun.target.position.set(0.6, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(PHONE ? 1024 : 2048, PHONE ? 1024 : 2048); { const c = sun.shadow.camera; c.left = -4.6; c.right = 4.6; c.top = 5; c.bottom = -5; c.near = 0.5; c.far = 16; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; } front.position.set(-3, 3.5, 9); front.target.position.set(0.5, -1.2, 0);

// ---------------------------------------------------------------- who and what
const skin = createSkin(); skin.salve(10, { age: 60, morning: 1 }); skin.uniforms.uWet.value = 0.52;
const boy = figure('boy'), her = figure('her'); scene.add(boy.group, her.group);
const belt = hatchet(); belt.scale.setScalar(0.92); belt.position.set(-0.142, -0.215, 0.0); belt.rotation.set(0.10, 0, -0.06); boy.torso.add(belt);
const light = lantern(); scene.add(light); const cord = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: 0xb79a6a })); cord.frustumCulled = false; scene.add(cord);
boy.group.traverse(o => { o.castShadow = false; });                                       // the shadows are drawn once and he moves
const shirt = boy.cloth.color.clone(), bits = createBits(scene, { n: 160, size: 0.016, floor: -9 }), puffs = createPuffs(scene, { n: 24, size: 0.6 });

const S = { way: null, moment: 'morning', t: 0, playing: false, wait: 0, sizes: false, site: null, body: null, time: 0, cue: 0 };
const sites = {}, bodies = {}, paths = {}, card = fitCard(st.canvas.parentElement);
const night = () => S.moment === 'night', acts = () => night() ? S.way.down : S.moment === 'back' ? S.way.up : null, sawn = () => !!st.views()[st.look.name]?.sawn;
function siteOf(W) { if (!sites[W.id]) { const s = sites[W.id] = W.build(); s.done?.(); scene.add(s.group); s.group.visible = false; } return sites[W.id]; }
function bodyOf(W, state) { const k = `${W.id} ${state}`; if (!bodies[k]) { bodies[k] = createBody(W.growth[state], skin.material, CFG.cell, W.saw ?? 0); scene.add(bodies[k].mesh); } return bodies[k]; }
function pathOf(W) { if (!paths[W.id]) { const g = paths[W.id] = new THREE.Group(); g.lines = W.path.map(p => dashes(p.points, CFG.colour.path, p)); g.add(...g.lines); if (W.shut) { g.cross = crossing(W.shut, CFG.colour.shut); g.add(g.cross); } scene.add(g); } return paths[W.id]; }

// Inside the house one stands still and looks about, so that nobody ends up in a wall: the stage's walking camera, on a walk of no length.
// from, at: where the eyes are and what they look at. A narrow picture gets a wider angle instead of more distance
const EYE = 1.6, shape = 1.07;
function eyes(v) { const a = [v.from[0], v.from[1] - EYE, v.from[2]], b = [v.at[0], v.at[1] - EYE + 0.42, v.at[2]], k = Math.max(1, shape / st.aspect()); return { ...v, route: [a, b], eye: EYE, back: 0, ahead: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), start: 0, fov: Math.atan(Math.tan(v.fov * Math.PI / 360) * k) * 360 / Math.PI, hint: 'Drag to look around · pinch to zoom' }; }
const knife = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), side = new THREE.Plane(new THREE.Vector3(1, 0, 0), -SLICE.x0 - END);
function viewsOf(W) {
  const v = W.views, names = { finds: S.moment === 'morning' ? 'What she finds' : 'From the lane', closer: 'Closer', cut: 'Cutaway', below: 'From below' };
  // on a narrow screen the buttons and the note take a share of the height, so the cutaway stands a little further off
  const cut = { from: [-5.15, 3.15, 14.1], at: [0.46, 0.06, -0.3], ...v.cut }, k = st.canvas.clientWidth < 700 ? 1.09 : 1; cut.from = cut.from.map((x, i) => cut.at[i] + (x - cut.at[i]) * k);
  return { finds: eyes({ fov: 55, ...v.finds, label: names.finds }), closer: eyes({ fov: 50, ...v.closer, label: names.closer }), cut: { fov: 31.5, wide: 6.3, off: true, free: 1.2, sawn: true, ...cut, label: names.cut }, below: eyes({ fov: 56, ...v.below, label: names.below }) };
}
// everything that depends on which way, which moment and which view
function apply(view) {
  const W = S.way, state = night() ? 'night' : 'morning', site = siteOf(W), body = bodyOf(W, state); if (S.site && S.site !== site) S.site.group.visible = false;
  for (const b of Object.values(bodies)) { b.mesh.visible = false; if (b.sawn) b.sawn.visible = false; } for (const p of Object.values(paths)) p.visible = false;
  S.site = site; S.body = body; site.group.visible = body.mesh.visible = true;
  const L = CFG.light[night() ? 'night' : 'day']; hemi.color.set(L.skyC); hemi.groundColor.set(L.groundC); hemi.intensity = L.sky; sun.color.set(L.sunC); sun.intensity = L.sun * (W.light.sun ?? 1);
  st.setViews(viewsOf(W), view || 'finds'); if (view && st.look.name !== view) st.view(view); say(); pose(); look(); st.note(night() ? 'Last night. Nobody in the game sees this.' : S.moment === 'back' ? W.blocked || '' : '');
}
function look() {
  if (!S.site) return; const W = S.way, cut = sawn(), L = CFG.light[night() ? 'night' : 'day']; S.site.show(cut); knife.constant = W.saw ?? 0; skin.material.clippingPlanes = cut ? [knife, side] : null; for (const o of S.body.films) o.material.clippingPlanes = skin.material.clippingPlanes; for (const o of S.site.when || []) { const u = o.userData; o.visible = (!u.when || u.when.includes(S.moment)) && (!u.view || (u.view === st.look.name && !night())); if (u.make && o.visible && u.sawn === cut) { o.add(u.make()); u.make = null; } } for (const b of Object.values(bodies)) if (b.sawn) b.sawn.visible = false; if (cut) { const f = S.body.face(); if (!f.parent) scene.add(f); f.visible = true; }
  const G = st.look.name === 'below' && W.light.below ? { ...W.light, colour: 0xc9dcf5, ...W.light.below } : cut && W.light.cut ? { ...W.light, ...W.light.cut } : W.light; hole.color.set(G.colour ?? 0xff9f4a); hole.position.set(...G.at); hole.intensity = L.hole * (G.strong ?? 5); hole.distance = G.reach ?? 2.6;
  const V = st.views()[st.look.name]; if (cut) { front.color.set(0xfff1df); front.position.set(-3, 3.5, 9); front.target.position.set(0.5, -1.2, 0); front.intensity = L.front; } else { front.color.set(0xe9eef6); front.position.set(...V.from); front.target.position.set(...V.at); front.intensity = V.fill ?? L.fill; } hemi.intensity = L.sky * (cut ? 1.25 : 1) * (st.look.name === 'below' ? 0.8 : 1); pathOf(W).visible = cut && !S.playing; { const g = paths[W.id], back = S.moment === 'back'; if (g.cross) g.cross.visible = !night(); for (const d of g.lines) { d.up.visible = back && !g.cross; d.down.visible = !back; } } labels(); people(); st.fresh();
}
function labels() {
  const W = S.way, v = st.look.name, words = [...(W.words?.[`${S.moment} ${v}`] || [])], sizes = []; if (v === 'cut') words.push([[-2.62, 1.75, 0], 'granary'], [[-2.62, -2.55, 0], 'cellar']); if (S.sizes) { if (v === 'cut') sizes.push([[-2.35, M.house.cellarFloor, 0.3], [-2.35, 0, 0.3], `${(-M.house.cellarFloor).toFixed(2)} m`]); else sizes.push(...((!night() && W.sizes.views?.[v]) || (v === 'below' ? W.sizes.below || [] : W.sizes.lines))); }
  st.label({ sizes, words }); card.show(S.sizes ? W.sizes.hole : null, v === 'cut', !!st.page.note()); if (S.sizes && v !== 'cut') document.getElementById('hint').classList.add('gone');
}
function people() { const v = st.look.name, W = S.way; her.group.visible = S.moment === 'morning' && v !== 'closer' && (v !== 'finds' || !!W.her.finds); if (her.group.visible) her.pose(v === 'finds' ? W.her.finds() : W.her.cut()); }

// ---------------------------------------------------------------- him
function pose() {
  const W = S.way, a = acts(), p = a ? a.at(S.t) : W.busy(AUTO && !S.time ? 0.9 : S.time), now = boy.pose(p); belt.visible = !!p.empty; boy.cloth.color.set(p.coat ? W.coat : shirt); boy.group.visible = true;
  const at = p.lamp && p.lamp !== 'hand' ? p.lamp : [now.hands[0].x, now.hands[0].y, now.hands[0].z]; light.position.set(...at); lamp.position.set(at[0], at[1] - 0.06, at[2] + 0.24); const L = CFG.light[night() ? 'night' : 'day']; lamp.intensity = L.lamp * (p.lit ?? 1) * (1 + 0.05 * Math.sin(S.time * 9.1) + 0.04 * Math.sin(S.time * 14.7));
  const c = cord.geometry.attributes.position; cord.visible = !!p.empty && p.lamp !== 'hand' && !p.loose; if (cord.visible) { c.setXYZ(0, p.hip[0], p.hip[1], p.hip[2]); c.setXYZ(1, ...at); c.needsUpdate = true; } S.site.move?.(p, S.moment, S.t);
}
function play(on, from) { S.playing = on; if (from != null) { S.t = from; S.cue = -1; } S.wait = 0; if (buttons) { buttons.play.setAttribute('aria-pressed', String(on)); } look(); }
function finished() {
  if (night()) { S.wait += 1e-6; } else { S.playing = false; buttons.play.setAttribute('aria-pressed', 'false'); look(); }
}
st.onView((n, v) => { if (!S.site) return; if (v.route) { st.look.far = st.look.far0 = 1; S.fov = v.fov; } look(); });
st.canvas.addEventListener('wheel', e => { if (st.look.walk) st.look.far = clamp(st.look.far * Math.exp(e.deltaY * 0.0012), 0.45, 1.25); }, { passive: true });

// ---------------------------------------------------------------- panel
let buttons = null;
const pickWay = ui.pick({ name: 'way', label: 'How the boy got down into the cellar', columns: 2, small: true, options: WAYS.map(w => ({ id: w.id, label: w.name })), onPick: id => { S.way = WAYS.find(w => w.id === id); S.t = 0; S.playing = false; apply(st.look.name || 'finds'); if (S.moment !== 'morning') play(!AUTO, 0); else buttons?.play.setAttribute('aria-pressed', 'false'); } });
const pickMoment = ui.pick({ name: 'moment', label: 'When', options: MOMENTS, value: S.moment, onPick: id => { sound.wake(); const was = S.moment; S.moment = id; S.t = 0; apply(id === 'morning' ? (was === 'morning' ? st.look.name : 'finds') : 'cut'); if (id !== 'morning') play(!AUTO, 0); else play(false); } });
const slide = ui.slider({ name: 'time', left: 'Start', right: 'End', title: 'How far he has got', onInput: v => { const a = acts(); if (!a) return; S.playing = false; buttons.play.setAttribute('aria-pressed', 'false'); S.t = v / 100 * a.d; pose(); look(); } });
buttons = ui.buttons([{ name: 'play', label: 'Play', strong: true, onClick: () => { sound.wake(); if (S.moment === 'morning') { pickMoment.set('night'); return; } const a = acts(); play(!S.playing, S.t >= a.d - 0.02 ? 0 : S.t); } }, { name: 'sizes', label: 'Sizes', onClick: b => { S.sizes = !S.sizes; b.setAttribute('aria-pressed', String(S.sizes)); look(); } }]);
const status = ui.status(), idea = ui.text(''), sees = ui.text('What she sees first'), was = ui.text('What it was for'), follow = ui.text('Why she cannot follow'), back = ui.text('Can he come back'), good = ui.text('What speaks for it'), bad = ui.text('What speaks against it'), cost = ui.text('What it costs'); ui.text('Who is who')('He is the boy, ten years old. She is the player character, a grown woman, who comes in the morning.');
function say() {
  const W = S.way; idea(W.idea); sees(W.sees); was(W.was); follow(W.follow); back(W.back); good(W.good); bad(W.bad); cost(W.cost); status(W.status[0], W.status[1]); slide.el.closest('label').toggleAttribute('hidden', S.moment === 'morning');
  buttons.play.textContent = S.moment === 'back' ? (W.status[1] === 'bad' ? 'Play him trying' : 'Play him coming back') : 'Play him going down';
}

// ---------------------------------------------------------------- the loop
st.onTick((dt, t) => {
  S.time = t; if (st.look.walk) st.look.fov = S.fov * clamp(st.look.far, 0.45, 1.25); skin.update(t); skin.setAgitation(night() ? 0.05 : 0.20); bits.step(dt); puffs.step(dt); const a = acts();
  if (S.playing && a) {
    const was = S.t; S.t = Math.min(a.d, S.t + dt); if (!slide.held()) slide.set(S.t / a.d * 100, true); for (const m of a.moves) if (m.cue && m.t0 + (m.cueAt || 0) >= was && m.t0 + (m.cueAt || 0) < S.t) m.cue({ sound, bits, puffs, shake: st.shake });
    if (S.t >= a.d) { if (night()) { S.wait += dt; if (S.wait > CFG.hold && S.playing) { S.playing = false; const v = st.look.name; st.between('Then it grew again.\nThe next morning…', () => { pickMoment.set('morning', true); S.moment = 'morning'; S.t = 0; buttons.play.setAttribute('aria-pressed', 'false'); apply(v); }); } } else finished(); }
  }
  pose();
});
document.body.addEventListener('pointerdown', () => sound.wake(), { once: true });
if (MOMENTS.some(m => m.id === Q.get('when'))) { S.moment = Q.get('when'); pickMoment.set(S.moment, true); }
pickWay.set(WAYS.some(w => w.id === Q.get('way')) ? Q.get('way') : WAYS[0].id); if (Q.get('view')) st.view(Q.get('view'));
st.start();
Object.assign(window.__page, { W: WAYS, S2: S, boy, her, check, go(way, moment, view, k) { S.moment = moment; pickMoment.set(moment, true); S.way = WAYS.find(w => w.id === way); pickWay.set(way, true); S.playing = false; S.t = 0; apply(view || (moment === 'morning' ? 'finds' : 'cut')); if (view) st.view(view); if (k != null && acts()) S.t = k * acts().d; slide.set((k || 0) * 100, true); pose(); look(); __page.step(0.04); return `${way} ${moment} ${st.look.name}`; } });
