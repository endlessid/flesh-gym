// The Flesh, 07A: what the growth is built from. A viewer for the models, their sizes and their two rooms.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../07-shared/metrics.js';
import { createSkin } from '../07-shared/skin.js';
import { MODELS, H, CFG as P, build, model } from './pieces.js';
import { ROOMS, place, count, melt, press, bodyField, liningMesh } from './layout.js';
import { createRoom, stain, person, surroundings, mat } from './room.js';

const eye = M.character.eye, Wg = M.granary.width / 2, Zg = M.granary.depth / 2;
const CFG = {
  fov: 58, exposure: 1.12, ratio: 2,
  dry: 0.7, hold: 4, warn: 0.9, soak: 2.4,                     // seconds: it shrinks, stays open, quivers, closes
  // what is looked at, from where (turn and lift in radians, distance in metres), how wide a strip must fit
  views: {
    granary: {
      door: { label: 'From the door', at: [0.35, 1.5, 0], turn: -0.10, lift: (eye - 1.5) / 6.4, far: 6.4, wide: 6.2 },
      gap: { label: 'The gap', at: [2.75, 1.4, -0.9], turn: -0.16, lift: 0.05, far: 3.7, wide: 2.4 },
      hole: { label: 'The middle', at: [-0.8, 1.0, 0.6], turn: 0.42, lift: 0.22, far: 3.4, wide: 3.2 },
      above: { label: 'From above', at: [0, 0.9, 0.1], turn: 0.38, lift: 0.86, far: 10.2, wide: 8.6 },
    },
    cellar: {
      door: { label: 'From the entrance', at: [0.05, 1.42, 2.8], turn: 0.04, lift: (eye - 1.42) / 4.6, far: 4.6, wide: 2.7 },
      second: { label: 'Second gap', at: [-0.30, 1.38, -0.2], turn: 0.16, lift: 0.05, far: 2.75, wide: 2.2 },
      boy: { label: 'The boy', at: [0.1, 1.0, -4.6], turn: -0.10, lift: 0.12, far: 2.6, wide: 2.6 },
      above: { label: 'From above', at: [0, 0.4, -0.2], turn: 0.86, lift: 0.95, far: 10.8, wide: 10.6 },
    },
  },
  stand: { granary: [[1.75, 0.75, -0.5]], cellar: [[-0.72, 4.15, -0.5]] },          // where the player character stands for scale: x, z, turn
  boyIn: { turn: 0.35 },
  laid: { fov: 26, gapX: 5.6, gapZ: 6.8, beside: 0.55, wall: { t: M.wall.thickness, z: 1.5 }, dimsFrom: 62 },     // dimension lines appear from this many pixels per metre
};
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1', T0 = performance.now();
const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
const fov = () => S.show === 'laid' ? CFG.laid.fov : CFG.fov;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, cm = v => `${v.toFixed(2)} m`, dm = v => `${v.toFixed(1)} m`;

// ---------------------------------------------------------------- scene
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: AUTO });
let ratio = AUTO ? 1 : Math.min(devicePixelRatio || 1, PHONE ? 1.6 : CFG.ratio);
renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = CFG.exposure; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d0b0a); scene.environment = surroundings(renderer); scene.environmentIntensity = 0.42;
const camera = new THREE.PerspectiveCamera(CFG.fov, 1, 0.08, 90), skin = createSkin({ space: true });
skin.uniforms.uWound.value.set(0, -50, 0); skin.uniforms.uBreath.value = 0.004;
const flat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, shadowSide: THREE.FrontSide }), wood = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
// the light she carries: it stands beside the viewer and follows
const torch = new THREE.SpotLight(0xffe2c4, 40, 0, 0.8, 0.7, 2); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.normalBias = 0.03; torch.shadow.bias = -0.0006; torch.shadow.radius = 3; torch.shadow.camera.near = 0.4; torch.shadow.camera.far = 24; scene.add(torch, torch.target);
const from = new THREE.Vector3(99, 0, 0);

// ---------------------------------------------------------------- meshes
const colourOf = (m, i = 0) => new THREE.Color(m.colour).multiplyScalar(1 - 0.16 * (i % 2));
// data: { position, normal, ao, edge, index }, in the room's coordinates. colour: for the flat look
function fleshMesh(data, colour) {
  const g = new THREE.BufferGeometry(), n = data.count, set = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s));
  set('position', data.position, 3); set('normal', data.normal, 3); set('aRest', data.position.slice(), 3); set('aAO', data.ao, 1); set('aEdge', data.edge, 1); set('aDry', new Float32Array(n), 1); set('aScar', new Float32Array(n), 1);
  if (colour) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 0.35 + 0.65 * data.ao[i]; c[i * 3] = colour.r * k; c[i * 3 + 1] = colour.g * k; c[i * 3 + 2] = colour.b * k; } set('color', c, 3); }
  g.setIndex(new THREE.BufferAttribute(data.index, 1)); const o = new THREE.Mesh(g, colour ? flat : skin.material); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
