// The Flesh, 08: she sees the boy and cannot reach him. He chops, and a few millimetres at a time his way out goes.
import { METRICS as M } from './metrics.js';
import { createSkin } from '../07-shared/skin.js';
import { surroundings, makePerson, makeHatchet } from '../06a-looks/room.js';
import { lights } from '../07b-boy/cellar.js';
import { makeBoy, noise } from './figure.js';
import { chamber, daylight, PLACE, HIT } from './place.js';
import { BETWEEN } from './between.js';
import { clamp, lerp, smooth, THREE, ROOM, W } from './build.js';

const O = M.opening, N = PLACE.near, F = PLACE.far, { z0, z1 } = PLACE.between, m = v => `${v.toFixed(2)} m`;
const CFG = {
  exposure: 1.12, ratio: 2,
  // where the camera stands, what it looks at, how wide that has to be on any screen
  views: {
    her: { label: 'Her view', far: { from: [0.34, 1.66, 5.72], at: [0.10, 0.88, 2.2], fov: 54, wide: 2.7 }, near: { from: [0.34, 1.66, 5.96], at: [0.14, 0.70, 2.2], fov: 54, wide: 2.8 } },
    talk: { label: 'Talking', from: [0.42, 1.58, 4.35], at: [0.22, 1.41, 1.42], fov: 34, wide: 1.55 },
    cut: { label: 'What he cuts', from: [0.92, 1.72, 2.50], at: [-0.42, 1.24, 1.40], fov: 44, wide: 1.5 },
    out: { label: 'His way out', near: { from: [0.12, 1.02, 4.30], at: [0.66, 0.55, 2.9], fov: 38, wide: 1.0 }, far: { from: [0.72, 1.66, 2.45], at: [0.70, 1.30, 0], fov: 40, wide: 1.35 } },
    side: { label: 'Cutaway', from: [9.4, 3.75, 3.4], at: [0, 2.75, 0.75], fov: 36, wide: 8.6 },
    up: { label: 'Granary', from: [1.75, 5.75, 0.30], at: [0.62, 3.45, -1.60], fov: 46, wide: 2.4 },
  },
  light: { torch: 18, lamp: 11.5, lampReach: 3.6, through: 40, cold: 0.62, sky: 26, shaft: 4.6, card: 0.46 },
  blow: { reach: 0.34, ripple: 1.5, creep: 2.2, least: 0.55, scene: 2.5 },      // seconds; ripple in metres a second
  cuts: { far: [['her', 9], ['talk', 14], ['her', 8], ['talk', 14], ['her', 9]], near: [['her', 8], ['talk', 7], ['out', 6], ['talk', 8], ['her', 6], ['out', 6], ['talk', 6], ['out', 9]] },     // only places where she could stand
};
// best first, by the production review
const SIGNS = {
  groan: ['Groan', 'Something low answers every blow from inside it, a little louder each time. Cost: one sound, the cheapest of all.'],
  light: ['Light', 'The light that falls through his way out fades faster than the opening closes. From where she stands it reads best of all. Cost: one fixed lamp with a shadow, and a soft beam.'],
  shiver: ['Shiver', 'Every blow runs through the skin, from the cut to his way out. It says what is taking the light. Cost: a wave in the material.'],
  grit: ['Falling grit', 'A moment after the blow, grain and dust come down. On its own it only says that the building is old. Cost: one small particle effect.'],
  marks: ['Chalk marks', 'Somebody marked its front every day. It stands at the last mark when she arrives, and past it at the end. Cost: decals. Letting the edge creep costs more and is hardly seen.'],
  damp: ['Damp', 'The growth by his way out sweats and the stone under it turns dark. A cellar is damp anyway, so this one goes first. Cost: a number in the material and one decal.'],
};
const EXITS = {
  far: { name: 'Back up, the way he came', out: 'He let himself down from the granary on a rope, through a gap beside the growth. She found it up there, could not fit, and walked round. Now he has to go back up.',
    trade: 'It closes behind him, out of reach of her blade and her fire: all she can do is talk. But it is far off, so the signs have to tell the story, and she needs a line about the light.',
    cost: ['What moves', 'Small. From here 0.10 m is under twenty lines of a full-HD picture, less than one for each blow. So nothing has to move: swap the gap for a tighter one while the camera is on his face. The groan, the light and the shiver tell the story. The lamp up there is a fixed one, so it works at night too. His climb: medium. He goes with his back to us.'] },
  near: { name: 'Through to her', out: 'The gap he came down through has already closed, with his rope still in it. The only way left is an opening on her side.',
    trade: 'It closes an arm’s length from her, in plain sight. But she can reach it, and players have learned that fire makes the growth shrink: the quest needs an answer to that.',
    cost: { growth: ['What moves', 'Small to medium. The growth in one square opening swells by 0.10 m: two prepared shapes of one small model and a number between them, the way this page does it. No simulation, and collision need not follow, because she never fits. His crawl costs more than the growth: large, through stone and wet flesh, right in front of the camera.'],
      stone: ['What moves', 'Small. One loose stone sinks by 0.10 m, and a stiff object that slides is the cheapest movement there is. His crawl under it costs far more: large, right in front of the camera.'] } },
};
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1';
const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

