// The Flesh, 06A: one body, what it is made of, how it shows danger, and where you would strike it.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../06-shared/metrics.js';
import { createSkin } from '../06-shared/skin.js';
import { ROOM, createBody, clamp, lerp, smooth } from './body.js';
import { createRoom, surroundings, makePerson, makeHatchet } from './room.js';
import { SPOTS } from './spots.js';

const CFG = {
  fov: 58, exposure: 1.05, ratio: 2, around: 1.25,        // how far round you can turn before you would be behind the wall
  // named views: what is looked at, from where (turn and lift in radians, distance in metres), how wide a strip must fit
  views: {
    room: { label: 'Whole', at: [0, 1.22, 0.6], turn: 0.09, lift: 0.045, far: 4.9, wide: 3.3 },
    spot: { label: 'Weak spot', at: [0, 1.03, 0.45], turn: 0.30, lift: 0.05, far: 1.75, wide: 1.5 },
    skin: { label: 'Skin', at: [1.32, 1.42, 1.55], turn: -1.02, lift: 0.02, far: 0.92, wide: 0.7 },
    cut: { label: 'Cutaway', at: [0, 1.15, 1.55], turn: 0.80, lift: 0.36, far: 6.3, wide: 5 },
  },
  boy: { at: [-0.80, 0.03, 1.12], step: [0.46, 0, 0.12] },          // where he stands, and how far he steps in to strike
  danger: { grow: 0.20, ease: 1.6, cool: 0.035 },            // a blow adds this much; how fast it rises; how fast it fades, per second
  blow: { reach: 0.34, give: [0.10, 1.45, 2.5], wave: [1.15, 2.6], swell: [1.5, 3.0], wait: 0.55, most: 5 },   // seconds after the blow starts
};
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1';
const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

// ---------------------------------------------------------------- scene
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: AUTO });
let ratio = AUTO ? 1 : Math.min(devicePixelRatio || 1, PHONE ? 1.6 : CFG.ratio);
renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = CFG.exposure;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0807); scene.fog = new THREE.Fog(0x0d0a08, 6, 15);
scene.environment = surroundings(renderer); scene.environmentIntensity = 0.42;
const camera = new THREE.PerspectiveCamera(CFG.fov, 1, 0.03, 40);

const CLAY = Q.get('clay') === '1';
const skin = createSkin(), body = createBody({ phone: PHONE });
const flesh = new THREE.Mesh(body.geometry, CLAY ? new THREE.MeshStandardMaterial({ color: 0x8a5048, roughness: 0.75, shadowSide: THREE.FrontSide }) : skin.material); flesh.castShadow = flesh.receiveShadow = true; flesh.frustumCulled = false; scene.add(flesh);
const room = createRoom(scene);
const boy = makePerson(M.child, 0x9a8a72), adult = makePerson(M.character, 0x6d7580), axe = makeHatchet(), hook = makeHatchet(0.78);
boy.group.position.set(...CFG.boy.at); boy.group.rotation.y = Math.PI - 0.72; boy.right.lo.add(axe); axe.position.y = -0.175 * boy.H; axe.rotation.set(Math.PI / 2 + 0.2, Math.PI / 2, 0);
adult.group.position.set(-0.98, 0, 2.62); adult.group.rotation.y = Math.PI - 0.30;
{ // the farmer's billhook: edge along the cut, head sunk in it, handle standing out of the wall
  const al = -0.62, tilt = 0.80, u = new THREE.Vector3(Math.cos(al), Math.sin(al), 0), z = new THREE.Vector3(0, 0, 1);
  const grip = u.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(z, Math.sin(tilt)), X = u.clone().multiplyScalar(Math.sin(tilt)).addScaledVector(z, -Math.cos(tilt)), Y = grip.clone().negate();
  hook.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); hook.scale.setScalar(1.25); hook.position.set(-0.05, ROOM.axis + 0.035, 0.36).addScaledVector(X, -0.095).addScaledVector(Y, -0.41);
}
scene.add(boy.group, adult.group, hook);