// a rigid copy of a model where a layout puts it: nothing about the mesh changes but its place
function copyOf(p, room) {
  const b = build(p.id), n = b.count, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), a = [0, 0, 0], v = [0, 0, 0];
  for (let i = 0; i < n; i++) { const k = i * 3; v[0] = b.position[k]; v[1] = b.position[k + 1]; v[2] = b.position[k + 2]; pos.set(p.toRoom(v, a), k); v[0] = b.normal[k]; v[1] = b.normal[k + 1]; v[2] = b.normal[k + 2]; nor.set(p.turned(v, a), k); }
  let index = b.index; if (p.mirror) { index = index.slice(); for (let i = 0; i < index.length; i += 3) { const t = index[i]; index[i] = index[i + 1]; index[i + 1] = t; } }
  if (room) press(room, pos, p.key);
  return { position: pos, normal: nor, ao: b.ao, edge: b.edge, index, count: n };
}
function hardOf(p, tint) {
  const h = build(p.id).hard; if (!h) return null; const g = new THREE.BufferGeometry(), pos = new Float32Array(h.position.length), nor = new Float32Array(h.normal.length), a = [0, 0, 0];
  for (let i = 0; i < pos.length; i += 3) { pos.set(p.toRoom(h.position.subarray(i, i + 3), a), i); nor.set(p.turned(h.normal.subarray(i, i + 3), a), i); }
  const col = tint ? h.colour.map((v, i) => tint.toArray()[i % 3] * (0.25 + 1.6 * v)) : h.colour;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(h.index, 1));
  const o = new THREE.Mesh(g, wood); o.castShadow = true; return o;
}
// Everything of a mesh that a lip carries with it, and where it goes when the lip is dry. One second shape, blended in.
function movers(mesh, lips) {
  const g = mesh.geometry, R = g.attributes.aRest.array, N = g.attributes.normal.array.slice(), out = lips.map(p => ({ lip: p, at: [], to: [], nor: [], dry: [] })), l = [0, 0, 0], n = [0, 0, 0], a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
  const inv = p => { const t = -p.turn * Math.PI / 180, cs = Math.cos(t), s = Math.sin(t), f = p.mirror ? -1 : 1; return (x, y, z, o) => { o[0] = x * cs + z * s; o[1] = y; o[2] = (-x * s + z * cs) * f; }; };
  for (const o of out) {
    const p = o.lip, mv = p.model.move, r = mv.reach, back = inv(p);
    for (let i = 0; i < R.length / 3; i++) {
      p.toModel(R[i * 3], R[i * 3 + 1], R[i * 3 + 2], l); if (l[0] < r.x0 || l[0] > r.x1 || l[1] > r.y1 || l[2] < r.z0 || l[2] > r.z1) continue;
      back(N[i * 3], N[i * 3 + 1], N[i * 3 + 2], n); const dry = mv.pose(l, n, a, b); if (Math.abs(a[0] - l[0]) < 1e-4) continue;
      o.at.push(i); o.dry.push(dry); p.toRoom(a, c); o.to.push(...c); p.turned(b, c); o.nor.push(...c);
    }
  }
  return { set(k, open) { const o = out[k], q = g.attributes.position.array, m = g.attributes.normal.array, d = g.attributes.aDry.array, e = open * open * (3 - 2 * open);
    o.at.forEach((i, j) => { for (let u = 0; u < 3; u++) { q[i * 3 + u] = R[i * 3 + u] + (o.to[j * 3 + u] - R[i * 3 + u]) * e; m[i * 3 + u] = N[i * 3 + u] + (o.nor[j * 3 + u] - N[i * 3 + u]) * e; } d[i] = Math.min(1, open * 1.5) * o.dry[j]; });
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.aDry.needsUpdate = true; } };
}

// ---------------------------------------------------------------- state
const S = { time: 0, place: ROOMS[Q.get('place')] ? Q.get('place') : 'granary', show: ['finished', 'pieces', 'laid'].includes(Q.get('show')) ? Q.get('show') : 'finished', oneoffs: Q.get('oneoffs') === '1' ? 1 : 2, card: null, focus: null, said: 0 };
const look = { turn: 0, lift: 0, far: 4, at: new THREE.Vector3(), name: '' }, stages = new Map(); let now = null;
const TEXT = {
  finished: 'The placed models melted once into one body, as a merge tool would do it. Move a model and the room has to be melted and checked again.',
  pieces: 'The same models before melting, one colour each. They simply pass through each other. Grey is dressing: thin growth on the walls that the project can take from what it has. It is not counted.',
  laid: 'Each model once, beside the player character. Sizes read width × height × depth, for the model at full size; in a room it is fitted to the ceiling.',
};
const pause = () => new Promise(r => AUTO ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0)));
async function wait(text) { $('wait').textContent = text; $('wait').hidden = false; await pause(); }