// ---------------------------------------------------------------- scene
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: AUTO });
let ratio = AUTO ? 1 : Math.min(devicePixelRatio || 1, PHONE ? 1.6 : CFG.ratio);
renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = CFG.exposure; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0807); scene.environment = surroundings(renderer); scene.environmentIntensity = 0.36;
const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 40);
// one skin, three times: the body, the body with raw meat where it is cut, and the piece by his way out, which can sweat by itself
const skins = { body: createSkin(), meat: createSkin({ kind: 3 }), edge: createSkin() }, mats = Object.fromEntries(Object.entries(skins).map(([k, s]) => [k, s.material]));
const room = chamber(mats); scene.add(room.group);
const day = daylight(scene), lamp = lights(scene);
lamp.torch.intensity = CFG.light.torch; lamp.torch.position.set(1.25, 2.3, 6.5); lamp.torch.target.position.set(-0.1, 0.8, 2.6); lamp.torch.shadow.camera.far = 9; lamp.cold.intensity = CFG.light.cold;
lamp.lamp.intensity = CFG.light.lamp; lamp.lamp.distance = CFG.light.lampReach; lamp.lamp.position.set(1.36, 1.60, 2.10); lamp.lantern.position.set(PLACE.lamp[0], PLACE.lamp[1] - 0.12, PLACE.lamp[2]);
// the lantern's light through the opening, down to the floor on her side
const through = new THREE.SpotLight(0xffa860, CFG.light.through, 0, 0.60, 0.5, 2); through.position.set(...PLACE.lamp); through.target.position.set(0.40, 0.10, 3.8); through.castShadow = true; through.shadow.mapSize.set(1024, 1024); through.shadow.camera.near = 0.3; through.shadow.camera.far = 5; through.shadow.bias = -0.0008; through.shadow.normalBias = 0.01; scene.add(through, through.target);
const sky = new THREE.PointLight(0xdce8ff, 0, 7, 2); sky.position.set(2.0, 5.3, -0.3); scene.add(sky);
const shaft = new THREE.PointLight(0xcfe2ff, CFG.light.shaft, 2.2, 1.8); shaft.position.set((F.x0 + F.x1) / 2, F.y0 + 0.95, -1.05); scene.add(shaft);
for (const l of [lamp.torch, through]) l.shadow.autoUpdate = false;
{ const iron = new THREE.MeshStandardMaterial({ color: 0x2c2d2f, roughness: 0.6, metalness: 0.7 }), rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, W - PLACE.lamp[0] + 0.02, 6), iron); rod.rotation.z = Math.PI / 2; rod.position.set((W + PLACE.lamp[0]) / 2, PLACE.lamp[1] + 0.165, PLACE.lamp[2]); scene.add(rod); }
const axe = makeHatchet(); axe.traverse(o => { if (o.isMesh && o.material.metalness > 0.5) o.material.color.set(0x4c5056); });
const boy = makeBoy(M.child, axe), her = makePerson(M.character, 0x6d7580), her2 = makePerson(M.character, 0x6d7580); scene.add(boy.group, her.group, her2.group); boy.group.rotation.order = 'YXZ';
her.group.position.set(...PLACE.her); her.group.rotation.y = Math.PI - 0.20; her2.group.position.set(1.42, PLACE.up.floor, -1.95); her2.group.rotation.y = -1.05; her2.top.rotation.x = 0.30;

const walls = {};
function wallOf(id) { if (!walls[id]) { const b = walls[id] = BETWEEN.find(x => x.id === id).build(mats); scene.add(b.group); b.group.visible = false; } return walls[id]; }
const morphs = o => { const l = []; o.traverse(x => { if (x.userData.moves) l.push(x); }); return l; };