// drops and splinters thrown by a blow
const bits = (() => { const n = 90, p = new Float32Array(n * 3).fill(-9), v = new Float32Array(n * 3), life = new Float32Array(n), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 13, 0, 7); x.fill();
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x5a0f0a, size: 0.022, map: new THREE.CanvasTexture(c), alphaTest: 0.5 })); m.frustumCulled = false; scene.add(m); let next = 0;
  return { throw(at, k) { for (let i = 0; i < k; i++) { const j = next++ % n, a = i * 2.399, s = 0.5 + 1.5 * ((i * 37) % 17) / 17; p.set([at.x, at.y, at.z], j * 3); v.set([Math.cos(a) * s * 0.8, 0.5 + Math.sin(a) * s * 0.9, 0.7 + s], j * 3); life[j] = 0.9; } },
    step(dt) { for (let i = 0; i < n; i++) if (life[i] > 0) { life[i] -= dt; v[i * 3 + 1] -= 7 * dt; for (let c2 = 0; c2 < 3; c2++) p[i * 3 + c2] += v[i * 3 + c2] * dt; if (life[i] <= 0 || p[i * 3 + 1] < 0.02) { life[i] = 0; p[i * 3 + 1] = -9; } } g.attributes.position.needsUpdate = true; } }; })();

// ---------------------------------------------------------------- sound, made in code, only after a tap
const sound = (() => { let ac = null, noise = null, low = null;
  const tone = ({ f = 200, to = f, d = 0.3, g = 0.2, pure = false, q = 1, at = 0 }) => { if (!ac) return; const t = ac.currentTime + at, o = ac.createGain(); o.gain.setValueAtTime(0.0001, t); o.gain.linearRampToValueAtTime(g, t + 0.012); o.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(ac.destination); let s; if (pure) { s = ac.createOscillator(); s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(o); } else { s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(b).connect(o); } s.start(t); s.stop(t + d + 0.05); };
  return { wake() { if (ac) return; try { ac = new AudioContext(); } catch { return; } noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; },
    blow(kind) { tone({ f: 120, to: 48, d: 0.22, g: 0.5, pure: true }); tone({ f: 900, to: 220, d: 0.13, g: 0.28, q: 1.4 }); if (kind !== 'knot') tone({ f: 500, to: 160, d: 0.9, g: 0.13, q: 2.5, at: 0.08 }); else tone({ f: 1800, to: 700, d: 0.07, g: 0.2, q: 5 }); },
    answer(k) { tone({ f: 62 + 8 * k, to: 36, d: 2.0, g: 0.42, pure: true }); tone({ f: 95, to: 60, d: 1.9, g: 0.10, pure: true }); tone({ f: 240, to: 110, d: 1.8, g: 0.16, q: 1.2 }); } }; })();

// ---------------------------------------------------------------- state
const S = { time: 0, spot: SPOTS[0], calm: 0, heat: 0, show: { red: false, sweat: true, bruise: false, bristle: false }, blows: 0, level: 0, hit: 0, give: 0, since: 99, queued: 0, answered: true, boy: true, shape: '' };
const look = { turn: 0, lift: 0, far: 4, at: new THREE.Vector3(), name: '', shake: 0 };
const WAYS = {
  red: { name: 'Redder', says: 'The version from round 05, kept to compare with. It reads at once from anywhere, but says nothing about what this thing is.' },
  sweat: { name: 'Sweats', says: 'Dark juice is pressed out of its pores, beads up and runs. Some young fungi really do this when they are full of water. It reads best up close.' },
  bruise: { name: 'Bruises', says: 'It stains blue-black from the hurt outward, pores first. Some mushrooms really do this within moments of a cut. You see how far the anger has spread, but the room gets darker as it does.' },
  bristle: { name: 'Bristles', says: 'The pores shut, the skin draws tight toward the hurt and stands up in goose-flesh. No change of colour, only of posture, like an animal that has noticed you. The easiest to miss from far away.' },
};
function setSpot(id) {
  const s = SPOTS.find(x => x.id === id) || null; S.spot = s; S.blows = 0; S.level = S.hit = S.give = 0; S.since = 99; S.answered = true; S.shape = ''; S.heat = 0;
  skin.uniforms.uKind.value = s ? s.kind : 0; hook.visible = s?.id === 'cut'; note(''); paint();
}
function strike() {
  if (!S.spot) return false;
  if (S.since < CFG.blow.wait) return false;
  if (S.blows >= CFG.blow.most) { note('It has closed over. Start again to try another blow.'); return false; }
  S.since = 0; S.answered = false; S.landed = false; S.blows++; paint(); return true;
}
function note(text) { $('note').textContent = text; }

