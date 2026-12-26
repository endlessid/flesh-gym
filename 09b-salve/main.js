// The Flesh, 09B: the salve. The evening before, the player character and the farmer smear something on the growth, and it answers.
// Nine answers. None is like fire, none changes the shape. Each at once, ten seconds later, and as she finds it the next morning.
import { createStage, THREE, AUTO, PHONE, Q, clamp, lerp, smooth } from '../09-shared/stage.js';
import { createHouse, HOUSE, bag, woods } from '../09-shared/house.js';
import { figure, stand, lantern, blend } from '../09-shared/people.js';
import { grow, bodyMesh, roomPlanes, block, cover, ramp, sin, len2, smin, smax, relief, drift, steps } from '../09-shared/body.js';
import { createSkin, SALVES } from '../09-shared/skin.js';
import { sound } from '../09-shared/sound.js';
import * as props from '../09-shared/props.js';
import { createPaint, strokePlan, twoAtTheWall, lay, along, lasts, PAUSE } from './paint.js';
import { ANSWERS } from './answers.js';

const CFG = {
  cell: PHONE ? 0.06 : 0.05,
  once: 0.55, ten: 12,                       // seconds since the salve went on, for the two still moments
  breath: 0.017, rate: 1.5,                  // it breathes more than elsewhere, so that one can see it stop
  lantern: 15, fill: 1.0, morning: 1.9,
  post: { x: 1.42, z: 0.10 },                // the post at the right, half sunk in it
  tile: 0.88, gap: 0.10,                     // the nine patches side by side
};
const st = createStage({ title: '09B · The salve', exposure: 1.22, background: 0x0d0a08, env: 0.34 }), { scene, ui } = st;

// ---------------------------------------------------------------- the place: a side of it in the granary, and a post
const house = createHouse({ bins: 'none', posts: false, cellar: false }); scene.add(house.group); { const p = bag(woods().beam, 12); p.box([CFG.post.x - 0.13, 0, CFG.post.z - 0.13], [CFG.post.x + 0.13, HOUSE.h, CFG.post.z + 0.13], { rough: 0.012 }); house.group.add(p.mesh()); }
{ const b = props.bucket(); b.position.set(-0.15, 0, 0.95); house.group.add(b); }
const skinned = (shape, amount) => { const d = [0, 0, 0]; return (x, y, z) => { drift(x, y, z, d); return Math.max(shape(x + d[0] * 0.6, y + d[1] * 0.4, z + d[2] * 0.6) - relief(x + 2.35, y + 0.4, z) * amount * ramp(-0.1, 0.3, y) - steps(y, x, z, 0.6, 0.022), HOUSE.x0 - 0.02 - x, HOUSE.z0 - 0.02 - z, y - HOUSE.h - 0.2); }; };
// in the evening its face stands beside the post. By the morning it has come forward everywhere but where the salve went
const evening = skinned((x, y, z) => smax(smax(z, x - 1.46 + 0.06 * sin(2 * y), 0.16), y - 2.72 - 0.10 * sin(1.7 * x), 0.35), 0.55);
const morning = skinned((x, y, z) => { const out = 0.62 * ramp(1.86, 2.16, y + 0.05 * sin(2.4 * x)) + 0.80 * ramp(-1.42, -1.85, x + 0.07 * sin(3 * y)); return smax(smax((z - out) * 0.75, x - 1.46 + 0.06 * sin(2 * y) - 0.5 * ramp(1.9, 2.3, y), 0.14), y - 3.3, 0.3); }, 0.55);
const skin = createSkin(), U = skin.uniforms, planes = roomPlanes(HOUSE), box = { x0: HOUSE.x0 - 0.1, x1: 2.3, y0: -0.05, y1: HOUSE.h + 0.25, z0: -0.7, z1: 1.35 };
U.uBreath.value = CFG.breath; U.uRate.value = CFG.rate; U.uWet.value = 0.62; U.uFungus.value = 0.35;
const bodies = [evening, morning].map(f => { const m = bodyMesh(grow({ f: (x, y, z) => Math.max(f(x, y, z), -0.62 - z), box, cell: CFG.cell, planes }), skin.material); scene.add(m); return m; });

// ---------------------------------------------------------------- the strokes: hers on the left, his on the right
const WALL = { x0: -1.75, y0: 0.05, wide: 3.35, high: 2.05 }, paint = createPaint({ ...WALL, px: PHONE ? 150 : 180 });
const PLAN = strokePlan(twoAtTheWall(11));
// a ladder behind it, seen through the clear strokes the next morning: where it leans, how high it ends, half its width
U.tPaint.value = paint.texture; U.uPaintBox.value.copy(paint.box); U.uPaint.value = 1; U.uLadder.value.set(0.02, 1.30, 0.17, 0.10);