// The boy's place is designed on 07B, so here it is only the room to keep free: an outlined box with the boy in it
function reserve() {
  const g = new THREE.Group(), B = P.boy, box = new THREE.BoxGeometry(B.half * 2 - 0.06, B.high, B.long), col = model('boy').colour, boy = person(M.child, 0xa98b58);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: col })), glass = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }));
  for (const o of [edge, glass]) { o.position.set(0, B.high / 2 + 0.01, B.long / 2 + 0.02); g.add(o); } boy.position.set(B.at[0], 0, B.at[1]); boy.rotation.y = CFG.boyIn.turn; g.add(boy); return g;
}
const adult = () => person(M.character, 0x6d7f92);
// One stage: a room with everything in it, built when it is first asked for
async function room(name, oneoffs) {
  const key = `${name} ${name === 'cellar' ? 0 : oneoffs}`; let s = stages.get(key); if (s) return s;                     // the cellar is the same with one or two
  await wait('Building the models…'); s = { key, room: name, group: new THREE.Group(), placed: place(name, oneoffs), lips: [], tags: [] }; s.body = s.placed.filter(p => !p.model.standIn);
  for (const id of new Set(s.body.map(p => p.id))) { build(id); await pause(); }
  const shell = createRoom(name); s.group.add(shell); s.shell = shell; stain(shell, bodyField(name, s.body));
  for (const [x, z, t] of CFG.stand[name]) { const g = adult(); g.position.set(x, 0, z); g.rotation.y = Math.PI + t; s.group.add(g); }
  s.hard = []; for (const p of s.body) { const h = hardOf(p); if (h) { s.group.add(h); s.hard.push(h); } }
  for (const p of s.placed) if (p.model.standIn) { const b = reserve(); b.position.set(p.x, 0, p.z); s.group.add(b); s.tags.push(tag('note', 'Room kept for the boy: see 07B', [p.x, 1.95, p.z + P.boy.long])); }
  s.lipsAt = s.placed.filter(p => p.model.move); s.lips = s.lipsAt.map(p => ({ p, name: `lip ${p.key}`, open: 0, t: -1, shown: 0, at: new THREE.Vector3(...p.toRoom([-0.4, 1.2, 0], [0, 0, 0])) }));
  s.looks = {}; stages.set(key, s); return s;
}
async function lookOf(s, kind) {
  if (s.looks[kind]) return s.looks[kind]; const g = new THREE.Group(), list = [];
  if (kind === 'finished') { await wait('Melting the models into one body…'); const d = melt(s.room, s.body), m = fleshMesh(d); g.add(m); list.push(movers(m, s.lipsAt)); s.triangles = d.index.length / 3; }
  else {
    await wait('Placing the models…');
    const seen = {}; for (const p of s.body) { const i = seen[p.id] = (seen[p.id] ?? -1) + 1, col = colourOf(p.model, i), m = fleshMesh(copyOf(p, s.room), col); g.add(m); if (p.model.move) { const k = s.lipsAt.indexOf(p), v = movers(m, [p]); list.push({ set: (j, o) => { if (j === k) v.set(0, o); } }); }
      const h = hardOf(p, col); if (h) g.add(h); const a = p.toRoom(p.id === 'lip' ? [-0.75, 1.55, 0.7] : p.id === 'breach' ? [0.1, 1.5, 0.5] : [0, 1.5, 0], [0, 0, 0]); s.tags.push(tag('piece', p.model.name, a, { colour: p.model.colour })); }
    const l = liningMesh(s.room); if (l) g.add(fleshMesh(l, new THREE.Color(0x77706a)));
  }
  s.group.add(g); s.looks[kind] = { group: g, movers: list }; return s.looks[kind];
}

