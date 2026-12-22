// The Flesh, 07B: what holds the boy, where he strikes, and what his blows really do.
import { METRICS as M } from '../07-shared/metrics.js';
import { createSkin } from '../07-shared/skin.js';
import { ROOM, createBody } from '../06a-looks/body.js';
import { createRoom, surroundings, makePerson, makeHatchet } from '../06a-looks/room.js';
import { makeBoy, clamp, lerp, smooth, THREE } from './shapes.js';
import { IDEAS } from './ideas.js';

const CFG = {
  fov: 58, exposure: 1.08, ratio: 2, around: 1.25,
  views: {
    door: { label: 'From the door', at: [0, 1.12, 2.2], turn: 0.05, lift: 0.075, far: 4.2, wide: 3.3 },
    near: { label: 'What he strikes' },
    side: { label: 'Cutaway', at: [0, 1.0, 2.1], turn: 0.95, lift: 0.30, far: 5.6, wide: 4.6 },
    above: { label: 'Above', at: [0, 0.6, 2.2], turn: 0, lift: 1.34, far: 5.0, wide: 3.6 },
  },
  adult: [-1.18, 0, 4.25],
  torch: { angle: 0.92, soft: 0.95 },
  blow: { reach: 0.34, give: [0.10, 1.45, 2.5], wave: [1.15, 2.6], swell: [1.5, 3.0], wait: 0.55, most: 5, every: 4.4 },     // seconds after the blow starts
};
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1';
const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

// ---------------------------------------------------------------- scene
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: AUTO });
let ratio = AUTO ? 1 : Math.min(devicePixelRatio || 1, PHONE ? 1.6 : CFG.ratio);
renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = CFG.exposure;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0807); scene.fog = new THREE.Fog(0x0d0a08, 6, 15);
scene.environment = surroundings(renderer); scene.environmentIntensity = 0.42;
const camera = new THREE.PerspectiveCamera(CFG.fov, 1, 0.03, 40);

// the same skin three times: on the body, with raw meat where it is cut, and dried out
const skins = { skin: createSkin(), cutSkin: createSkin({ kind: 3 }), crust: createSkin({ dry: 0.92 }) };
const lining = createBody({ phone: true }); lining.shape((r, a, x, y, o) => { o.keep = 1; });
const flesh = new THREE.Mesh(lining.geometry, skins.skin.material); flesh.castShadow = flesh.receiveShadow = true; flesh.frustumCulled = false; scene.add(flesh);
const room = createRoom(scene); room.cask.visible = false; room.torch.angle = CFG.torch.angle; room.torch.penumbra = CFG.torch.soft;
const axe = makeHatchet(); axe.traverse(o => { if (o.isMesh && o.material.metalness > 0.5) o.material.color.set(0x4c5056); });
const boy = makeBoy(M.child, axe), adult = makePerson(M.character, 0x6d7580); scene.add(boy.group, adult.group);
adult.group.position.set(...CFG.adult); adult.group.rotation.y = Math.PI - 0.22;

const built = {};
function make(idea) {
  if (built[idea.id]) return built[idea.id];
  const group = new THREE.Group(); scene.add(group);
  const made = idea.build({ group, skin: skins.skin.material, cutSkin: skins.cutSkin.material, crust: skins.crust.material });
  return built[idea.id] = { ...made, group };
}

// splinters and drops thrown by a blow
const bits = (() => { const n = 90, p = new Float32Array(n * 3).fill(-9), v = new Float32Array(n * 3), life = new Float32Array(n), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x7a3a26, size: 0.024 })); m.frustumCulled = false; scene.add(m); let next = 0;
  return { throw(at, k) { for (let i = 0; i < k; i++) { const j = next++ % n, a = i * 2.399, s = 0.5 + 1.5 * ((i * 37) % 17) / 17; p.set([at.x, at.y, at.z], j * 3); v.set([Math.cos(a) * s * 0.7, 1.0 + Math.sin(a) * s * 0.7, 0.5 + s * 0.8], j * 3); life[j] = 0.9; } },
    step(dt) { for (let i = 0; i < n; i++) if (life[i] > 0) { life[i] -= dt; v[i * 3 + 1] -= 7 * dt; for (let c = 0; c < 3; c++) p[i * 3 + c] += v[i * 3 + c] * dt; if (life[i] <= 0 || p[i * 3 + 1] < 0.02) { life[i] = 0; p[i * 3 + 1] = -9; } } g.attributes.position.needsUpdate = true; } }; })();