// the post beside it answers as well in one of the nine: a thin plate in front of the wood, lit from its own pores
const wood = new THREE.Mesh(new THREE.PlaneGeometry(0.262, 1.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, t: U.uTime }, vertexShader: 'varying vec2 u; void main() { u = uv * vec2(.262, 1.9); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float k, t; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); } void main() { float g = n(u * vec2(95., 5.)) * .6 + n(u * vec2(210., 16.)) * .4, a = smoothstep(.44, .68, g) * smoothstep(.0, .5, n(u * vec2(9., 2.4) + 3.) - .12) * smoothstep(0., .3, u.y) * smoothstep(1.9, 1.3, u.y); gl_FragColor = vec4(vec3(.09, .78, .42) * (.8 + .2 * sin(t * .9 + u.y * 5.)), a * k); }' }));
wood.position.set(CFG.post.x, 1.0, CFG.post.z + 0.134); scene.add(wood); const side = wood.clone(); side.rotation.y = Math.PI / 2; side.position.set(CFG.post.x + 0.134, 1.0, CFG.post.z); scene.add(side);
// a line of salt on the floor, in front of it, that it has grown over: only in the first answer
const hands = [[-0.62, 1.02, 0.3], [0.62, 0.86, -0.35]].map(([x, y, a]) => { const h = props.handprint(0x000000, 1.05); h.position.set(x, y, 0.4); h.rotation.z = a; h.userData = { x, y }; scene.add(h); return h; });
const ray = new THREE.Raycaster(); const press = (h, mesh) => { ray.set(new THREE.Vector3(h.userData.x, h.userData.y, 2), new THREE.Vector3(0, 0, -1)); const q = ray.intersectObject(mesh, false)[0]; if (!q) return; h.position.copy(q.point).z += 0.012; const n = q.face.normal, z = h.rotation.z; h.rotation.set(-Math.asin(clamp(n.y, -1, 1)) * 0.8, Math.atan2(n.x, n.z) * 0.8, z); };
const HAND = { pales: 0xb59a86, drinks: 0x9a7560, shines: 0x020302, weeps: 0x5b2a24 };

// ---------------------------------------------------------------- nine patches side by side
const T = CFG.tile, STEP = T + CFG.gap, GRID = { x: 0, y: 1.6, z: 24 }, tilePaint = createPaint({ x0: 0, y0: 0, wide: T, high: T, px: 170 });
const TILE = strokePlan([['her', 0.12, 0.46, 0.50, 0.70], ['him', 0.72, 0.52, 0.40, 0.70], ['her', 0.16, 0.24, 0.60, 0.50], ['him', 0.74, 0.32, 0.36, 0.52], ['her', 0.36, 0.20, 0.72, 0.38], ['him', 0.50, 0.18, 0.18, 0.36]]);
const slab = grow({ f: (x, y, z) => Math.max(block(x, y, z, [T / 2, T / 2, -0.10], [T / 2 - 0.005, T / 2 - 0.005, 0.16], { round: 0.035 }) - relief(x * 1.0 + 3, y + 2.2, z) * 0.30, -0.16 - z), box: { x0: -0.06, x1: T + 0.06, y0: -0.06, y1: T + 0.06, z0: -0.22, z1: 0.24 }, cell: CFG.cell * 0.9, planes: [], edge: () => 1 });
const tiles = ANSWERS.map((a, i) => { const s = createSkin(), m = bodyMesh(slab, s.material), ox = GRID.x + (i % 3 - 1) * STEP - T / 2, oy = GRID.y + (1 - Math.floor(i / 3)) * STEP - T / 2; m.position.set(ox, oy, GRID.z); scene.add(m); s.salve(a.n); s.uniforms.tPaint.value = tilePaint.texture; s.uniforms.uPaint.value = 1; s.uniforms.uPaintBox.value.set(ox, oy, T, T); s.uniforms.uBreath.value = CFG.breath * 0.8; s.uniforms.uRate.value = CFG.rate; s.uniforms.uWet.value = 0.62; s.uniforms.uLadder.value.set(ox + 0.40, oy + 0.80, 0.13, 0.10); s.uniforms.uFoot.value = oy; if (a.id === 'shines') s.uniforms.uDim.value = 0.10; return { a, s, m, foot: [ox + T / 2, oy + 0.04, GRID.z + 0.2] }; });
lay(tilePaint, TILE, 0, 99, 0.001);
const board = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ color: 0x17110d, roughness: 1 })); board.position.set(0, GRID.y, GRID.z - 0.12); scene.add(board);