// ---------------------------------------------------------------- laid out: each model beside the figure, with its sizes
const ink = new THREE.LineBasicMaterial({ color: 0xffcf8f }), inkHot = new THREE.LineBasicMaterial({ color: 0xff7a4a });
const slot = i => [(i % 2 - 0.5) * CFG.laid.gapX, (Math.floor(i / 2) - 0.5) * CFG.laid.gapZ];
async function laidOut(oneoffs) {
  const key = `laid ${oneoffs}`; let s = stages.get(key); if (s) return s;
  await wait('Laying the models out…'); s = { key, group: new THREE.Group(), lips: [], tags: [], spots: {}, each: {} };
  const G = 16, floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(0x4a4540)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.group.add(floor);
  const pts = []; for (let i = -G; i <= G; i++) pts.push(i, 0.004, -G, i, 0.004, G, -G, 0.004, i, G, 0.004, i); const lines = new THREE.BufferGeometry(); lines.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); s.group.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: 0x7a7066, transparent: true, opacity: 0.35 })));
  const sun = new THREE.DirectionalLight(0xe6ebf2, 2.4); sun.position.set(-6, 11, 9); sun.castShadow = true; const c = sun.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.far = 30; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; s.group.add(sun, new THREE.HemisphereLight(0xcfdaea, 0x6b5642, 1.3)); s.sun = sun;
  const want = ['divider', 'lip', 'breach', 'boy'].map(model).filter(m => oneoffs > 1 || m.id !== 'breach');
  for (const m of want) {
    const i = MODELS.indexOf(m), G1 = new THREE.Group(); s.group.add(G1); s.each[m.id] = G1;
    const b = build(m.id); await pause(); const [cx, cz] = slot(i), ox = cx - (b.lo[0] + b.hi[0]) / 2 + 0.35, oz = cz - (b.lo[2] + b.hi[2]) / 2;
    const p = { id: m.id, model: m, turn: 0, mirror: false, toRoom: (v, o) => { o[0] = v[0] + ox; o[1] = v[1]; o[2] = v[2] + oz; return o; }, turned: (v, o) => { o[0] = v[0]; o[1] = v[1]; o[2] = v[2]; return o; }, toModel: (x, y, z, o) => { o[0] = x - ox; o[1] = y; o[2] = z - oz; return o; } };
    let mesh = null; if (m.standIn) { const g = reserve(); g.position.copy(new THREE.Vector3(ox, 0, oz)); G1.add(g); } else { mesh = fleshMesh(copyOf(p)); G1.add(mesh); const h = hardOf(p); if (h) G1.add(h); }
    const at = (x, y, z) => new THREE.Vector3(x + ox, y, z + oz), L = b.lo, U = b.hi, f = U[2] + 0.22, dims = [];
    const line = (a, e, text, o = {}) => {              // a dimension line: two ends with a tick at each
      const dir = e.clone().sub(a).normalize(), t = (Math.abs(dir.y) > 0.5 ? new THREE.Vector3(1, 0, 0) : Math.abs(dir.x) > 0.5 && !o.up ? new THREE.Vector3(0, 0, 1) : o.up ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).multiplyScalar(0.09), q = [];
      for (const v of [a, e, a.clone().sub(t), a.clone().add(t), e.clone().sub(t), e.clone().add(t)]) q.push(v.x, v.y, v.z);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); const l = new THREE.LineSegments(g, o.hot ? inkHot : ink); G1.add(l);
      const mid = a.clone().lerp(e, 0.5); if (o.off) mid.add(new THREE.Vector3(...o.off)); const g2 = tag('dim', text, mid.toArray(), { of: m.id, close: o.close, line: l }); s.tags.push(g2); dims.push(g2);
    };
    line(at(L[0], 0.02, f), at(U[0], 0.02, f), dm(b.size[0]));
    line(at(L[0] - 0.16, 0, U[2]), at(L[0] - 0.16, U[1], U[2]), dm(b.size[1]));
    if (m.id === 'lip') {
      const t = CFG.laid.wall.t, w = CFG.laid.wall.z, wall = new THREE.Mesh(new THREE.BoxGeometry(t, H, 2 * w), mat(0xa79c84, null)); wall.position.copy(at(t / 2, H / 2, -0.55)); wall.castShadow = wall.receiveShadow = true; G1.add(wall);
      const e = P.lip.depth / 2, z = U[2] + 0.02;
      line(at(-M.lip.rest, 1.05, z), at(0, 1.05, z), `${cm(M.lip.rest)} gap when shut`, { up: true, off: [0.72, 0, 0], close: true });
      line(at(-M.lip.burnt, 0.62, z), at(0, 0.62, z), `${cm(M.lip.burnt)} gap when burnt`, { up: true, hot: true, off: [0.72, 0, 0], close: true });
      line(at(-0.02, P.lip.top, z), at(-0.02, 0, z), `${dm(P.lip.top)} high`, { off: [0.42, 0.55, 0], close: true });
      line(at(t + 0.12, 0.02, -e), at(t + 0.12, 0.02, e), `${dm(P.lip.depth)} to squeeze through`, { off: [0.75, 0, 0], close: true });
      s.lips.push({ p, name: 'lip', open: 0, t: -1, shown: 0, at: at(-0.4, 1.2, 0) }); s.mover = movers(mesh, [p]);
    } else line(at(U[0] + 0.18, 0.02, L[2]), at(U[0] + 0.18, 0.02, U[2]), dm(b.size[2]));
    const a = adult(); a.position.copy(at(L[0] - CFG.laid.beside, 0, U[2] - 0.35)); a.rotation.y = 0.35; G1.add(a);
    s.tags.push(tag('name', m.name, at((L[0] + U[0]) / 2, 0, f + 0.42).toArray(), { of: m.id, colour: m.colour, size: `${b.size.map(v => v.toFixed(1)).join(' × ')} m`, short: m.short }));
    s.spots[m.id] = { at: at((L[0] + U[0]) / 2 - 0.15, U[1] * 0.5 - 0.22, U[2] * 0.6), wide: b.size[0] + 2.2, tall: U[1] + 1.9 };
  }
  if (s.mover) s.looks = { laid: { group: s.group, movers: [s.mover] } };
  stages.set(key, s); return s;
}