// where it runs down the stone under his way out: a few thin wet tracks
const stain = (() => { const w = 128, h = 128, d = new Uint8Array(w * h * 4), run = new Float32Array(w * h); let q = 5; const r = (a, b) => { q = Math.imul(q, 48271) % 2147483647; return a + (b - a) * Math.abs(q) / 2147483647; };
  for (let k = 0; k < 15; k++) { let x = r(10, w - 10); const long = r(0.25, 1) ** 1.6 * h, fat = r(1.4, 4.2); for (let y = 0; y < long; y++) { x += 0.35 * noise(k * 7.3, y * 0.09, 2); const t = fat * (0.75 + 0.25 * noise(y * 0.13, k, 5)) * smooth(long, long - 14, y) ; for (let c = Math.floor(x - 7); c <= x + 7; c++) if (c >= 0 && c < w) { const i = y * w + c; run[i] = Math.max(run[i], smooth(t, t - 1.6, Math.abs(c - x))); } } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, damp = 0.55 * smooth(0, 26, Math.min(x, w - 1 - x)) * smooth(26 + 16 * noise(x * 0.09, 1, 1), 0, y); d.set([255, 255, 255, 255 * Math.min(1, run[i] + damp)], ((h - 1 - y) * w + x) * 4); }
  const t = new THREE.DataTexture(d, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const mat = new THREE.MeshStandardMaterial({ color: 0x33190f, map: t, transparent: true, opacity: 0, roughness: 0.15, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const make = (x0, x1, y0, y1, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); o.receiveShadow = true; o.visible = false; scene.add(o); return o; };
  // on the shelves there is only the edge of a board to run down
  return { mat, far: make(F.x0 - 0.03, F.x1 + 0.04, F.y0 - 0.45, F.y0 + 0.01, 0.055), shelves: make(N.x0 - 0.02, N.x1 + 0.02, 0.318, N.y0 + 0.004, z1 + 0.026), vents: make(N.x0 - 0.02, N.x1 + 0.02, N.y0 - 0.118, N.y0 + 0.004, z1 + 0.062), stair: make(N.x0 - 0.02, N.x1 + 0.02, 0.06, N.y0 + 0.004, z1 + 0.108) }; })();

// chips from the blow, and what trickles down afterwards
const bits = (() => { const n = 260, p = new Float32Array(n * 3).fill(-9), v = new Float32Array(n * 3), life = new Float32Array(n), drag = new Float32Array(n), col = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.021, vertexColors: true })); o.frustumCulled = false; scene.add(o); let next = 0; const c = new THREE.Color();
  return { put(x, y, z, vx, vy, vz, hex, t = 1.2, d = 0) { const j = next++ % n; p.set([x, y, z], j * 3); v.set([vx, vy, vz], j * 3); life[j] = t; drag[j] = d; c.set(hex); col.set([c.r, c.g, c.b], j * 3); g.attributes.color.needsUpdate = true; },
    step(dt) { for (let i = 0; i < n; i++) if (life[i] > 0) { life[i] -= dt; v[i * 3 + 1] -= 7.5 * dt; const k = Math.exp(-drag[i] * dt); for (let q = 0; q < 3; q++) { v[i * 3 + q] *= k; p[i * 3 + q] += v[i * 3 + q] * dt; } if (life[i] <= 0 || p[i * 3 + 1] < 0.01) { life[i] = 0; p[i * 3 + 1] = -9; } } g.attributes.position.needsUpdate = true; },
    clear() { life.fill(0); p.fill(-9); g.attributes.position.needsUpdate = true; } }; })();
// a breath of dust, a few soft puffs that spread and fade
const puffs = (() => { const n = 18, p = new Float32Array(n * 3).fill(-9), c = new Float32Array(n * 4), v = new Float32Array(n * 3), life = new Float32Array(n), d = new Uint8Array(32 * 32 * 4); for (let i = 0; i < 1024; i++) { const x = i % 32 - 15.5, y = (i / 32 | 0) - 15.5; d.set([255, 255, 255, 255 * smooth(1, 0, Math.hypot(x, y) / 15.5) ** 1.5], i * 4); }
  const t = new THREE.DataTexture(d, 32, 32); t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); const o = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.95, map: t, vertexColors: true, transparent: true, depthWrite: false })); o.frustumCulled = false; o.renderOrder = 6; scene.add(o); let next = 0;
  return { p, c, life, put(x, y, z, vx, vy, vz, cold) { const i = next++ % n; p.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); life[i] = 1; c.set(cold ? [0.55, 0.62, 0.72, 0] : [0.50, 0.42, 0.33, 0], i * 4); },
    step(dt) { for (let i = 0; i < n; i++) if (life[i] > 0) { life[i] = Math.max(0, life[i] - dt / 2.2); for (let q = 0; q < 3; q++) p[i * 3 + q] += v[i * 3 + q] * dt; c[i * 4 + 3] = Math.min(0.8, 0.30 * S.force) * smooth(0, 0.6, life[i]) * smooth(1, 0.85, life[i]); } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }, clear() { life.fill(0); for (let i = 0; i < n; i++) c[i * 4 + 3] = 0; g.attributes.color.needsUpdate = true; } }; })();
const rnd = (() => { let s = 7; return (a = 0, b = 1) => { s = Math.imul(s, 48271) % 2147483647; return a + (b - a) * (Math.abs(s) / 2147483647); }; })();

// ---------------------------------------------------------------- sound, made in code, only after a tap
const sound = (() => { let ac = null, hiss = null;
  const tone = ({ f = 200, to = f, d = 0.3, g = 0.2, pure = false, q = 1, at = 0 }) => { if (!ac) return; const t = ac.currentTime + at, o = ac.createGain(); o.gain.setValueAtTime(0.0001, t); o.gain.linearRampToValueAtTime(g, t + 0.012); o.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(ac.destination); let s; if (pure) { s = ac.createOscillator(); s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(o); } else { s = ac.createBufferSource(); s.buffer = hiss; s.loop = true; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(b).connect(o); } s.start(t); s.stop(t + d + 0.05); };
  return { wake() { if (ac) return; try { ac = new AudioContext(); } catch { return; } hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; },
    blow() { tone({ f: 120, to: 48, d: 0.20, g: 0.34, pure: true }); tone({ f: 900, to: 220, d: 0.12, g: 0.20, q: 1.4 }); },
    answer(k) { tone({ f: 54 + 6 * k, to: 36, d: 1.5, g: 0.12 + 0.12 * k, pure: true }); for (const t of [0.05, 0.22]) tone({ f: 520, to: 210, d: 0.10, g: 0.06 + 0.05 * k, q: 9, at: t }); tone({ f: 4200, to: 2600, d: 0.7, g: 0.035, q: 1.5, at: 0.1 }); } }; })();