// ---------------------------------------------------------------- sound, made in code, only after a tap
const sound = (() => { let ac = null, noise = null;
  const tone = ({ f = 200, to = f, d = 0.3, g = 0.2, pure = false, q = 1, at = 0 }) => { if (!ac) return; const t = ac.currentTime + at, o = ac.createGain(); o.gain.setValueAtTime(0.0001, t); o.gain.linearRampToValueAtTime(g, t + 0.012); o.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(ac.destination); let s; if (pure) { s = ac.createOscillator(); s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(o); } else { s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(b).connect(o); } s.start(t); s.stop(t + d + 0.05); };
  return { wake() { if (ac) return; try { ac = new AudioContext(); } catch { return; } noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; },
    blow(kind) { tone({ f: 120, to: 48, d: 0.22, g: 0.5, pure: true }); if (kind === 'floor') { tone({ f: 2600, to: 900, d: 0.09, g: 0.3, q: 2 }); tone({ f: 1500, to: 500, d: 0.12, g: 0.2, q: 3, at: 0.05 }); } else tone({ f: 900, to: 220, d: 0.13, g: 0.28, q: 1.4 }); },
    answer(k, kind) { tone({ f: 62 + 8 * k, to: 36, d: 2.0, g: 0.42, pure: true }); tone({ f: 240, to: 110, d: 1.8, g: 0.16, q: 1.2 }); if (kind !== 'floor') for (const t of [0.3, 0.75, 1.2]) tone({ f: 420 + 60 * k, to: 180, d: 0.18, g: 0.10, q: 9, at: t }); } }; })();

// ---------------------------------------------------------------- state
const S = { time: 0, idea: null, blows: 0, level: 0, broken: 0, hit: 0, give: 0, up: 0, down: 0, since: 99, answered: true, landed: true, anger: 0, auto: false, sizes: Q.get('sizes') === '1', shape: '' };
const look = { turn: 0, lift: 0, far: 4, at: new THREE.Vector3(), name: 'door', shake: 0 };
const note = t => { $('note').textContent = t; };
function setIdea(id) { const i = IDEAS.find(x => x.id === id) || IDEAS[0]; S.idea = i; for (const [k, b] of Object.entries(built)) b.group.visible = k === i.id; make(i).group.visible = true; again(); if (look.name) setView(look.name); }
function again() { Object.assign(S, { blows: 0, level: 0, broken: 0, hit: 0, give: 0, since: 99, answered: true, landed: true, anger: 0, auto: false, shape: '' }); note(''); paint(); }
function strike() {
  if (S.since < CFG.blow.wait) return false;
  if (S.blows >= CFG.blow.most) { S.auto = false; note('It has closed. Start again to see it once more.'); paint(); return false; }
  S.since = 0; S.answered = S.landed = false; S.blows++; paint(); return true;
}
const spotAt = () => { const v = S.idea.view.at; return new THREE.Vector3(v[0], v[1], v[2] + 0.08); };
function tick(dt) {
  S.time += dt; S.since += dt; const b = CFG.blow, t = S.since - b.reach, I = S.idea;
  if (S.auto && S.answered && S.since > b.every) strike();
  if (!S.landed && t >= 0) { S.landed = true; S.hit = 1; look.shake = 1; bits.throw(spotAt(), 22); sound.blow(I.id); note(`Blow ${S.blows}. ${I.works}`); }
  if (!S.answered && t >= b.wave[0]) { S.answered = true; sound.answer(S.blows, I.id); paint(); note(`Then it answers. ${I.truth}`); if (S.blows >= b.most) S.auto = false; }
  S.hit = Math.max(0, S.hit - dt / 0.30); S.give = S.blows && t >= 0 ? smooth(0, b.give[0], t) * (1 - smooth(b.give[1], b.give[2], t)) : 0;
  S.level = S.blows ? lerp(S.blows - 1, S.blows, smooth(b.swell[0], b.swell[1], t)) : 0; S.broken = S.blows ? S.blows - 1 + smooth(0, 0.45, t) : 0;
  S.anger = lerp(S.anger, clamp(0.12 + 0.17 * S.level + 0.25 * S.give), 1 - Math.exp(-dt * 1.6));
  const c = S.since; S.up = S.blows ? smooth(0, b.reach * 0.62, c) * (1 - smooth(b.reach * 0.62, b.reach, c)) : 0; S.down = S.blows ? smooth(b.reach * 0.62, b.reach, c) * (1 - smooth(b.reach + 0.12, b.reach + 0.7, c)) : 0;
  const w = clamp((t - b.wave[0]) / (b.wave[1] - b.wave[0])), on = S.blows && t > b.wave[0] ? 1 : 0;
  for (const s of Object.values(skins)) { const U = s.uniforms; U.uWound.value.copy(spotAt()); U.uWave.value = 0.15 + 5.2 * w; U.uWaveAmt.value = on * (1 - smooth(0.72, 1, w)) * (s === skins.crust ? 0 : 1); s.setAgitation(S.anger); s.danger({ sweat: s === skins.crust ? 0 : 0.8 * smooth(0.2, 1, S.anger) }); s.update(S.time); }
  // the shape is only worked out again while something moves
  const key = `${I.id} ${S.level.toFixed(3)} ${S.hit.toFixed(2)} ${S.give.toFixed(2)} ${S.broken.toFixed(2)}`; if (key !== S.shape) { S.shape = key; built[I.id].set(S); renderer.shadowMap.needsUpdate = true; if (S.sizes) drawSizes(); }
  if (S.up || S.down) renderer.shadowMap.needsUpdate = true;
  const at = I.stand(S), st = I.boy.step, k = S.blows ? smooth(0.05, b.reach, c) * (1 - smooth(b.reach + 0.35, b.reach + 1.1, c)) : 0; boy.group.position.set(at[0] + st[0] * k, at[1] + st[1] * k, at[2] + st[2] * k); boy.group.rotation.y = I.boy.yaw; boy.pose(I.pose(S));
  adult.left.up.rotation.set(-0.12, 0, -0.10); adult.right.up.rotation.set(-0.25, 0, 0.1); adult.right.lo.rotation.x = adult.left.lo.rotation.x = -0.25; adult.group.visible = look.name !== 'near';
  bits.step(dt); look.shake = Math.max(0, look.shake - dt / 0.28);
  room.lamp.position.set(...I.lamp); room.lantern.position.set(I.lamp[0], I.lamp[1] - 0.14, I.lamp[2]); room.lamp.intensity = 4.4 * (1 + 0.05 * Math.sin(S.time * 9.1) + 0.04 * Math.sin(S.time * 14.7));
  $('exit').textContent = I.exit(S.level); $('exit').className = I.open(S.level) ? 'open' : 'shut';
}