// ---------------------------------------------------------------- labels that follow the picture
function tag(kind, text, at, o = {}) {
  const el = document.createElement(kind === 'name' ? 'button' : 'div'); el.className = `tag ${kind}`; if (o.colour) el.style.setProperty('--c', `#${new THREE.Color(o.colour).getHexString()}`);
  if (kind === 'name') { el.type = 'button'; const b = document.createElement('b'), i = document.createElement('span'); b.textContent = text; i.textContent = o.size; el.append(b, i); el.addEventListener('click', () => openCard(o.of)); o.el2 = i; } else el.textContent = text;
  el.hidden = true; $('tags').append(el); return { kind, el, at: new THREE.Vector3(...at), ...o };
}
const v3 = new THREE.Vector3();
function layTags() {
  const w = canvas.clientWidth, h = canvas.clientHeight, taken = [];
  for (const s of stages.values()) for (const t of s.tags) {
    let on = s === now && !(t.kind === 'piece' && S.show !== 'pieces');
    if (on && t.kind === 'dim') { on = t.line.visible; }
    if (on && t.kind === 'note') on = look.name === 'boy' || look.lift > 0.5;
    if (on && t.kind === 'name' && S.focus) on = t.of === S.focus;
    if (on) { v3.copy(t.at).project(camera); const d = t.at.distanceTo(camera.position); if (v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05 || (t.kind === 'piece' && look.lift < 0.5 && d > look.far + 1.3)) on = false; }
    t.el.hidden = !on; if (!on) continue;
    if (t.kind === 'name') { const x = S.focus ? t.short : t.size; if (t.el2.textContent !== x) t.el2.textContent = x; }
    const bw = t.el.offsetWidth, bh = t.el.offsetHeight; let x = clamp((v3.x * 0.5 + 0.5) * w - bw / 2, 4, w - bw - 4), y = clamp((0.5 - v3.y * 0.5) * h - (t.kind === 'name' ? 0 : bh / 2), 4, h - bh - 4);
    for (let k = 0; k < 6; k++) { const q = taken.find(r => x < r[2] && x + bw > r[0] && y < r[3] && y + bh > r[1]); if (!q) break; y = q[3] + 2; }
    if (y + bh > h) { t.el.hidden = true; continue; }
    taken.push([x, y, x + bw, y + bh]); t.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}

// ---------------------------------------------------------------- fire on the lip
const flash = new THREE.PointLight(0xff8a35, 0, 5, 2); scene.add(flash);
const seen = l => { v3.copy(l.at).project(camera); return v3.z < 1 && Math.abs(v3.x) < 1 && Math.abs(v3.y) < 1.1; };
function burn() {
  if (!now) return 0; const all = look.lift > 0.5 || S.show === 'laid', far = l => l.at.distanceTo(camera.position), sight = now.lips.filter(seen), first = Math.min(...sight.map(far)), near = sight.filter(l => all || far(l) < first + 2);      // a lip behind another one is out of reach
  if (!near.length) { note(S.show === 'laid' ? 'The Lip is the one that burns. Tap it in the list.' : 'No lip in sight from here. Choose a view of a gap.'); return 0; }
  for (const l of near) l.t = l.t >= 0 && l.t < CFG.dry + CFG.hold + CFG.warn ? Math.min(l.t, CFG.dry) : 0;
  flash.position.copy(near[0].at).lerp(camera.position, 0.25); S.flash = 1; note(`It dries and shrinks: ${cm(M.lip.rest)} becomes about ${cm(M.lip.burnt)}. Then it soaks back by itself.`); return near.length;
}
function note(t) { $('note').textContent = t; S.said = t ? 7 : 0; }
function tick(dt) {
  S.time += dt; if (S.said > 0) { S.said -= dt; if (S.said <= 0) note(''); }
  S.flash = Math.max(0, (S.flash || 0) - dt / 0.6); flash.intensity = 14 * S.flash;
  for (const l of now?.lips || []) {
    if (l.t >= 0) { l.t += dt; const a = CFG.dry, b = a + CFG.hold, c = b + CFG.warn, d = c + CFG.soak; l.open = l.t < a ? l.t / a : l.t < b ? 1 : l.t < c ? 1 - 0.05 * (0.5 - 0.5 * Math.cos((l.t - b) * 26)) : 0.95 * (1 - clamp((l.t - c) / (d - c))); if (l.t > d) { l.t = -1; l.open = 0; } }
    const key = `${S.show} ${l.open.toFixed(4)}`; if (l.shown !== key) { l.shown = key; const k = now.lips.indexOf(l); for (const m of now.looks[S.show].movers) m.set(k, l.open); renderer.shadowMap.needsUpdate = true; }
  }
  skin.update(S.time);
}

// ---------------------------------------------------------------- what is on stage
let turn = 0;
async function stage(view) {
  const me = ++turn, laid = S.show === 'laid', s = laid ? await laidOut(S.oneoffs) : await room(S.place, S.oneoffs); if (!laid) await lookOf(s, S.show); if (me !== turn) return;
  if (now) scene.remove(now.group); now = s; scene.add(s.group);
  if (!laid) { for (const [k, l] of Object.entries(s.looks)) l.group.visible = k === S.show; for (const h of s.hard) h.visible = S.show === 'finished'; }
  for (const l of s.lips) l.shown = '';
  torch.visible = !laid; scene.fog = laid ? null : S.place === 'cellar' ? new THREE.Fog(0x0d0b0a, 9, 24) : null; skin.setAgitation(0); skin.uniforms.uBreath.value = 0.004;
  if (laid && S.focus && !s.spots[S.focus]) S.focus = null;
  camera.fov = fov(); camera.aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1); views(); if (laid) setView(S.focus || 'all'); else setView(view && CFG.views[S.place][view] ? view : 'door');
  tick(0); paint(); from.set(99, 0, 0); renderer.shadowMap.needsUpdate = true; resize(); $('wait').hidden = true; S.ms ||= Math.round(performance.now() - T0);
}
function viewsNow() {
  if (S.show !== 'laid') return CFG.views[S.place];
  const s = now?.spots || {}, out = { all: { label: 'All', at: [0.1, 0.4, 0.55], turn: 0, lift: 0.66, far: 23.5, wide: 11.8 } };
  for (const m of MODELS) if (s[m.id]) { const q = s[m.id]; out[m.id] = { label: m.name, at: q.at.toArray(), turn: m.id === 'lip' ? 0.16 : 0.1, lift: 0.2, far: q.tall / (2 * Math.tan(fov() * Math.PI / 360)) + 0.6, wide: q.wide }; }
  return out;
}
function setView(name) {
  const v = viewsNow()[name]; if (!v) return false; if (S.show === 'laid') S.focus = name === 'all' ? null : name; note('');
  look.name = name; look.turn = v.turn; look.lift = v.lift; look.at.set(...v.at); look.far = fit(v); paint(); return true;
}
// on a phone the row of views covers the top of the picture: step back a little and shift the picture down
const small = () => canvas.clientWidth < 700, fit = v => Math.max(v.far, v.wide / 2 / (Math.tan(fov() * Math.PI / 360) * camera.aspect)) * (small() && (S.show === 'laid' || look.name === 'above') ? 1.16 : 1);
function aim() {
  look.lift = clamp(look.lift, -0.2, 1.5); look.far = clamp(look.far, 0.5, 48); const c = Math.cos(look.lift);
  camera.position.set(look.at.x + look.far * Math.sin(look.turn) * c, Math.max(0.12, look.at.y + look.far * Math.sin(look.lift)), look.at.z + look.far * Math.cos(look.turn) * c); camera.lookAt(look.at);
}
function render() {
  if (!now) return; aim();
  // the door she came in by is out of the way while you stand in it or behind it
  if (now.shell) { const on = camera.position.z < ROOMS[S.place].z1 - 0.5; now.shell.traverse(o => { if (o.name === 'way in') o.visible = on; }); }
  if (S.show === 'laid') { const perMetre = canvas.clientHeight / (2 * look.far * Math.tan(fov() * Math.PI / 360)); for (const [k, g] of Object.entries(now.each)) if (g.visible !== (!S.focus || S.focus === k)) { g.visible = !g.visible; renderer.shadowMap.needsUpdate = true; } for (const t of now.tags) if (t.line) t.line.visible = S.focus ? t.of === S.focus : !t.close && perMetre > CFG.laid.dimsFrom; } camera.updateMatrixWorld();
  if (torch.visible && camera.position.distanceTo(from) > 0.12) {
    from.copy(camera.position); const r = v3.setFromMatrixColumn(camera.matrixWorld, 0).clone(), hi = ROOMS[S.place].height; torch.position.copy(camera.position).addScaledVector(r, S.place === 'cellar' ? 0.45 : -0.5); torch.position.y += camera.position.y > hi ? 1 : 0.35; torch.target.position.copy(look.at); torch.target.updateMatrixWorld();
    const d = Math.max(2.4, torch.position.distanceTo(look.at)); torch.intensity = (S.place === 'cellar' ? 2.5 : 0.7) * Math.min(d, 13) ** 2; const u = now.shell.userData; if (u.sky) u.sky.intensity = u.skyAt * (camera.position.y > hi ? 1.9 : 1); renderer.shadowMap.needsUpdate = true;
  }
  renderer.render(scene, camera); layTags();
}
const touches = new Map(); let pinch = null; const span = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function pan(dx, dy) { const k = 2 * look.far * Math.tan(fov() * Math.PI / 360) / canvas.clientHeight, r = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1); look.at.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); look.at.x = clamp(look.at.x, -7, 7); look.at.y = clamp(look.at.y, 0.1, 3); look.at.z = clamp(look.at.z, -7, 7); }
const freed = () => { if (look.name) { look.name = ''; paint(); } };
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = touches.size === 2 ? span() : null; });
canvas.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (touches.size === 1) { if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else { look.turn -= dx * 0.006; look.lift += dy * 0.006; } } else if (touches.size === 2 && pinch) { const n = span(); if (n.d > 1 && pinch.d > 1) look.far *= pinch.d / n.d; pan(n.x - pinch.x, n.y - pinch.y); pinch = n; } if (dx || dy) freed(); });
const lift = e => { touches.delete(e.pointerId); pinch = touches.size === 2 ? span() : null; }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); look.far *= Math.exp(e.deltaY * 0.0012); freed(); }, { passive: false });