// ---------------------------------------------------------------- state
const S = { time: 0, wall: '', exit: 'far', blows: 0, L: 0, since: 99, landed: true, answered: true, up: 0, down: 0, jolt: 0, play: false, clock: 0, cut: 0, cuts: false, sizes: Q.get('sizes') === '1', signs: Object.fromEntries(Object.keys(SIGNS).map(k => [k, true])), force: 1, shown: -1, leave: null, turned: 0 };
const look = { turn: 0, lift: 0, far: 4, at: new THREE.Vector3(), name: 'her', fov: 52 };
const note = t => { $('note').textContent = t; };
const gapNow = L => lerp(O.first, O.last, L), fits = L => gapNow(L) >= O.least - 1e-6;
const wound = HIT, exitAt = () => S.exit === 'far' ? new THREE.Vector3((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, 0.05) : new THREE.Vector3((N.x0 + N.x1) / 2, (N.y0 + N.y1) / 2, z1 - 0.1);
let moving = [];
function arrange() {
  const b = wallOf(S.wall); for (const [k, o] of Object.entries(walls)) o.group.visible = k === S.wall; b.near.visible = S.exit === 'near'; b.far.visible = S.exit === 'far';
  room.open.visible = S.exit === 'far'; room.shut.visible = S.exit === 'near'; moving = [...morphs(room.group), ...morphs(b.group)]; S.shown = -1; fresh();
}
const fresh = () => { for (const l of [lamp.torch, through, day.light]) l.shadow.needsUpdate = true; };
function setWall(id) { S.wall = BETWEEN.some(b => b.id === id) ? id : BETWEEN[0].id; arrange(); again(); }
function setExit(id) { S.exit = id === 'near' ? 'near' : 'far'; arrange(); again(); if (look.name) setView(look.name === 'up' && S.exit === 'near' ? 'her' : look.name); }
function jump(n) { Object.assign(S, { blows: n, L: n / O.blows, since: 99, landed: true, answered: true, up: 0, down: 0, jolt: 0, leave: null }); boy.group.visible = true; bits.clear(); puffs.clear(); paint(); }
function again() { S.play = S.cuts = false; jump(0); note(''); }
function strike() { if (S.leave || S.since < CFG.blow.least) return false; if (S.blows >= O.blows) { stop(); return false; } S.since = 0; S.landed = S.answered = false; S.blows++; paint(); return true; }
function stop() { if (S.play) note(`Twenty blows. ${m(O.first)} is now ${m(O.last)}: he no longer fits.`); S.play = S.cuts = false; paint(); }

function tick(dt) {
  S.time += dt; S.since += dt; const b = CFG.blow, t = S.since - b.reach, far = exitAt().distanceTo(wound), arrive = far / b.ripple;
  if (S.play && !S.leave) { S.clock += dt; if (S.since >= b.scene) { if (S.blows < O.blows) strike(); else if (S.since > b.scene + 1.5) stop(); }
    if (S.cuts) { S.cut += dt; const C = CFG.cuts[S.exit]; let q = S.cut % C.reduce((a, c) => a + c[1], 0), i = 0; while (q > C[i][1]) q -= C[i++][1]; if (look.name !== C[i][0]) setView(C[i][0]); } }
  if (!S.landed && t >= 0) { S.landed = true; sound.blow(); for (let i = 0; i < 16; i++) bits.put(HIT.x + 0.02, HIT.y + rnd(-0.04, 0.06), HIT.z + rnd(-0.05, 0.05), rnd(0.1, 1.3), rnd(0.2, 1.7), rnd(-0.7, 0.9), 0x7a3428, 0.9); }
  if (!S.answered && t >= arrive) { S.answered = true; S.jolt = 1; if (S.signs.groan) sound.answer(S.L); if (S.signs.grit) for (let i = 0; i < 4; i++) { const e = S.exit === 'far'; puffs.put(e ? rnd(F.x0 + 0.05, F.x1) : rnd(N.x0, N.x1), (e ? F.y1 : N.y1) - 0.03, e ? rnd(0, 0.15) : rnd(z1 - 0.10, z1 + 0.05), rnd(-0.03, 0.03), rnd(-0.16, -0.05), rnd(0.02, e ? 0.14 : 0.05), e); } }
  S.jolt = Math.max(0, S.jolt - dt / 0.55); const tremble = S.signs.shiver ? S.force * S.jolt * Math.sin(S.time * 61) : 0;
  // it creeps: every blow adds a twentieth, and takes a couple of seconds over it
  const goal = S.blows / O.blows; if (S.answered || S.L < goal - 1.5 / O.blows) S.L = Math.min(goal, S.L + dt / b.creep / O.blows * (S.play ? 1.25 : 1)); if (S.blows === 0) S.L = 0;
  // grit: a small fall when the ripple arrives, then a thin trickle
  if (S.signs.grit && S.since < 60 && S.answered && t < arrive + 1.5) { const e = S.exit === 'far', q = t - arrive, amount = (q < 0.2 ? 120 : 34 * (1 - q / 1.5)) * (0.55 + 0.6 * S.L) * S.force; S.crumbs = (S.crumbs || 0) + amount * dt; while (S.crumbs > 1) { S.crumbs--; const dust = rnd() < 0.45, x = e ? rnd(F.x0 + 0.06, F.x1 + 0.02) : rnd(N.x0, N.x1), y = e ? F.y1 - 0.01 : N.y1 - 0.005, z = e ? rnd(-0.12, 0.10) : rnd(z1 - 0.16, z1 + 0.06); bits.put(x, y, z, rnd(-0.05, 0.05), rnd(-0.2, 0), rnd(0, e ? 0.35 : 0.12), dust ? 0x8f8a80 : e ? 0xd2ad62 : 0x9a9080, dust ? 2.2 : 1.6, dust ? 5 : 0.4); } }
  // the ripple and the sweat
  const w = 0.15 + b.ripple * Math.max(0, t), on = S.signs.shiver && S.blows && t > 0 && t < arrive + 1.2 ? 1 - smooth(arrive + 0.4, arrive + 1.2, t) : 0, wet = S.signs.damp ? S.L : 0, much = Math.sqrt(S.force);
  for (const [k, s] of Object.entries(skins)) { const U = s.uniforms; U.uWound.value.copy(wound); U.uWave.value = w; U.uWaveAmt.value = Math.min(1.6, on * S.force * (0.42 + 0.18 * Math.sin(S.time * 46))); s.setAgitation(0.10 + 0.35 * S.L * on); s.danger({ sweat: Math.min(0.95, much * (k === 'edge' ? 0.55 * smooth(0.02, 0.9, wet) : 0.10 * wet)) }); U.uWet.value = k === 'edge' ? 0.62 + 0.30 * wet : 0.66; s.update(S.time); }
  stain.mat.opacity = Math.min(0.95, 0.58 * much * smooth(0, 0.8, wet)); for (const k of ['far', 'shelves', 'vents', 'stair']) stain[k].visible = k === (S.exit === 'far' ? 'far' : S.wall);
  // the shapes themselves: one number
  if (Math.abs(S.L - S.shown) > 0.0015 || S.shown < 0) { S.shown = S.L; for (const o of moving) o.morphTargetInfluences[0] = 1 - S.L; day.reach(S.L); (S.exit === 'far' ? day.light : through).shadow.needsUpdate = true; drawSizes(); }
  walls[S.wall].set?.(S.L, tremble); room.open.position.set(0.0045 * tremble, 0.0035 * tremble, 0); room.over.position.y = S.exit === 'far' ? 0.004 * tremble : 0;
  const ray = S.signs.light && S.exit === 'far' ? (1 + 0.22 * tremble) * lerp(1, clamp(1 - 0.58 * much, 0.1, 1), S.L) : 0; day.light.intensity = day.full * ray; day.beam.visible = ray > 0; day.mat.uniforms.k.value = CFG.light.card * ray; day.mat.uniforms.time.value = S.time; shaft.intensity = CFG.light.shaft * ray; through.intensity = S.signs.light ? CFG.light.through * (1 + 0.04 * Math.sin(S.time * 9.1)) : 0;
  lamp.lamp.intensity = CFG.light.lamp * (1 + 0.05 * Math.sin(S.time * 9.1) + 0.04 * Math.sin(S.time * 14.7)); walls[S.wall].marks.visible = S.signs.marks;
  act(dt); bits.step(dt); puffs.step(dt);
  const L = S.L, ok = fits(L), n = $('exit'), text = S.leave?.done ? S.leave.done : ok ? `He still fits: the opening is ${m(gapNow(L))}.` : `He no longer fits: the opening is ${m(gapNow(L))}.`; if (n.textContent !== text) n.textContent = text; n.className = (S.leave?.done ? S.leave.ok : ok) ? 'open' : 'shut';
  if (document.activeElement !== $('time') || S.play) $('time').value = String(Math.round(S.L * O.blows));
}

// ---------------------------------------------------------------- the boy: he chops, or he goes
const ways = {
  far: [[0, PLACE.boy, -1.70, 0], [1.1, [0.80, M.step, 1.15], Math.PI, 0], [1.8, [0.81, M.step + 0.20, 0.88], Math.PI, 0.35], [2.6, [0.80, M.step + 0.24, 0.80], Math.PI, 0.86], [3.4, [0.80, F.y0 - 0.22, 0.58], Math.PI, 1.20], [4.0, [0.80, F.y0 + 0.12, 0.30], Math.PI, 1.50], [5.1, [0.80, F.y0 + 0.17, -1.30], Math.PI, 1.50]],
  near: [[0, PLACE.boy, -1.70, 0], [1.1, [0.66, M.step, 1.55], 0.0, 0.10], [2.0, [0.68, M.step + 0.10, 1.55], 0.0, 1.0], [2.8, [0.68, N.y0 + 0.165, 1.62], 0.0, 1.55], [4.4, [0.68, N.y0 + 0.165, 3.05], 0.0, 1.55], [5.0, [0.70, 0.10, 3.35], 0.0, 1.0], [5.7, [0.74, 0, 3.75], -0.4, 0]],
};
function goNow() { if (S.leave) return; S.play = S.cuts = false; S.leave = { t: 0, ok: fits(S.L), done: '' }; note(S.leave.ok ? 'She talks him round. He goes while he still can.' : 'She talks him round, too late. He tries.'); paint(); }
function act(dt) {
  const b = CFG.blow, c = S.since, up = S.blows ? smooth(0, b.reach * 0.62, c) * (1 - smooth(b.reach * 0.62, b.reach, c)) : 0, down = S.blows ? smooth(b.reach * 0.62, b.reach, c) * (1 - smooth(b.reach + 0.12, b.reach + 0.7, c)) : 0;
  if (!S.leave) {
    boy.group.position.set(...PLACE.boy); boy.group.rotation.set(0, -1.70, 0); const rest = smooth(1.0, 1.5, c); S.turned = lerp(S.turned, rest && !S.play ? 1 : S.play && S.blows % 4 === 0 ? rest : 0, 1 - Math.exp(-dt * 5));
    boy.pose({ hips: 0.97 - 0.05 * down, lean: 0.14, up, down, turn: 1.05 * S.turned }); return;
  }
  const G = S.leave, K = ways[S.exit], last = K[K.length - 1][0]; if (G.done && G.t >= last) return; G.t += dt; const stuck = S.exit === 'far' ? 2.6 : 3.15; let t = G.ok ? Math.min(G.t, last) : Math.min(G.t, stuck) + (G.t > stuck ? 0.05 * Math.sin((G.t - stuck) * 9) * Math.exp(-(G.t - stuck)) : 0);
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [ta, pa, ya, la] = K[i], [tb, pb, yb, lb] = K[i + 1], q = smooth(0, 1, clamp((t - ta) / (tb - ta))), turn = S.exit === 'far' && i === 0 ? lerp(ya, -Math.PI, q) : S.exit === 'far' ? -Math.PI : lerp(ya, yb, q), lie = lerp(la, lb, q);
  boy.group.position.set(...[0, 1, 2].map(k => lerp(pa[k], pb[k], q))); boy.group.rotation.set(lie, turn, 0); boy.pose({ hips: 1, lean: 0.10 * (1 - lie / 1.5), reach: smooth(0.3, 1.2, lie), walk: lie < 0.3 ? Math.sin(G.t * 8) * (1 - smooth(0.9, 1.1, t) * (S.exit === 'near' && t < 4 ? 1 : 0)) : 0 }); fresh();
  if (!G.done && G.t > (G.ok ? last : stuck + 1.2)) { G.done = G.ok ? `He is out, after ${S.blows} blows. The opening was ${m(gapNow(S.L))}.` : `His shoulders stick. The opening is ${m(gapNow(S.L))}, and he needs ${m(O.least)}.`; if (G.ok && S.exit === 'far') boy.group.visible = false; note(''); paint(); }
}

// ---------------------------------------------------------------- sizes: lines in the room, numbers on the screen
const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd9a0, depthTest: false, transparent: true })); lines.renderOrder = 9; lines.frustumCulled = false; scene.add(lines);
const route = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0x8fd6c4, dashSize: 0.07, gapSize: 0.05, depthTest: false, transparent: true })); route.renderOrder = 8; route.frustumCulled = false; scene.add(route);
let tags = [];
function sizes() {
  const L = S.L, near = S.exit === 'near', lean = near && walls[S.wall].moves === 'stone', out = [], E = near ? N : F, z = near ? z1 + 0.06 : 0.07, x = E.x1 + 0.05;
  const lo = near && lean ? E.y0 : E.y0 + lerp(O.high - O.first, O.high - O.last, L), hi = near && lean ? E.y0 + gapNow(L) : E.y1;
  out.push([[x, lo, z], [x, hi, z], `${m(gapNow(L))} now`], [[E.x0, E.y1 + 0.09, z], [E.x1, E.y1 + 0.09, z], `stone ${m(O.wide)}`]);
  if (look.name !== 'out') { const b = BETWEEN.find(q => q.id === S.wall); for (const [a, c] of b.gaps) out.push([a, c, `gap ${m(Math.abs(a[1] - c[1]) + Math.abs(a[0] - c[0]))}`]); }
  if (look.name === 'side') out.push([[1.6, 0, z0], [1.6, 0, z1], `wall ${m(z1 - z0)}`], [[1.6, 0.02, 0], [1.6, 0.02, z0], `his room ${m(z0)}`], [[1.6, M.step, -0.25], [1.6, F.y0, -0.25], `sill ${m(F.y0 - M.step)}`], [[1.6, 0, 4.9], [1.6, PLACE.up.floor, 4.9], `floor to floor ${m(PLACE.up.floor)}`], [[PLACE.boy[0], M.step, 0.96], [PLACE.boy[0], M.step + M.child.height, 0.96], `boy ${m(M.child.height)}`]);
  if (look.name === 'up') out.push([[PLACE.up.x0, PLACE.up.floor + 0.04, PLACE.up.z1 + 0.10], [PLACE.up.x1, PLACE.up.floor + 0.04, PLACE.up.z1 + 0.10], `gap ${m(PLACE.up.x1 - PLACE.up.x0)}`]);
  return out;
}
const STORY = {
  far: { side: [[[1.42, 5.18, -1.60], '1 · She finds the gap: too small for her'], [[0.8, 1.45, -2.40], '2 · He crawled down here'], [[-1.0, -0.42, 3.6], '3 · She walks round and sees him']], up: [[[1.05, 3.05, -0.72], `He went down here. ${m(O.wide)}: she does not fit`]] },
  near: { side: [[[0.8, 1.45, -2.40], '1 · He crawled down here. It has closed'], [[0.7, 0.98, 2.3], '2 · His last way out'], [[-1.0, -0.42, 3.6], '3 · She sees him, and does not fit']] },
};
function drawSizes() {
  const P = [], list = S.sizes ? sizes() : [], story = STORY[S.exit][look.name] || []; lines.visible = S.sizes; if (!S.sizes && !story.length && !tags.length) return;
  for (const [a, b] of list) { P.push(...a, ...b); const d = [0, 1, 2].map(i => Math.abs(b[i] - a[i])), up = d[1] > d[0] && d[1] > d[2], k = 0.03; for (const e of [a, b]) P.push(e[0] - (up ? k : 0), e[1] - (up ? 0 : k), e[2], e[0] + (up ? k : 0), e[1] + (up ? 0 : k), e[2]); }
  lines.geometry.dispose(); lines.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const all = [...list.map(([a, b, t]) => [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], t, 'size']), ...story.map(([p, t]) => [p, t, 'story'])], holder = $('tags'); while (holder.children.length < all.length) holder.append(document.createElement('span')); while (holder.children.length > all.length) holder.lastChild.remove();
  tags = all.map(([p, text, kind], i) => { const el = holder.children[i]; if (el.textContent !== text) el.textContent = text; el.className = kind; return { el, p: new THREE.Vector3(...p) }; });
  const way = S.exit === 'far' ? [[0.8, 3.6, -1.60], [0.8, 3.05, -1.60], [0.8, 2.6, -1.50], [0.8, 1.70, -0.86], [0.8, 1.42, -0.4], [0.8, 1.40, 0.05], [0.8, 0.90, 0.45], [0.55, 0.38, 1.0], [0.17, 0.34, 1.42]] : [[0.17, 0.34, 1.42], [0.60, 0.38, 1.95], [0.68, 0.54, 2.4], [0.68, 0.56, 3.05], [0.72, 0.1, 3.5], [0.74, 0.05, 3.85]];
  route.visible = look.name === 'side'; route.geometry.dispose(); route.geometry = new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(way.map(p => new THREE.Vector3(...p))).getPoints(60)); route.computeLineDistances();
}
const V = new THREE.Vector3();
function placeTags() { const w = canvas.clientWidth, h = canvas.clientHeight; for (const { el, p } of tags) { V.copy(p).project(camera); const on = V.z < 1 && Math.abs(V.x) < 1.15 && Math.abs(V.y) < 1.1; el.style.display = on ? '' : 'none'; if (on) { const half = el.offsetWidth / 2 + 4, x = clamp((V.x * 0.5 + 0.5) * w, half, w - half), y = clamp((-V.y * 0.5 + 0.5) * h, 14, h - 14); el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } } }

// ---------------------------------------------------------------- camera
const viewOf = name => { const v = CFG.views[name]; return v.near ? v[S.exit] : v; }, hers = name => name !== 'cut' && name !== 'side' && !(name === 'out' && S.exit === 'far');
function setView(name) { if (!CFG.views[name] || (name === 'up' && S.exit === 'near')) return false; const v = viewOf(name), d = new THREE.Vector3(...v.from).sub(V.set(...v.at)); look.name = name; look.at.set(...v.at); look.turn = Math.atan2(d.x, d.z); look.lift = Math.asin(d.y / d.length()); look.fov = v.fov; look.far = d.length(); fit(v); drawSizes(); paint(); $('hint').textContent = hers(name) ? 'Drag to look around · pinch or scroll to zoom' : 'Only for you: she can never stand here'; if (!hers(name)) $('hint').classList.remove('gone'); return true; }
function fit(v) { camera.fov = look.fov; camera.updateProjectionMatrix(); const d = Math.hypot(...v.from.map((x, i) => x - v.at[i])); look.far = Math.max(d, v.wide / 2 / (Math.tan(look.fov * Math.PI / 360) * camera.aspect)); }
function aim() { look.lift = clamp(look.lift, -0.5, 1.4); look.far = clamp(look.far, 0.35, 22); const c = Math.cos(look.lift); camera.position.set(look.at.x + look.far * Math.sin(look.turn) * c, look.at.y + look.far * Math.sin(look.lift), look.at.z + look.far * Math.cos(look.turn) * c); camera.lookAt(look.at); }
const touches = new Map(); let pinch = null; const freed = () => { S.cuts = false; if (look.name && look.name !== 'side' && look.name !== 'up') { look.name = ''; paint(); } };
const pinchNow = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function pan(dx, dy) { const k = 2 * look.far * Math.tan(look.fov * Math.PI / 360) / canvas.clientHeight, r = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1); look.at.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); look.at.clamp(new THREE.Vector3(-1.8, 0, -3), new THREE.Vector3(1.8, 4.5, 6)); }
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = touches.size === 2 ? pinchNow() : null; $('hint').classList.add('gone'); });
canvas.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (touches.size === 1) { if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else { look.turn -= dx * 0.0045; look.lift += dy * 0.0045; } } else if (touches.size === 2 && pinch) { const n = pinchNow(); if (n.d > 1 && pinch.d > 1) look.far *= pinch.d / n.d; pan(n.x - pinch.x, n.y - pinch.y); pinch = n; } if (dx || dy) freed(); });
const lift = e => { touches.delete(e.pointerId); pinch = touches.size === 2 ? pinchNow() : null; }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); look.far *= Math.exp(e.deltaY * 0.0012); freed(); $('hint').classList.add('gone'); }, { passive: false });