// ---------------------------------------------------------------- sizes: lines in the room, numbers on the screen
const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd9a0, depthTest: false, transparent: true })); lines.renderOrder = 9; lines.frustumCulled = false; scene.add(lines);
let tags = [];
function drawSizes() {
  lines.visible = S.sizes; const P = [], list = S.sizes ? S.idea.sizes(S.level) : [];
  for (const [a, b] of list) { P.push(...a, ...b); const d = [0, 1, 2].map(i => Math.abs(b[i] - a[i])), up = d[1] > d[0] && d[1] > d[2]; for (const e of [a, b]) P.push(e[0] - (up ? 0.05 : 0), e[1] - (up ? 0 : 0.05), e[2], e[0] + (up ? 0.05 : 0), e[1] + (up ? 0 : 0.05), e[2]); }
  lines.geometry.dispose(); lines.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const box = $('tags'); while (box.children.length < list.length) box.append(document.createElement('span')); while (box.children.length > list.length) box.lastChild.remove();
  tags = list.map(([a, b, text], i) => { const el = box.children[i]; if (el.textContent !== text) el.textContent = text; return { el, p: new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) }; });
}
const V = new THREE.Vector3();
function placeTags() { const w = canvas.clientWidth, h = canvas.clientHeight; for (const { el, p } of tags) { V.copy(p).project(camera); const on = V.z < 1 && Math.abs(V.x) < 1.1 && Math.abs(V.y) < 1.1; el.style.display = on ? '' : 'none'; if (on) { const x = clamp((V.x * 0.5 + 0.5) * w, 46, w - 46), y = clamp((-V.y * 0.5 + 0.5) * h, 14, h - 14); el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } } }

// ---------------------------------------------------------------- camera
const viewOf = name => name === 'near' ? S.idea.view : CFG.views[name];
function setView(name) { if (!CFG.views[name]) return false; const v = viewOf(name); look.name = name; look.turn = v.turn; look.lift = v.lift; look.at.set(...v.at); look.far = fitFar(v); paint(); return true; }
function fitFar(v) { const h = Math.tan(CFG.fov * Math.PI / 360); return Math.max(v.far, v.wide / 2 / (h * camera.aspect)); }
function aim() {
  look.turn = clamp(look.turn, -CFG.around, CFG.around); look.lift = clamp(look.lift, -0.45, 1.36); look.far = clamp(look.far, 0.32, 11);
  const c = Math.cos(look.lift), k = look.shake * look.shake * 0.010; camera.position.set(look.at.x + look.far * Math.sin(look.turn) * c, look.at.y + look.far * Math.sin(look.lift), look.at.z + look.far * Math.cos(look.turn) * c);
  camera.position.x += k * Math.sin(S.time * 90); camera.position.y += k * Math.cos(S.time * 71); camera.lookAt(look.at);
}
const touches = new Map(); let pinch = null; const freed = () => { if (look.name) { look.name = ''; paint(); } };
const pinchNow = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function pan(dx, dy) { const k = 2 * look.far * Math.tan(CFG.fov * Math.PI / 360) / canvas.clientHeight, r = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1); look.at.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); look.at.x = clamp(look.at.x, -1.6, 1.6); look.at.y = clamp(look.at.y, 0.1, 2.7); look.at.z = clamp(look.at.z, 0, 5); }
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = touches.size === 2 ? pinchNow() : null; $('hint').classList.add('gone'); });
canvas.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (touches.size === 1) { if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else { look.turn -= dx * 0.006; look.lift += dy * 0.006; } } else if (touches.size === 2 && pinch) { const n = pinchNow(); if (n.d > 1 && pinch.d > 1) look.far *= pinch.d / n.d; pan(n.x - pinch.x, n.y - pinch.y); pinch = n; } if (dx || dy) freed(); });
const lift = e => { touches.delete(e.pointerId); pinch = touches.size === 2 ? pinchNow() : null; }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); look.far *= Math.exp(e.deltaY * 0.0012); freed(); $('hint').classList.add('gone'); }, { passive: false });