// ---------------------------------------------------------------- controls, list and cards
const press1 = (el, on) => el.setAttribute('aria-pressed', String(!!on)), make = (tagName, cls, text) => { const e = document.createElement(tagName); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (to, text, go) => { const b = make('button', '', text); b.type = 'button'; b.addEventListener('click', go); to.append(b); return b; }, ui = { show: {}, place: {}, oneoffs: {}, views: {} };
const set = (k, v) => { if (S[k] === v && now) return Promise.resolve(); const keep = k === 'oneoffs' || (k === 'show' && v !== 'laid' && S.show !== 'laid') ? look.name : null; S[k] = v; if (k === 'place' && S.show === 'laid') S.show = 'finished'; if (k !== 'oneoffs') S.focus = k === 'show' ? S.focus : null; paint(); return stage(keep); };
for (const [k, t] of [['finished', 'Finished'], ['pieces', 'By piece'], ['laid', 'Laid out']]) ui.show[k] = button($('show'), t, () => set('show', k));
for (const k of Object.keys(ROOMS)) ui.place[k] = button($('place'), ROOMS[k].name, () => set('place', k));
for (const [k, t] of [[1, 'One'], [2, 'Two']]) ui.oneoffs[k] = button($('oneoffs'), t, () => set('oneoffs', k));
$('burn').addEventListener('click', burn);
function views() { $('views').replaceChildren(); ui.views = {}; for (const [k, v] of Object.entries(viewsNow())) ui.views[k] = button($('views'), v.label, () => { setView(k); if (S.show === 'laid') { S.card = S.focus; list(); } }); }
function openCard(id) { S.card = S.card === id && S.show !== 'laid' ? null : id; if (S.show === 'laid') setView(id); list(); const el = document.querySelector('.item[aria-expanded="true"]'); if (el && !AUTO) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); else if (el) el.scrollIntoView({ block: 'start' }); }
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
function list() {
  const c = count(S.oneoffs); $('total').textContent = `Models to build: ${c.general} general + ${c.oneOff} one-off`; $('list').replaceChildren();
  for (const { model: m, granary, cellar } of c.rows) {
    const b = build(m.id), it = make('button', 'item'), open = S.card === m.id; it.type = 'button'; it.setAttribute('aria-expanded', open); it.style.setProperty('--c', `#${new THREE.Color(m.colour).getHexString()}`);
    const mid = make('span'), end = make('span', 'n'); mid.append(make('b', '', m.name), make('small', '', `${m.kind === 'general' ? 'General' : 'One-off'}${m.works ? ', the one that works' : m.standIn ? ', stand-in' : ''}`)); end.append(make('small', '', `${b.size.map(v => v.toFixed(1)).join(' × ')} m`), make('small', '', `granary ${granary} · cellar ${cellar}`)); it.append(make('i'), mid, end); it.addEventListener('click', () => { if (S.card === m.id && S.show === 'laid') { S.card = null; setView('all'); list(); } else openCard(m.id); }); $('list').append(it);
    if (!open) continue; const card = make('div', 'card'), dl = make('dl'), say = (h, ...t) => { dl.append(make('dt', '', h)); for (const x of t) dl.append(make('dd', '', x)); };
    say('What it does', m.does); say('Size', `${dm(b.size[0])} wide, ${dm(b.size[1])} high, ${dm(b.size[2])} deep.`, ...(m.id === 'lip' ? [`Gap ${cm(M.lip.rest)} shut, ${cm(M.lip.burnt)} burnt. She needs ${cm(M.gap.squeeze)} to squeeze. The squeeze is ${dm(P.lip.depth)} deep, the opening ${dm(P.lip.top)} high.`] : []), ...(m.kind === 'general' ? [`Fitted to the ceiling: ${Math.round(100 * ROOMS.granary.height / H)}% in the granary, ${Math.round(100 * ROOMS.cellar.height / H)}% in the cellar.`] : []));
    say('Where it may go', m.where); say(m.states.length > 1 ? 'States' : 'State', ...m.states); say('Placed', [granary && `${times(granary)} in the granary`, cellar && `${times(cellar)} in the cellar`].filter(Boolean).join(', ') + '.'); say('Sketch mesh', `${b.triangles.toLocaleString('en')} triangles.`); card.append(dl);
    if (S.show !== 'laid') button(card, 'See it laid out', () => { S.focus = m.id; S.show = 'laid'; paint(); stage(); }); $('list').append(card);
  }
}
function paint() {
  for (const g of ['show', 'place', 'oneoffs']) for (const [k, b] of Object.entries(ui[g])) press1(b, String(S[g]) === k && !(g === 'place' && S.show === 'laid')); for (const [k, b] of Object.entries(ui.views)) press1(b, look.name === k);
  $('says').textContent = TEXT[S.show]; $('name').textContent = S.show === 'laid' ? '07A · Pieces' : `07A · Pieces · ${ROOMS[S.place].name}`; $('total').textContent || list(); const c = count(S.oneoffs), t = `Models to build: ${c.general} general + ${c.oneOff} one-off`; if ($('total').textContent !== t) { if (!c.rows.some(r => r.model.id === S.card)) S.card = null; list(); }
}