function tick(dt) {
  S.time += dt; S.since += dt;
  const b = CFG.blow, t = S.since - b.reach;                                   // seconds since the blade landed
  if (!S.landed && t >= 0 && S.blows) { S.landed = true; S.hit = 1; look.shake = 1; bits.throw(new THREE.Vector3(0, ROOM.axis, 0.62), S.spot.id === 'knot' ? 12 : 26); sound.blow(S.spot.id); note(`Blow ${S.blows}. ${S.spot.works}`); }
  if (!S.answered && t >= b.wave[0]) { S.answered = true; S.heat = Math.min(1, S.heat + CFG.danger.grow); sound.answer(S.blows); paint(); note(`Then it answers. ${S.spot.truth}`); }
  S.hit = Math.max(0, S.hit - dt / 0.30);
  S.give = S.blows && t >= 0 ? smooth(0, b.give[0], t) * (1 - smooth(b.give[1], b.give[2], t)) : 0;
  const before = Math.max(0, S.blows - 1); S.level = S.blows ? lerp(before, S.blows, smooth(b.swell[0], b.swell[1], t)) : 0;
  if (S.since > 5) S.heat = Math.max(0, S.heat - CFG.danger.cool * dt);
  const anger = clamp(S.calm + S.heat); S.anger = lerp(S.anger ?? anger, anger, 1 - Math.exp(-dt * CFG.danger.ease));
  const beat = S.time * lerp(1.05, 2.5, S.anger), pulse = 0.5 + 0.5 * Math.sin(beat) * (0.6 + 0.4 * Math.sin(beat * 0.5));
  const U = skin.uniforms, w = clamp((t - b.wave[0]) / (b.wave[1] - b.wave[0])), on = S.blows && t > b.wave[0] ? 1 : 0;
  U.uWave.value = 0.15 + 5.2 * w; U.uWaveAmt.value = on * (1 - smooth(0.72, 1, w)); U.uPulse.value = pulse; U.uSpill.value = S.spot && S.spot.id !== 'knot' ? clamp(0.16 * S.level + 0.75 * S.give * smooth(0, 1.1, t) + (S.blows ? 0.18 : 0)) : 0;
  U.uGlow.value = lerp(1, 0.4, S.give) * (1 + 0.5 * S.anger); U.uFill.value = lerp(0.85 + 0.13 * S.level, 0.03, smooth(0, 0.75, S.give)); U.uSize.value = 0.225 * (1 + 0.06 * S.level);
  skin.setAgitation(S.anger); skin.danger({ red: S.show.red ? S.anger : 0, sweat: S.show.sweat ? S.anger : 0, bruise: S.show.bruise ? S.anger : 0, bristle: S.show.bristle ? S.anger : 0 });
  skin.update(S.time);
  // the weak spot is the only part of the shape that moves
  const key = S.spot ? `${S.spot.id} ${S.level.toFixed(3)} ${S.hit.toFixed(2)} ${S.give.toFixed(2)} ${S.spot.id === 'soft' ? pulse.toFixed(2) : ''}` : 'none';
  if (key !== S.shape) { S.shape = key; body.shape(S.spot ? S.spot.shape({ level: S.level, hit: S.hit, give: S.give, pulse }) : () => {}); }
  // the boy: raise, swing, recover
  const c = S.since, up = S.blows ? smooth(0, b.reach * 0.62, c) * (1 - smooth(b.reach * 0.62, b.reach, c)) : 0, down = S.blows ? smooth(b.reach * 0.62, b.reach, c) * (1 - smooth(b.reach + 0.12, b.reach + 0.7, c)) : 0;
  const step = S.blows ? smooth(0.05, b.reach, c) * (1 - smooth(b.reach + 0.35, b.reach + 1.1, c)) : 0; boy.group.position.set(CFG.boy.at[0] + CFG.boy.step[0] * step, CFG.boy.at[1] + CFG.boy.step[1] * step, CFG.boy.at[2] + CFG.boy.step[2] * step);
  boy.right.up.rotation.set(-(0.55 + 1.9 * up + 0.72 * down), 0, 0.12 - 0.1 * down); boy.right.lo.rotation.x = -(0.7 + 0.7 * up - 0.55 * down); boy.left.up.rotation.set(-(0.35 + 0.4 * down), 0, -0.2); boy.left.lo.rotation.x = -0.8; boy.top.rotation.x = 0.10 - 0.16 * up + 0.24 * down;
  adult.left.up.rotation.set(-0.12, 0, -0.10); adult.right.up.rotation.set(-0.25, 0, 0.1); adult.right.lo.rotation.x = adult.left.lo.rotation.x = -0.25;
  boy.group.visible = S.boy; bits.step(dt); look.shake = Math.max(0, look.shake - dt / 0.28);
  room.lamp.intensity = 3.6 * (1 + 0.05 * Math.sin(S.time * 9.1) + 0.04 * Math.sin(S.time * 14.7));
}