// ---------------------------------------------------------------- controls on screen
const press = (el, on) => el.setAttribute('aria-pressed', String(!!on)), ui = { views: {}, walls: {}, exits: {}, signs: {} };
function button(parent, text, go) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', () => { sound.wake(); go(); }); $(parent).append(b); return b; }
for (const [k, v] of Object.entries(CFG.views)) ui.views[k] = button('views', v.label, () => { S.cuts = false; setView(k); });
for (const b of BETWEEN) ui.walls[b.id] = button('walls', b.name, () => setWall(b.id));
for (const [k, e] of Object.entries(EXITS)) ui.exits[k] = button('exits', e.name, () => setExit(k));
for (const [k, [name, say]] of Object.entries(SIGNS)) ui.signs[k] = button('signs', name, () => { S.signs[k] = !S.signs[k]; $('sign').textContent = S.signs[k] ? say : `${name} is off.`; paint(); });
$('strike').addEventListener('click', () => { sound.wake(); if (S.leave) again(); S.play = S.cuts = false; strike(); });
$('play').addEventListener('click', () => { sound.wake(); if (S.play) { S.play = S.cuts = false; note(''); } else { if (S.leave || S.blows >= O.blows) jump(0); S.play = S.cuts = true; S.cut = 0; S.since = Math.max(S.since, 1.4); note('Twenty blows in under a minute. In the game this is five minutes of talk.'); setTimeout(() => { if (S.play) note(''); }, 5000); } paint(); });
$('go').addEventListener('click', () => { sound.wake(); if (S.leave) again(); else goNow(); });
$('sizes').addEventListener('click', () => { S.sizes = !S.sizes; drawSizes(); paint(); });
$('force').addEventListener('input', e => { S.force = 0.35 * 7 ** (+e.target.value / 100); $('sign').textContent = `The signs are ${S.force < 0.65 ? 'faint' : S.force < 1.25 ? 'as drawn' : 'plain'}. The opening itself always closes at the same pace.`; });
$('time').addEventListener('input', e => { S.play = S.cuts = false; note(''); jump(+e.target.value); });
function paint() {
  for (const [k, b] of Object.entries(ui.views)) { press(b, look.name === k); if (k === 'up') b.hidden = S.exit === 'near'; } for (const [k, b] of Object.entries(ui.walls)) press(b, S.wall === k); for (const [k, b] of Object.entries(ui.exits)) press(b, S.exit === k); for (const [k, b] of Object.entries(ui.signs)) press(b, S.signs[k]); press($('sizes'), S.sizes); press($('play'), S.play); $('play').textContent = S.play ? 'Pause' : 'Play the scene'; $('go').textContent = S.leave ? 'Start again' : 'Tell him to get out';
  if (!S.wall) return; const E = EXITS[S.exit], c = Array.isArray(E.cost) ? E.cost : E.cost[walls[S.wall].moves]; $('what').textContent = BETWEEN.find(b => b.id === S.wall).what; $('out').textContent = E.out; $('trade').textContent = E.trade; $('cost').textContent = c[1]; $('count').textContent = S.blows ? `blow ${S.blows}` : 'first sight';
}