// ---------------------------------------------------------------- light and people
const sky = new THREE.HemisphereLight(0xb9c6d8, 0x4a382a, 0.6), lamp = new THREE.PointLight(0xffb871, CFG.lantern, 9, 2), key = new THREE.SpotLight(0xffd9b0, 30, 0, 0.8, 0.9, 2), day = new THREE.DirectionalLight(0xdfe8f5, 0), gridLamp = new THREE.PointLight(0xffc48a, 20, 9, 2), gridKey = new THREE.DirectionalLight(0xffdcb8, 0);
scene.add(sky, lamp, key, key.target, day, day.target, gridLamp); gridLamp.position.set(-0.6, 3.1, GRID.z + 3.2); lamp.position.set(-1.30, 2.02, 1.05); key.position.set(1.9, 2.7, 3.1); key.target.position.set(-0.2, 1.0, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 0.8; key.shadow.camera.far = 8; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 4; day.position.set(-3, 3.2, 4.5); day.target.position.set(0.2, 0.9, 0);
const cage = lantern(); cage.position.set(-1.30, 2.14, 1.05); scene.add(cage); const hook = bag(woods().old, 5); hook.beam([-1.30, 2.14, 1.05], [-1.30, HOUSE.h - 0.1, 1.05], 0.012, 0.012); scene.add(hook.mesh());
const her = figure('her'), man = figure('her', { colour: 0x7a5b3c, tool: false }); scene.add(her.group, man.group);

// ---------------------------------------------------------------- state
const S = { a: ANSWERS[0], when: 'ten', now: CFG.ten, dawn: 0, covered: 0, cover: false, play: 0, own: false, done: 0, last: null, t: 0, chosen: false };
const live = () => S.play > 0 || S.own;
const VIEWS = {
  all: { label: 'All nine', from: [0, GRID.y + 0.20, GRID.z + 4.0], at: [0, GRID.y + 0.20, GRID.z], fov: 46, wide: 3.42, free: 0.7, hint: ' ' },
  close: { label: 'Close', from: [-0.05, 1.22, 2.25], at: [0.02, 1.06, 0], fov: 46, wide: 1.62, free: 0.9 },
  room: { label: 'From where she stands', from: [-1.05, 1.86, 4.05], at: [-0.05, 1.08, 0], fov: 50, wide: 3.1, free: 0.9 },
};
function setTime() { U.uAge.value = S.now; U.uMorn.value = S.dawn; for (const t of tiles) { t.s.uniforms.uAge.value = S.now; t.s.uniforms.uMorn.value = S.dawn; } bodies[0].visible = !S.dawn; bodies[1].visible = !!S.dawn; }
function strokes(full = true) { paint.clear(); S.done = 0; if (full) { lay(paint, PLAN, 0, 99, 0.001); S.done = 99; } }
function light() {
  const dark = S.covered, m = S.dawn; sky.intensity = lerp(lerp(0.60, 1.5, m), 0.36, dark); sky.color.set(m ? 0xcfdcee : 0xb9c6d8); lamp.intensity = lerp(CFG.lantern * (m ? 0.30 : 1), 0.42, dark); key.intensity = lerp(m ? 10 : 30, 0.0, dark); key.color.set(m ? 0xe6ecf5 : 0xffd9b0); day.intensity = lerp(m ? CFG.morning : 0, 0, dark); scene.environmentIntensity = lerp(m ? 0.5 : 0.34, 0.06, dark); cage.userData.light.emissiveIntensity = lerp(2.6, 0.12, dark);
  gridLamp.intensity = 34; for (const o of [wood, side]) { o.material.uniforms.k.value = S.a.id === 'shines' ? smooth(2.5, 10, m ? 99 : S.now) * lerp(0.05, 1, dark) * (m ? 0.55 : 1) : 0; }
}
function people() {
  const t = S.now, day2 = S.dawn > 0, v = st.look.name; her.group.visible = v === 'room'; man.group.visible = v === 'room' && !day2; if (v !== 'room') return;
  if (day2) { her.pose(stand(her.H, [-0.72, 0, 1.55], Math.PI + 0.42, { breathe: 0 })); return; }
  // each follows their own strokes, and steps back once they are done
  const who = (f, name, at, yaw, arm) => { const mine = PLAN.filter(s => s.who === name), end = Math.max(...mine.map(s => s.t + s.long)); let q = null, pull = 0; const s = mine.find(q2 => t < q2.t + q2.long) || null, i = mine.indexOf(s); if (S.play && s) { const u = clamp((t - s.t) / s.long, 0, 1); q = along(s, u); if (t < s.t) { const p = i ? along(mine[i - 1], 1) : [at[0], 1.0], k = smooth(i ? s.t - PAUSE : 0, s.t, t); q = [lerp(p[0], s.a[0], k), lerp(p[1], s.a[1], k)]; pull = 0.13 * Math.sin(Math.PI * k); } }
    const back = S.play && !s ? smooth(end, end + 1.1, t) : S.play ? 0 : 1, floor = [at[0], 0, lerp(at[2], at[2] + 0.42, back)], base = stand(f.H, floor, yaw, { lean: 0.10 }), hands2 = [null, null]; if (q) hands2[arm] = [q[0], q[1], 0.16 + pull]; const working = { ...base, lean: 0.16, hands: hands2 }; f.pose(q ? working : base); };
  who(her, 'her', [-0.72, 0, 0.72], Math.PI, 0); who(man, 'him', [0.78, 0, 0.74], Math.PI, 1);
}
function say() {
  const a = S.a, m = S.dawn ? 'morning' : S.when; idea(`${a.salve}`); now({ once: a.once, ten: a.ten, morning: a.morning }[m]); means(a.means); boy(a.boy); good(a.good); bad(a.bad); cost(a.cost);
  const v = st.look.name; st.label(v === 'all' ? { words: tiles.map(t => [t.foot, t.a.name]) } : {});
  for (const h of hands) h.visible = S.dawn > 0 && v !== 'all' && !!HAND[a.id]; if (HAND[a.id]) for (const h of hands) h.traverse(o => { if (o.material) { o.material.color.set(HAND[a.id]); o.material.opacity = 0.8; } }); hands[1].visible = hands[1].visible && a.id === 'shines';
}
function choose(id, quiet) { S.a = ANSWERS.find(a => a.id === id); skin.salve(S.a.n); pick.set(id, true); const c = S.a.id === 'shines' && !(S.when === 'once'); setCover(c); if (!quiet && st.look.name === 'all') st.view('close'); say(); }
function setCover(v) { S.cover = v; acts?.cover.setAttribute('aria-pressed', String(v)); if (AUTO) S.covered = v ? 1 : 0; }
function moment(id) {
  S.play = 0; S.when = id; S.dawn = id === 'morning' ? 1 : 0; if (id !== 'morning') S.now = id === 'once' ? CFG.once : CFG.ten; else S.now = 60;
  if (!S.own) strokes(true); if (S.own) { S.own = false; acts.own.setAttribute('aria-pressed', 'false'); } setCover(S.a.id === 'shines' && id !== 'once'); acts?.play.setAttribute('aria-pressed', 'false'); setTime(); light(); people(); say(); st.fresh();
}

// ---------------------------------------------------------------- panel
const pick = ui.pick({ name: 'answer', label: 'How it answers', columns: 3, small: true, options: ANSWERS.map(a => ({ id: a.id, label: a.name })), onPick: id => { sound.wake(); choose(id); } });
const pickWhen = ui.pick({ name: 'when', label: 'When', options: [{ id: 'once', label: 'At once' }, { id: 'ten', label: 'Ten seconds later' }, { id: 'morning', label: 'The next morning' }], value: 'ten', onPick: id => { sound.wake(); if (id === 'morning' && !S.dawn) st.between('Then the night.', () => moment(id)); else moment(id); } });
let acts = null; acts = ui.buttons([
  { name: 'play', label: 'Play the evening', strong: true, onClick: () => { sound.wake(); if (S.play) return moment('ten'); if (st.look.name === 'all') st.view('close'); S.own = false; acts.own.setAttribute('aria-pressed', 'false'); strokes(false); S.play = 1; S.dawn = 0; S.when = 'once'; S.now = 0; pickWhen.set('once', true); setCover(false); acts.play.setAttribute('aria-pressed', 'true'); setTime(); say(); } },
  { name: 'own', label: 'Smear it yourself', onClick: () => { sound.wake(); if (S.own) return moment('ten'); if (st.look.name === 'all') st.view('close'); S.play = 0; S.own = true; S.dawn = 0; S.when = 'once'; pickWhen.set('once', true); strokes(false); S.now = 0.01; setCover(S.a.id === 'shines'); acts.play.setAttribute('aria-pressed', 'false'); acts.own.setAttribute('aria-pressed', 'true'); setTime(); light(); say(); st.note('Rub it on with your finger', 4); } },
  { name: 'cover', label: 'Cover the lantern', onClick: () => { sound.wake(); setCover(!S.cover); } },
]);
const idea = ui.text('What they smear on it'), now = ui.text('What one sees'), means = ui.text('What it tells her'), boy = ui.text('What it keeps of the boy'), good = ui.text('What speaks for it'), bad = ui.text('What speaks against it'), cost = ui.text('What it costs');
ui.text('')('In the first view, tap a patch to choose it. The salve only marks how the growth is drawn on the wall. None of the nine moves it. What it does in the night, she sees the next morning: it has come forward everywhere but where the salve went. What costs most is the same for all nine: two people smearing a wall, with the strokes appearing under their hands.');

// a finger on the wall
st.hands.down = e => { if (st.look.name === 'all') { const q = st.hit(e, tiles.map(t => t.m)); if (q) { S.tap = { x: e.clientX, y: e.clientY, id: tiles.find(t => t.m === q.object).a.id }; } return false; } if (!S.own) return false; const q = st.hit(e, [bodies[0]]); if (!q) return false; S.last = [q.point.x, q.point.y]; S.finger = e.pointerId; st.canvas.setPointerCapture?.(e.pointerId); paint.dab(S.last, [S.last[0] + 0.004, S.last[1]], S.now); sound.squelch?.(0.4); return true; };
st.hands.move = e => { if (!S.own || S.finger !== e.pointerId || !S.last) return false; const q = st.hit(e, [bodies[0]]); if (q) { const p = [q.point.x, q.point.y]; if (Math.hypot(p[0] - S.last[0], p[1] - S.last[1]) > 0.008) { paint.dab(S.last, p, S.now, { seed: 1 }); S.last = p; } } return true; };
st.hands.up = e => { if (S.finger === e.pointerId) { S.finger = null; S.last = null; } if (S.tap) { if (e.type === 'pointerup' && Math.hypot(e.clientX - S.tap.x, e.clientY - S.tap.y) < 12) { sound.wake(); choose(S.tap.id); } S.tap = null; } };

st.onView(n => { house.group.visible = n !== 'all'; for (const t of tiles) t.m.visible = n === 'all'; board.visible = n === 'all'; lamp.visible = key.visible = day.visible = n !== 'all'; gridLamp.visible = n === 'all'; if (S.ready) { people(); say(); light(); } st.fresh(); });
st.onTick((dt, t) => {
  skin.update(t); for (const s of tiles) s.s.update(t * 1); S.covered += clamp((S.cover ? 1 : 0) - S.covered, -dt * 1.6, dt * 1.6);
  if (S.play) { const before = S.now; S.now += dt; lay(paint, PLAN, before, S.now); const end = lasts(PLAN); if (before < end && S.now >= end) { S.when = 'ten'; pickWhen.set('ten', true); say(); } if (S.a.id === 'shines' && S.now > end + 1.4 && before <= end + 1.4) setCover(true); if (S.now > end + 11 && before <= end + 11) st.between('Then the night.', () => { moment('morning'); pickWhen.set('morning', true); }); if (Math.floor(before * 1.6) !== Math.floor(S.now * 1.6) && S.now < end) sound.squelch?.(0.25); people(); }
  else if (S.own) S.now += dt;
  if (live()) setTime();
  // a twitch now and then, so that it is seen to be alive; where it sleeps it does not follow
  const w = (t * 0.33) % 1; U.uWave.value = w * 3.4; U.uWaveAmt.value = 0.20 * Math.sin(Math.PI * w); U.uWound.value.set(-2.2, 0.5, 0); light();
});
document.body.addEventListener('pointerdown', () => sound.wake(), { once: true });
for (const h of hands) press(h, bodies[1]);
S.ready = true; strokes(true); st.setViews(VIEWS, 'all'); choose(ANSWERS.some(a => a.id === Q.get('answer')) ? Q.get('answer') : 'weeps', true); if (Q.get('answer')) st.view('close'); moment(Q.get('when') || 'ten'); pickWhen.set(S.when, true);
st.start();
Object.assign(window.__page, { S2: S, go(answer, when, view, covered) { choose(answer, true); moment(when); pickWhen.set(when, true); st.view(view || 'close'); if (covered != null) setCover(covered); __page.step(0.05); return st.look.name; }, own(points) { controls.own; for (let i = 1; i < points.length; i++) paint.dab(points[i - 1], points[i], S.now); } });