// ---------------------------------------------------------------- controls on screen
const press = (el, on) => el.setAttribute('aria-pressed', String(!!on)), ui = { views: {}, ideas: {} };
function button(parent, text, go) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', () => { sound.wake(); go(); }); parent.append(b); return b; }
for (const [k, v] of Object.entries(CFG.views)) ui.views[k] = button($('views'), v.label, () => setView(k));
for (const i of IDEAS) ui.ideas[i.id] = button($('ideas'), i.name, () => { setIdea(i.id); });
$('strike').addEventListener('click', () => { sound.wake(); S.auto = false; strike(); });
$('auto').addEventListener('click', () => { sound.wake(); S.auto = !S.auto; if (S.auto && S.blows >= CFG.blow.most) again(), S.auto = true; if (S.auto && S.answered) strike(); paint(); });
$('again').addEventListener('click', again);
$('sizes').addEventListener('click', () => { S.sizes = !S.sizes; drawSizes(); paint(); });
function paint() {
  for (const [k, b] of Object.entries(ui.views)) press(b, look.name === k); for (const [k, b] of Object.entries(ui.ideas)) press(b, S.idea?.id === k); press($('sizes'), S.sizes); press($('auto'), S.auto); if (!S.idea) return;
  const I = S.idea; $('side').textContent = I.side; $('holds').textContent = I.holds; $('strikes').textContent = I.strikes; $('truth').textContent = I.truth; $('gauge').textContent = I.gauge.replace('Read it by ', 'By '); $('she').textContent = I.she;
  $('answer').style.visibility = S.blows && S.answered ? '' : 'hidden'; $('strike').textContent = S.blows ? `He strikes (${S.blows} of ${CFG.blow.most})` : 'He strikes';
}

// ---------------------------------------------------------------- frames
function resize() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (look.name && S.idea) look.far = fitFar(viewOf(look.name)); if (S.shape) render(); }
function render() { aim(); const out = Math.max(0, Math.abs(camera.position.x) - ROOM.w / 2, camera.position.y - ROOM.h, -camera.position.z); room.cold.intensity = room.coldAt * (1 + 4 * smooth(0, 1.2, out)); renderer.render(scene, camera); placeTags(); }
let last = 0, slow = 0, seen = 0;
function loop(now) {
  const real = (now - last) / 1000 || 0, dt = Math.min(0.05, real); last = now; tick(dt); render();
  if (real < 0.5) { slow += real; if (++seen === 45) { const avg = slow / seen; if (avg > 0.036 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); renderer.setPixelRatio(ratio); resize(); } slow = seen = 0; } }
  requestAnimationFrame(loop);
}
setIdea(Q.get('idea') || 'pen'); new ResizeObserver(resize).observe(canvas); resize(); setView(CFG.views[Q.get('view')] ? Q.get('view') : 'door'); tick(1 / 60); drawSizes(); $('wait').hidden = true;
if (!AUTO) requestAnimationFrame(t => { last = t; loop(t); });

window.__boy = {
  idea: setIdea, view: setView, strike, again, sizes(on) { S.sizes = on; drawSizes(); paint(); },
  step(s) { for (let t = s; t > 1e-6; t -= 0.1) tick(Math.min(0.1, t)); render(); },
  // straight to the state after n blows
  after(n) { again(); S.blows = n; S.since = 60; S.answered = true; paint(); tick(1 / 60); for (let i = 0; i < 40; i++) S.anger = lerp(S.anger, 0.12 + 0.17 * n, 0.3); tick(1 / 60); render(); },
  cam({ at, ...o }) { Object.assign(look, o); if (at) look.at.set(...at); look.name = ''; }, state: () => ({ idea: S.idea.id, blows: S.blows, level: +S.level.toFixed(2), give: +S.give.toFixed(2), exit: S.idea.exit(S.level), triangles: renderer.info.render.triangles, ratio }),
  THREE, scene, camera, boy, renderer, room, skins, flesh, built,
};