// ---------------------------------------------------------------- camera: turn, zoom, move
function setView(name) { const v = CFG.views[name]; if (!v) return false; look.name = name; look.turn = v.turn; look.lift = v.lift; look.at.set(...v.at); look.far = fitFar(v); paint(); return true; }
function fitFar(v) { const h = Math.tan(CFG.fov * Math.PI / 360); return Math.max(v.far, v.wide / 2 / (h * camera.aspect)); }
function aim() {
  look.turn = clamp(look.turn, -CFG.around, CFG.around); look.lift = clamp(look.lift, -0.45, 1.35); look.far = clamp(look.far, 0.32, 11);
  const c = Math.cos(look.lift), k = look.shake * look.shake * 0.010; camera.position.set(look.at.x + look.far * Math.sin(look.turn) * c, look.at.y + look.far * Math.sin(look.lift), look.at.z + look.far * Math.cos(look.turn) * c);
  camera.position.x += k * Math.sin(S.time * 90); camera.position.y += k * Math.cos(S.time * 71); camera.lookAt(look.at);
}
const touches = new Map(); let pinch = null;
const pinchNow = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function pan(dx, dy) { const k = 2 * look.far * Math.tan(CFG.fov * Math.PI / 360) / canvas.clientHeight, r = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1); look.at.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); look.at.x = clamp(look.at.x, -1.6, 1.6); look.at.y = clamp(look.at.y, 0.1, 2.7); look.at.z = clamp(look.at.z, 0, 5); }
const freed = () => { if (look.name) { look.name = ''; paint(); } };
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = touches.size === 2 ? pinchNow() : null; $('hint').classList.add('gone'); });
canvas.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (touches.size === 1) { if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else { look.turn -= dx * 0.006; look.lift += dy * 0.006; } } else if (touches.size === 2 && pinch) { const n = pinchNow(); if (n.d > 1 && pinch.d > 1) look.far *= pinch.d / n.d; pan(n.x - pinch.x, n.y - pinch.y); pinch = n; } if (dx || dy) freed(); });
const lift = e => { touches.delete(e.pointerId); pinch = touches.size === 2 ? pinchNow() : null; };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); look.far *= Math.exp(e.deltaY * 0.0012); freed(); $('hint').classList.add('gone'); }, { passive: false });