// ---------------------------------------------------------------- frames
function resize() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (look.name && S.wall) fit(viewOf(look.name)); if (S.wall) render(); }
function render() {
  aim(); const outside = Math.max(0, Math.abs(camera.position.x) - W, camera.position.y - ROOM.h, -camera.position.z), high = look.name === 'up' || look.name === 'side'; lamp.cold.intensity = CFG.light.cold * (1 + 3.4 * smooth(0, 1.2, outside)); sky.intensity = high ? CFG.light.sky : 0; if (look.name === 'up') day.light.intensity = 0;
  her2.group.visible = high && S.exit === 'far'; her.group.visible = !(look.name === 'talk' || look.name === 'out' || look.name === 'cut'); stain.mat.visible = !high; renderer.render(scene, camera); placeTags();
}
let last = 0, slow = 0, seen = 0;
function loop(now) { const real = (now - last) / 1000 || 0; last = now; tick(Math.min(0.05, real)); render(); if (real < 0.5) { slow += real; if (++seen === 45) { if (slow / seen > 0.036 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); renderer.setPixelRatio(ratio); resize(); } slow = seen = 0; } } requestAnimationFrame(loop); }
S.exit = Q.get('exit') === 'near' ? 'near' : 'far'; setWall(Q.get('wall') || BETWEEN[0].id); new ResizeObserver(resize).observe(canvas); resize(); setView(CFG.views[Q.get('view')] ? Q.get('view') : 'her'); tick(1 / 60); render(); $('wait').hidden = true;
if (!AUTO) requestAnimationFrame(t => { last = t; loop(t); });

window.__boy = {
  puffs,
  wall(id) { setWall(id); tick(1 / 60); render(); }, exit(id) { setExit(id); tick(1 / 60); render(); }, view(n) { setView(n); render(); }, strike, again, go: goNow, jump(n) { jump(n); tick(1 / 60); render(); }, signs(o) { Object.assign(S.signs, o); paint(); }, force(f) { S.force = f; }, sizes(on) { S.sizes = on; drawSizes(); paint(); },
  step(s, show = true) { for (let t = s; t > 1e-6; t -= 0.05) tick(Math.min(0.05, t)); if (show) render(); }, play() { $('play').click(); },
  state: () => ({ wall: S.wall, exit: S.exit, blows: S.blows, L: +S.L.toFixed(3), text: $('exit').textContent, view: look.name, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, ratio }), THREE, scene, camera, renderer, look, S, boy, room, walls, day, through, lamp,
};