// ---------------------------------------------------------------- frames
function resize() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = fov(); if (small()) camera.setViewOffset(w, h, 0, -24, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); const v = look.name && viewsNow()[look.name]; if (v) look.far = fit(v); render(); }
let last = 0, slow = 0, seenN = 0;
function loop(t) {
  const real = (t - last) / 1000 || 0, dt = Math.min(0.05, real); last = t; tick(dt); render();
  if (real < 0.5) { slow += real; if (++seenN === 45) { if (slow / seenN > 0.036 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); renderer.setPixelRatio(ratio); resize(); } slow = seenN = 0; } }     // a phone that cannot keep up gets fewer pixels, not fewer frames
  requestAnimationFrame(loop);
}
new ResizeObserver(() => { if (now) resize(); }).observe(canvas);
if (S.show === 'laid' && model(Q.get('view'))) S.focus = S.card = Q.get('view');
const ready = pause().then(() => stage(Q.get('view'))).then(() => { list(); if (Q.get('burn') === '1') { burn(); if (AUTO) { tick(1); render(); } } if (!AUTO) requestAnimationFrame(t => { last = t; loop(t); }); });

window.__pieces = {
  ready, place: v => set('place', v), show: v => set('show', v), oneoffs: v => set('oneoffs', v), view: n => { const ok = setView(n); render(); return ok; }, card: id => { openCard(id); render(); }, burn: () => burn(),
  step(s) { for (let t = s; t > 1e-6; t -= 1 / 30) tick(Math.min(1 / 30, t)); render(); },
  cam({ at, ...o }) { Object.assign(look, o); if (at) look.at.set(...at); look.name = ''; render(); },
  state() {
    const c = count(S.oneoffs);
    return { place: S.place, show: S.show, oneoffs: S.oneoffs, view: look.name, card: S.card, models: `${c.general} general + ${c.oneOff} one-off`, placed: Object.fromEntries(c.rows.map(r => [r.model.name, [r.granary, r.cellar]])), firstPictureMs: S.ms, meltedTriangles: now?.triangles, drawn: renderer.info.render.triangles, ratio, lips: (now?.lips || []).map(l => ({ name: l.name, open: +l.open.toFixed(2), gap: gapOf(l) })) };
  },
  THREE, scene, camera, renderer, skin,
};
// the narrowest place between a lip and what it closes against, read from the mesh on screen, between knee and head
function gapOf(l) {
  let best = 9; const q = [0, 0, 0]; now.looks[S.show]?.group.traverse(o => { const a = o.isMesh && o.geometry.attributes.aRest && o.geometry.attributes.position; if (!a) return; for (let i = 0; i < a.count; i++) { l.p.toModel(a.getX(i), a.getY(i), a.getZ(i), q); if (q[1] > 0.4 && q[1] < 1.7 && Math.abs(q[2]) < P.lip.depth / 2 - 0.05 && q[0] > -1.2 && q[0] < -0.03) best = Math.min(best, -q[0] * (l.p.scale || 1)); } }); return +best.toFixed(3);
}