// ---------------------------------------------------------------- controls on screen
const press = (el, on) => el.setAttribute('aria-pressed', String(!!on));
function button(parent, text, go, cls = '') { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = cls; b.addEventListener('click', () => { sound.wake(); go(); }); parent.append(b); return b; }
const ui = { views: {}, ways: {}, spots: {}, tabs: {} };
function build() {
  for (const [k, v] of Object.entries(CFG.views)) ui.views[k] = button($('views'), v.label, () => setView(k));
  for (const [k, w] of Object.entries(WAYS)) ui.ways[k] = button($('ways'), w.name, () => { S.show[k] = !S.show[k]; if (S.show[k]) { S.last = k; if (S.calm < 0.05 && S.heat < 0.05) { S.calm = 0.8; $('calm').value = 0.8; } } paint(); });
  for (const s of SPOTS) ui.spots[s.id] = button($('spots'), s.name, () => { setSpot(s.id); setView('spot'); });
  $('strike').addEventListener('click', () => { sound.wake(); strike(); });
  $('again').addEventListener('click', () => { setSpot(S.spot?.id); });
  $('boy').addEventListener('click', () => { S.boy = !S.boy; paint(); });
  $('calm').addEventListener('input', e => { S.calm = +e.target.value; });
  for (const id of ['wet', 'sponge', 'fungus']) $(id).addEventListener('input', e => { skin.uniforms[{ wet: 'uWet', sponge: 'uSponge', fungus: 'uFungus' }[id]].value = +e.target.value; });
  for (const t of document.querySelectorAll('#tabs button')) { ui.tabs[t.dataset.tab] = t; t.addEventListener('click', () => tab(t.dataset.tab)); }
}
function tab(name) { document.body.dataset.tab = name; note(''); for (const [k, b] of Object.entries(ui.tabs)) press(b, k === name); if (PHONE || innerWidth < 900) setView(name === 'spot' ? 'spot' : name === 'skin' ? 'skin' : 'room'); }
function paint() {
  for (const [k, b] of Object.entries(ui.views)) press(b, look.name === k);
  for (const [k, b] of Object.entries(ui.ways)) press(b, S.show[k]);
  for (const [k, b] of Object.entries(ui.spots)) press(b, S.spot?.id === k);
  press($('boy'), S.boy);
  const w = WAYS[S.last] && S.show[S.last] ? WAYS[S.last] : WAYS[Object.keys(WAYS).filter(k => S.show[k]).pop()]; $('waysays').textContent = w ? w.says : 'Nothing is switched on: it only breathes faster.';
  // what the spot was really doing is told only after it has answered a blow
  if (S.spot) { $('why').textContent = S.spot.why; $('truth').textContent = S.spot.truth; $('answer').style.visibility = S.blows && S.answered ? '' : 'hidden'; $('strike').textContent = S.blows ? `Strike it (${S.blows} of ${CFG.blow.most})` : 'Strike it'; }
}

// ---------------------------------------------------------------- frames
function resize() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (look.name) look.far = fitFar(CFG.views[look.name]); if (S.anger !== undefined) render(); }
// seen from outside, through the back of the brick, the passage needs more light than it has
function render() { aim(); const out = Math.max(0, Math.abs(camera.position.x) - ROOM.w / 2, camera.position.y - ROOM.h, -camera.position.z); room.cold.intensity = room.coldAt * (1 + 5 * smooth(0, 1.2, out)); renderer.render(scene, camera); }
let last = 0, slow = 0, seen = 0;
function loop(now) {
  const real = (now - last) / 1000 || 0, dt = Math.min(0.05, real); last = now; tick(dt); render();
  // a phone that cannot keep up gets fewer pixels, not fewer frames
  if (real < 0.5) { slow += real; if (++seen === 45) { const avg = slow / seen; if (avg > 0.036 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); renderer.setPixelRatio(ratio); resize(); } slow = seen = 0; } }
  requestAnimationFrame(loop);
}
build(); setSpot(Q.get('spot') || 'soft'); tab('body'); new ResizeObserver(resize).observe(canvas); resize(); setView(CFG.views[Q.get('view')] ? Q.get('view') : 'room'); tick(1 / 60);
$('wait').hidden = true;
if (!AUTO) requestAnimationFrame(t => { last = t; loop(t); });

window.__look = {
  ready: Promise.resolve(), view: setView, spot: setSpot, strike,
  step(s) { for (let t = s; t > 1e-6; t -= 1 / 60) tick(Math.min(1 / 60, t)); render(); },
  danger(o) { Object.assign(S.show, { red: false, sweat: false, bruise: false, bristle: false }, Object.fromEntries(Object.keys(o).map(k => [k, true]))); S.calm = Math.max(0, ...Object.values(o)); S.anger = S.calm; $('calm').value = S.calm; paint(); },
  mix(o) { for (const [k, v] of Object.entries(o)) skin.uniforms[{ wet: 'uWet', sponge: 'uSponge', fungus: 'uFungus' }[k]].value = v; },
  cam({ at, ...o }) { Object.assign(look, o); if (at) look.at.set(...at); look.name = ''; }, boy(on) { S.boy = on; paint(); },
  state: () => ({ blows: S.blows, level: +S.level.toFixed(2), give: +S.give.toFixed(2), anger: +(S.anger || 0).toFixed(2), triangles: Math.round(body.triangles), vertices: body.count, moving: body.live, ratio, drawn: renderer.info.render.triangles }),
  THREE, scene, skin, room, renderer, camera, flesh, axe, body: boy,
};
