// The Flesh, 06B: Space. The harness.
//
// One room, one figure, one follow camera. A test lays out a growth from a small kit of parts.
// Keys 1 2 3 swap the layout while the figure and the camera stay where they are, so two answers
// to one question can be compared from the same spot. How a layout is written: see BUILDING.md.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from '../06-shared/metrics.js';
import { createWorld } from './world.js';
import { ROOMS, makeFigure, makeProps, standIn } from './room.js';
import { createGrowth, PARTS } from './growth.js';
import { createSkin as plainSkin } from './clay.js';
import { createSkin as finishedSkin } from '../06-shared/skin.js';
import { createFx } from './fx.js';
import TESTS from './tests/index.js';
import COSTS from './costs.js';

const CFG = {
  round: '06b',
  walk: 3.2, squeezeWalk: 1.15, crouchWalk: 1.6,       // metres per second
  turn: 12,                            // how fast the figure turns to face its way, radians per second
  slack: 0.02,                         // a gap this much under METRICS.gap.squeeze still lets the body through
  shove: 2.4,                          // how fast a closing lip pushes the body out, metres per second
  // help at a slit: how near the mouth it starts, how far to the side it still works, how roughly she may steer
  help: { ahead: 1.1, aside: 1.0, heading: 0.3, centre: 5 },
  cam: { near: 0.05, pitch: -0.14, low: -1.25, high: 0.9, ease: 5, squeeze: 0.35, mouse: 0.0023, touch: 0.006 },
  fire: { range: 3, spread: 0.12, wait: 0.9 },
  blade: { reach: 1.7, pad: 0.06, wait: 0.45 },
  light: { key: 0xffe6c4, from: [0.5, 1, 0.62], above: [0.12, 1, 0.1], shadow: 1024, sky: 0xc9d6e6, ground: 0x5a4a3e,
           granary: { key: 2.3, fill: 1.45 }, cellar: { key: 1.9, fill: 1.9 }, lamp: 0xffb060, lampPower: 9, lampReach: 4.2 },
  temper: { burn: 0.25, cut: 0.4, calm: 0.09 },        // how much each act stirs it, and how fast it settles per second
  plan: { cell: 0.03, body: [86, 32, 27, 255], hood: [150, 88, 74, 120], hard: [38, 30, 26, 255] },   // colours of a view that is cut open
  step: 1 / 60,                        // the fixed time step
};
const WIDE = M.character.radius, SLIM = M.character.squeezeRadius, NEED = M.gap.squeeze - CFG.slack;
const DEPTHS = [...new Set([M.lip.depth, ...M.lip.depths])].sort((a, b) => a - b);

const Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1';
const TOUCH = !AUTO && matchMedia('(pointer: coarse)').matches;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, round = v => Math.round(v * 1000) / 1000;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// the way a yaw and a pitch point: yaw 0 looks along -z, a positive yaw turns left, a positive pitch looks up
const facing = (yaw, pitch = 0) => ({ x: -Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw) * Math.cos(pitch) });
const along = (o, d, t) => ({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t });

// ---------------------------------------------------------------- renderer and light
// Native resolution, no filter. One warm key light with the only shadow map, one cool fill.
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(AUTO ? 1 : Math.min(devicePixelRatio || 1, TOUCH ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x14110f);
const camera = new THREE.PerspectiveCamera(M.camera.fov, 1, CFG.cam.near, 90); camera.rotation.order = 'YXZ';
const key = new THREE.DirectionalLight(CFG.light.key, 1);
key.castShadow = true; key.shadow.mapSize.set(CFG.light.shadow, CFG.light.shadow); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04;
const fill = new THREE.HemisphereLight(CFG.light.sky, CFG.light.ground, 1), lamp = new THREE.PointLight(CFG.light.lamp, 0, CFG.light.lampReach, 1.6);
scene.add(key, key.target, fill, lamp);
function fitLight(way = CFG.light.from) {                                   // aim the key light and its shadow at the whole room
  const { x0, x1, z0, z1 } = room.bounds, reach = Math.hypot(x1 - x0, z1 - z0, room.height) / 2 + 1, from = new THREE.Vector3(...way).normalize();
  const power = CFG.light[room.kind]; key.intensity = power.key; fill.intensity = power.fill;
  lamp.intensity = room.lamp ? CFG.light.lampPower : 0; if (room.lamp) lamp.position.set(room.lamp[0], room.lamp[1], room.lamp[2] + 0.25);
  key.target.position.set((x0 + x1) / 2, room.height / 2, (z0 + z1) / 2);
  key.position.copy(key.target.position).addScaledVector(from, reach * 2);
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: reach * 4 });
  key.shadow.camera.updateProjectionMatrix();
}
function fit() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); if (cam.fixed?.from) cam.fixed = fixedView(cam.fixed); }
addEventListener('resize', fit);

// ---------------------------------------------------------------- state
const world = createWorld(), fx = createFx(scene);
// Two materials for the same body: plain, to judge the space, and the finished one from 06A, to see both together.
const skins = { plain: plainSkin(), finished: null };
let skin = skins.plain;
function dress(finished) {
  if (finished && !skins.finished) skins.finished = finishedSkin({ space: true });
  skin = finished ? skins.finished : skins.plain; growth?.dress(skin.material);
}
const tintOn = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const me = { x: 0, y: 0, z: 0, yaw: 0, h: M.character.height, crouch: false, squeeze: false, tuck: 0, low: 0, stride: 0, pace: 0, swing: 0, cast: 0,
             wait: { fire: 0, blade: 0 }, fig: makeFigure() };
scene.add(me.fig.group);
const cam = { yaw: 0, pitch: CFG.cam.pitch, len: 0, first: false, fixed: null };
const input = { f: 0, s: 0, keys: {}, stick: null, world: null };
const ui = { parts: 0, grid: false, hud: Q.get('hud') !== '0', picks: {}, depth: +Q.get('depth') || M.lip.depth };
let built = null;                               // what the current variant's build() was given
let test = null, variant = null, room = null, content = null, growth = null, views = {}, view = 'start', time = 0, running = AUTO, toastLeft = 0, tasks = [], temper = 0, section = null, pulled = null;
try { ui.picks = JSON.parse(localStorage.getItem(`flesh${CFG.round}.picks`)) || {}; } catch { /* no storage: picks stay in memory */ }

// ---------------------------------------------------------------- tests and variants
function drop(group) { if (!group) return; scene.remove(group); group.traverse(o => { o.geometry?.dispose(); if (o.userData.map) { o.userData.map.dispose(); o.material.dispose(); } }); }

// Open a test: build its room, put the figure at the start.
function openTest(t) {
  drop(room?.group); drop(content); content = null; world.clear(true);
  const spec = typeof t.room === 'string' ? { kind: t.room } : t.room;
  room = ROOMS[spec.kind](world, spec); if (t.lamp) room.hang(...t.lamp); scene.add(room.group); fitLight();
  test = t; variant = null;
}
// A view may be a plain value, or a function of the built room and the depth of the lips. A variant's own views win.
function readViews(v) {
  const given = f => typeof f === 'function' ? f(room, ui.depth) : f, start = given(test.start) || room.start;
  views = { ...room.views };
  for (const [name, f] of Object.entries({ ...test.views, ...v.views })) views[name] = given(f);
  views.start = { stand: start.at, yaw: start.yaw || 0, ...views.start };
}
// Build one variant. Only the variant's content is rebuilt: the room, the figure and the camera stay.
function build(v) {
  drop(content); drop(pulled); pulled = null; world.clear(); tasks = []; temper = 0;
  content = new THREE.Group(); scene.add(content);
  const to = { group: content, world, keep: false };
  growth = createGrowth({ group: content, world, room, fx, skinned: skin.material, depth: ui.depth });
  built = { M, room, growth, props: makeProps(to), figure: (who, at) => standIn(to, who, at),
            spot: s => world.spots.push({ x: s.at[0], z: s.at[1], radius: 1.2, ...s }),
            each: fn => tasks.push(fn), say: toast, fx, group: content, world, depth: ui.depth };
  try { v.build(built); growth.finish(); } catch (e) { console.error(`Variant ${v.key} of "${test.id}" failed to build:`, e); toast(`Variant ${v.key} failed to build. See the console.`); }
  variant = v; readViews(v);
  explain(); settle(0, true); panel();
  if (cam.fixed && views[view]) setView(view);
  if (!AUTO) { Q.set('test', test.id); Q.set('variant', v.key); history.replaceState(null, '', `?${Q}`); }
}
// Every lip gets the next depth, and the layout is built again round it.
function deepen(to) {
  ui.depth = to ?? DEPTHS[(DEPTHS.indexOf(ui.depth) + 1) % DEPTHS.length];
  build(variant);
  toast(`The slit is now ${ui.depth} m deep. ${ui.depth > M.lip.fireBite + 0.3 ? 'One burst does not reach the far end: burn again from inside.' : ui.depth > M.lip.fireBite + 0.05 ? 'One burst may not reach the far end.' : 'One burst reaches all the way through.'}`);
  return ui.depth;
}
// Keys every test has, and a test's own: actions: [{ key, label, run(ctx) }]
const COMMON = [{ key: 'T', label: 'change how deep the slit is', run: () => deepen() }];
const actions = () => [...COMMON, ...(test.actions || []), ...(variant?.actions || [])];
const codeOf = key => key.length > 1 ? key : /\d/.test(key) ? `Digit${key}` : `Key${key.toUpperCase()}`;
function runAction(key) {
  const a = actions().find(x => x.key === key || codeOf(x.key) === key);
  if (!a) return null;
  try { return a.run(built) ?? true; } catch (e) { console.error(`Action "${a.label}" of "${test.id}" failed:`, e); return null; }
}
function select(testId, variantKey) {
  const t = TESTS.find(x => x.id === testId) || (testId ? null : test || TESTS[0]);
  if (!t) return false;
  const v = t.variants.find(x => x.key === variantKey) || (variantKey ? null : t === test ? variant : t.variants[0]);
  if (!v) return false;
  const fresh = t !== test;
  if (fresh) openTest(t);
  build(v);
  if (fresh) setView('start');
  return true;
}
// A named view.
//   stand: [x, z], yaw, pitch   puts the figure there and follows it over the shoulder
//   eye: [x, y, z], look: [x, y, z], fov   a fixed camera
//   from: [x, y, z], fov        a fixed camera that backs off along that direction until the whole room is in frame
//   cut: y                      draw the room cut open at this height
function setView(name) {
  const v = views[name];
  if (!v) return false;
  view = name; unsection();
  if (v.stand) { Object.assign(me, { x: v.stand[0], z: v.stand[1], y: 0, yaw: v.yaw || 0, squeeze: false, crouch: false, h: M.character.height }); cam.yaw = me.yaw; cam.pitch = v.pitch ?? CFG.cam.pitch; if (variant) settle(0, true); }
  cam.fixed = v.eye || v.from ? fixedView(v) : null;
  if (v.cut) { makeSection(v.cut, v.over); if (!v.sun) fitLight(CFG.light.above); }
  cam.len = Infinity; follow(0);
  return true;
}
function fixedView(v) {
  const f = { fov: v.fov || M.camera.fov, eye: v.eye, look: v.look, from: v.from, walls: v.walls, alone: v.alone };
  if (v.from) {
    const { x0, x1, z0, z1 } = room.bounds, top = v.cut || room.height, c = new THREE.Vector3((x0 + x1) / 2, top * 0.35, (z0 + z1) / 2), dir = new THREE.Vector3(...v.from).normalize();
    const corners = [x0, x1].flatMap(x => [0, top].flatMap(y => [z0, z1].map(z => new THREE.Vector3(x, y, z))));
    camera.fov = f.fov; camera.updateProjectionMatrix();
    for (let d = 3; d < 90; d += 0.25) {
      camera.position.copy(c).addScaledVector(dir, d); camera.lookAt(c); camera.updateMatrixWorld();
      if (corners.every(p => { const q = p.clone().project(camera); return Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95; })) break;
    }
    f.eye = camera.position.toArray(); f.look = c.toArray();
  }
  f.yaw = Math.atan2(f.eye[0] - f.look[0], f.eye[2] - f.look[2]);
  return f;
}
// The room cut open at height y, like a plan on paper: what is solid there is filled in. Growth that
// only crosses higher up, at `over`, is laid on top as a veil: that is a hood closing over a gap.
function makeSection(y, over) {
  const { x0, x1, z0, z1 } = room.bounds, t = M.wall.thickness, P = CFG.plan, w = Math.ceil((x1 - x0 + 2 * t) / P.cell), h = Math.ceil((z1 - z0 + 2 * t) / P.cell), data = new Uint8Array(w * h * 4);
  const boxes = world.boxes.filter(b => !b.off && b.y0 < y && b.y1 > y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 - t + (i + 0.5) * P.cell, z = z0 - t + (j + 0.5) * P.cell, inside = x > x0 && x < x1 && z > z0 && z < z1;
    if (boxes.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)) { data.set(P.hard, (j * w + i) * 4); continue; }
    const soft = d => clamp(0.5 - d / P.cell, 0, 1);         // a clean edge instead of a staircase
    const solid = inside ? soft(growth.live(x, y, z)) : 0, veil = inside && over && solid < 1 ? soft(growth.live(x, over, z)) * P.hood[3] / 255 : 0, a = solid + veil * (1 - solid);
    const c = [0, 1, 2].map(n => a > 0 ? (P.body[n] * solid + P.hood[n] * veil * (1 - solid)) / a : P.body[n]);
    data.set([c[0], c[1], c[2], a * 255], (j * w + i) * 4);
  }
  const map = new THREE.DataTexture(data, w, h); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const plane = new THREE.PlaneGeometry(w * P.cell, h * P.cell); plane.rotateX(-Math.PI / 2);
  const uv = plane.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  section = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, transparent: true, clippingPlanes: [] }));
  section.position.set((x0 + x1) / 2, y - 0.004, (z0 + z1) / 2); section.userData.map = map;
  scene.add(section);
  renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), y)];
}
function unsection() { if (!section) return; scene.remove(section); section.geometry.dispose(); section.material.dispose(); section.userData.map.dispose(); section = null; renderer.clippingPlanes = []; fitLight(); }

// ---------------------------------------------------------------- the body
// Everything follows from one number, the clearance: how far she is from anything solid at her sides.
// At least her radius: she walks. At least half her depth, in a gap of METRICS.gap.squeeze: she turns
// sideways and edges along. Less: blocked.
const clear = (x, z, h = me.h) => world.ground(x, z, me.y) === null ? -1 : world.clear(x, z, me.y, h);
function fits(x, z, sideways, h = me.h) {
  const c = clear(x, z, h);
  return c >= WIDE - 0.004 || (sideways && c >= SLIM - 0.004 && world.width(x, z, me.y, h) >= NEED);
}
// One small step that slides along whatever it touches, keeping `need` clear. Returns the place, or null.
function slide(mx, mz, need) {
  const most = Math.hypot(mx, mz) * 1.6 + 0.012, own = clear(me.x, me.z); need = Math.min(need, Math.max(own, SLIM - 0.004));
  let x = me.x + mx, z = me.z + mz;
  for (let n = 0; n < 5; n++) {
    const c = clear(x, z);
    if (c >= need - 0.0005) return Math.hypot(x - me.x, z - me.z) <= most ? [x, z] : null;
    const e = 0.03, gx = clear(x + e, z) - clear(x - e, z), gz = clear(x, z + e) - clear(x, z - e), l = Math.hypot(gx, gz);
    if (l < 1e-4) return null;
    x += gx / l * (need - c + 0.001); z += gz / l * (need - c + 0.001);
  }
  return null;
}
// If something has grown into the body (a closing lip, a new layout), move it out.
const caught = () => { if (toastLeft <= 0.4) toast('It has closed round you. Burn it again to get out.'); };
function settle(dt, atOnce = false) {
  const press = !atOnce && growth?.now?.pressed;
  if (press) {                                           // a lip is closing on her: out along the slit, by the end that is open, or else the nearer one
    const [back, on] = press.ahead;
    if (!me.pushed) me.way = Math.abs(on - back) > 0.15 ? Math.sign(on - back) : press.w < 0 ? -1 : 1;
    const own = clear(me.x, me.z);
    let out = false;
    for (const way of [me.way, -me.way]) {   // never into something solid: then the other way
      const d = CFG.shove * dt * way, x = me.x + press.along[0] * d, z = me.z + press.along[1] * d;
      if (clear(x, z) >= Math.min(own, SLIM) - 0.01) { me.x = x; me.z = z; out = true; break; }
    }
    if (!out) caught(); else if (!me.pushed) toast('It closes on you and pushes you out.');
    me.pushed = true;
    return;
  }
  me.pushed = false;
  if (fits(me.x, me.z, false)) return;
  if (fits(me.x, me.z, true)) { me.squeeze = true; return; }
  const spot = world.free(me.x, me.z, (x, z) => fits(x, z, false));
  if (!spot) { caught(); return; }
  const d = Math.hypot(spot[0] - me.x, spot[1] - me.z), go = atOnce ? d : Math.min(d, CFG.shove * dt);
  if (d < 1e-6) return;
  me.x += (spot[0] - me.x) / d * go; me.z += (spot[1] - me.z) / d * go;
  if (go === d) me.squeeze = false;
}

// Near an open slit she finds the way in by herself: roughly the right direction is enough.
// Returns the direction to go instead, or null.
function guide(ux, uz) {
  const H = CFG.help, s = growth.slit(me.x, me.z);
  if (!s || s.width >= 2 * WIDE + 0.4) return null;
  const go = ux * s.along[0] + uz * s.along[1], dir = Math.sign(go), ahead = Math.abs(s.w) - s.half, off = s.u - s.mid;     // off: how far she is from the middle, toward the body
  const inside = ahead < 0.04 && Math.abs(off) < s.width / 2 + 0.05;
  if (Math.abs(go) < H.heading || (!inside && (s.w * go > 0 || ahead > H.ahead || Math.abs(off) > H.aside))) return null;
  if (s.widthAt(inside ? s.w + dir * 0.05 : Math.sign(s.w) * (s.half - 0.1)) < NEED) return null;
  let on = 1, side = clamp(off * H.centre, -0.7, 0.7);
  if (!inside && Math.abs(off) > 0.08 + 0.6 * Math.max(0, ahead - WIDE)) { side = Math.sign(off); on = clamp((ahead - WIDE) * 2, -0.3, 1); }       // go round the edge of the mouth, not into it
  const x = s.along[0] * dir * on - s.across[0] * side, z = s.along[1] * dir * on - s.across[1] * side, l = Math.hypot(x, z);
  return [x / l, z / l];
}
// Walk toward (dx, dz) in the world; a length of 1 is full speed.
function walk(dx, dz, dt) {
  const len = Math.hypot(dx, dz), moving = len > 0.05 && !me.pushed;
  me.pace = lerp(me.pace, moving ? 1 : 0, Math.min(1, dt * 10));
  if (me.squeeze && clear(me.x, me.z) >= WIDE) me.squeeze = false;
  if (!moving) return;
  let ux = dx / len, uz = dz / len;
  const led = guide(ux, uz), full = Math.min(1, len) * dt, d = (me.crouch ? CFG.crouchWalk : CFG.walk) * full, slow = CFG.squeezeWalk * full;
  if (led) [ux, uz] = led;
  const gain = p => p ? ((p[0] - me.x) * ux + (p[1] - me.z) * uz) : 0;
  let p = me.squeeze ? null : slide(ux * d, uz * d, WIDE);
  if (gain(p) < d * 0.25) {                               // hardly moving: is there a narrow way here?
    const q = slide(ux * slow, uz * slow, SLIM);
    if (gain(q) > slow * 0.25) { const w = world.width(q[0], q[1], me.y, me.h); if (w >= NEED && (led || me.squeeze || w < 2 * WIDE + 0.06)) { p = q; me.squeeze = true; } }
    if (!p && me.squeeze) p = slide(ux * slow, uz * slow, WIDE);
  }
  if (p && Math.hypot(p[0] - me.x, p[1] - me.z) > 1e-5) { me.x = p[0]; me.z = p[1]; }
  if (me.squeeze) {                                       // ease toward the middle of whatever she is squeezing through
    const e = 0.04, x = me.x, z = me.z, gx = clear(x + e, z) - clear(x - e, z), gz = clear(x, z + e) - clear(x, z - e), l = Math.hypot(gx, gz), k = 0.35 * dt;
    if (l > e * 0.6 && clear(x + gx / l * k, z + gz / l * k) > clear(x, z)) { me.x += gx / l * k; me.z += gz / l * k; }
  }
  me.stride += dt * (me.squeeze ? 6 : 10);
  me.yaw += clamp(wrap(Math.atan2(-ux, -uz) + (me.squeeze ? Math.PI / 2 : 0) - me.yaw), -CFG.turn * dt, CFG.turn * dt);
}
// Crouch and stand, step up and down, ease the pose.
function stand(dt) {
  const full = M.character.height;
  if (me.crouch) me.h = M.character.crouch; else if (me.h < full && clear(me.x, me.z, full) >= (me.squeeze ? SLIM : WIDE) - 0.004) me.h = full;
  const g = world.ground(me.x, me.z, me.y);
  if (g !== null) me.y += clamp(g - me.y, -4 * dt, 4 * dt);
  me.low = lerp(me.low, me.h < full ? 1 : 0, Math.min(1, dt * 10));
  me.tuck = lerp(me.tuck, me.squeeze ? 1 : 0, Math.min(1, dt * 8));
  if (me.swing > 0) me.swing = me.swing + dt / 0.3 > 1 ? 0 : me.swing + dt / 0.3;
  me.cast = Math.max(0, me.cast - dt / 0.5);
}

// ---------------------------------------------------------------- the camera
// Over the shoulder, on an arm that shortens the moment anything solid is between the camera and the
// figure, and eases back out. The arm is a thick ray of METRICS.camera.probe through boxes and growth
// alike, so the camera keeps that distance from every surface and can never sit inside one.
function follow(dt) {
  if (cam.fixed || !room) return;
  const k = me.h / M.character.height, f = facing(cam.yaw, cam.pitch);
  const pivot = { x: me.x, y: me.y + (cam.first ? M.character.eye : M.camera.pivot) * k, z: me.z };
  let d = f, len = 0;
  if (!cam.first) {
    const back = lerp(M.camera.distanceIndoor, lerp(M.camera.min, M.camera.distanceIndoor, CFG.cam.squeeze), me.tuck), side = M.camera.shoulder * (1 - me.tuck);
    const off = { x: -f.x * back + Math.cos(cam.yaw) * side, y: -f.y * back, z: -f.z * back - Math.sin(cam.yaw) * side };
    len = Math.hypot(off.x, off.y, off.z); d = { x: off.x / len, y: off.y / len, z: off.z / len };
    const hit = world.ray(pivot, d, len, M.camera.probe, b => b.cam);
    cam.len = len = Math.min(hit ? hit.t : len, cam.len + CFG.cam.ease * dt);
  } else cam.len = 0;
  camera.position.copy(along(pivot, d, len));
  camera.rotation.set(cam.pitch, cam.yaw, 0);
}
function aimCamera() {
  const fov = cam.fixed?.fov || M.camera.fov;
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (cam.fixed) { camera.position.set(...cam.fixed.eye); camera.lookAt(...cam.fixed.look); }
  me.fig.group.visible = cam.fixed ? !cam.fixed.alone : (!cam.first && cam.len >= M.camera.min * 0.8);
  me.fig.group.position.set(me.x, me.y, me.z); me.fig.group.rotation.y = me.yaw;
  me.fig.pose({ stride: me.stride, walk: me.pace, crouch: me.low, squeeze: me.tuck, swing: me.swing, cast: me.cast });
  camera.updateMatrixWorld();
  room.cut(camera.position, cam.fixed?.walls);
  for (const o of content.children) if (o.userData.stain) o.visible = o.userData.stain === 'floor' || (o.userData.stain === 'ceiling' ? room.ceiling.visible : room.walls[o.userData.stain].visible);
}

// ---------------------------------------------------------------- fire, blade, interact
// Both act on what the figure faces. With aim, the figure first turns to where the middle of the screen points.
function strike(kind, aim = true, force = false) {
  if (me.wait[kind] > 0 && !force) return null;
  me.wait[kind] = CFG[kind].wait;
  const o = { x: me.x, y: me.y + M.character.eye * 0.8 * me.h / M.character.height, z: me.z };
  if (aim && !cam.fixed) me.yaw = cam.yaw + (me.squeeze ? Math.PI / 2 : 0);
  let d = facing(me.yaw - (me.squeeze ? Math.PI / 2 : 0));
  if (aim && !cam.fixed) {
    // aim at what the middle of the screen shows, starting level with the figure so nothing behind it counts
    const f = facing(cam.yaw, cam.pitch), from = along(camera.position, f, cam.len), hit = world.ray(from, f, 30);
    d = f;
    if (!hit || hit.t > 0.5) { const to = along(from, f, hit ? hit.t : 30), n = Math.hypot(to.x - o.x, to.y - o.y, to.z - o.z); d = { x: (to.x - o.x) / n, y: (to.y - o.y) / n, z: (to.z - o.z) / n }; }
  }
  if (kind === 'fire') {
    // a short cone of flame: it stops at the first thing it touches, and heats what is close to that point
    me.cast = 1; fx.sound('fire');
    let reach = CFG.fire.range, met = null;
    for (let s = 0.15; s <= CFG.fire.range && !met; s += 0.08) {
      const p = along(o, d, s), near = world.nearest(p.x, p.y, p.z);
      if (near.d < 0.05 + s * CFG.fire.spread) { met = near; reach = s; }
    }
    const at = along(o, d, reach);
    fx.flame(along(o, d, 0.3), at);
    const burnt = growth.burn(at, me, !!met);
    if (burnt?.lip) temper = Math.min(1, temper + CFG.temper.burn);
    return { met: met ? met.growth ? 'the growth' : met.box.name : null, burnt };
  }
  me.swing = 0.001; fx.sound('swing');
  const hit = world.ray(o, d, CFG.blade.reach, CFG.blade.pad);
  if (!hit?.growth) return { met: hit?.box?.name || null, cut: null };
  temper = Math.min(1, temper + CFG.temper.cut);
  return { met: 'the growth', cut: growth.cut(new THREE.Vector3().copy(along(o, d, hit.t + CFG.blade.pad)), d) };
}
const nearSpot = () => world.spots.filter(s => Math.hypot(s.x - me.x, s.z - me.z) <= s.radius).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0] || null;
function interact() {
  const s = nearSpot();
  if (!s) return null;
  if (s.say) toast(s.say);
  s.use?.(s);
  return s.prompt || s.say || 'used';
}

// ---------------------------------------------------------------- explain views and the panel
function explain() {
  drop(pulled); pulled = null;
  growth.tint(ui.parts > 0, tintOn);
  if (ui.parts === 2) { pulled = growth.apart(tintOn); scene.add(pulled); }
  for (const m of [...growth.meshes, ...growth.cuts]) m.layers.set(ui.parts === 2 ? 1 : 0);
  room.guides.visible = ui.grid;
  const n = growth.counts(), lines = [], total = Object.values(n).reduce((a, b) => a + b, 0);
  if (ui.parts) {
    lines.push(`<b>The parts</b> ${total} pieces of ${Object.values(n).filter(Boolean).length} kinds in this layout`);
    for (const [id, p] of Object.entries(PARTS)) if (n[id]) lines.push(`<span class="swatch" style="background:#${p.colour.toString(16).padStart(6, '0')}"></span>${n[id]} × ${p.name} <i>${p.working ? 'working' : 'static'}: ${p.says}</i>`);
    lines.push(`<i>${ui.parts === 1 ? 'X again: draw them apart.' : 'Drawn apart. X again: back to one body.'}</i>`);
  }
  if (ui.grid) lines.push('<b>Grid</b> one square is 1 m. The rod by each door has a band every 0.5 m.');
  $('explain').innerHTML = lines.join('<br>'); $('explain').hidden = !lines.length;
}
function panel() {
  const i = TESTS.indexOf(test), card = COSTS[test.id]?.[variant.key] || {}, pick = ui.picks[test.id];
  $('count').textContent = `Test ${i + 1} of ${TESTS.length}${TESTS.length > 1 ? ' · Tab: next test' : ''}`;
  $('title').textContent = test.title; $('question').textContent = test.question;
  $('variants').innerHTML = test.variants.map((v, n) => `<button data-do="variant ${n}" class="${v === variant ? 'on' : ''}">${n + 1} · ${v.key} · ${v.name}${pick === v.key ? ' ★' : ''}</button>`).join('');
  $('differs').textContent = variant.differs;
  $('depth').innerHTML = `Depth of the slit: <b>${ui.depth} m</b>${ui.depth > M.lip.fireBite + 0.3 ? ' · needs a second burst from inside' : ui.depth > M.lip.fireBite + 0.05 ? ' · may need a second burst from inside' : ' · one burst reaches through'}`;
  const own = actions();
  for (const a of own) if (KEYS[codeOf(a.key)]) console.warn(`Action "${a.label}" asks for key ${a.key}, which the harness already uses. It still runs from its button and from __flesh.act("${a.key}").`);
  $('actions').innerHTML = own.map(a => `<button data-do="act ${a.key}">${a.key.toUpperCase()} · ${a.label}</button>`).join('') + `<button data-do="skin">L · ${skin === skins.plain ? 'put the 06A skin on it' : 'back to plain'}</button><button data-do="parts">X · see the parts</button><button data-do="cost">K · ${ui.cost ? 'hide the cost' : 'what it would cost'}</button>`;
  $('card').innerHTML = ['build', 'size', 'risk', 'verdict'].map(f => `<dt>${f}</dt><dd>${card[f] || 'not reviewed yet'}</dd>`).join('');
  $('cost').hidden = !ui.cost;                               // kept out of sight until asked for, so that it does not sway the choice
  $('hud').hidden = !ui.hud;
}
function toast(text) { $('toast').textContent = text; $('toast').style.opacity = 1; toastLeft = 3.2; }
fx.say = toast;
function picksText() {
  return ['The Flesh, 06B Space: picks', ...TESTS.map(t => { const v = t.variants.find(x => x.key === ui.picks[t.id]); return `${t.title} ${v ? `${v.key} · ${v.name}` : 'no pick yet'}`; }), `Depth of the slit when this was copied: ${ui.depth} m`].join('\n');
}

// ---------------------------------------------------------------- commands: keys, clicks and touch all end up here
function command(name, arg) {
  if (!AUTO) fx.wake();
  if (name === 'fire' || name === 'blade') strike(name);
  else if (name === 'act') runAction(arg);
  else if (name === 'interact') { if (!interact()) toast('Nothing to use here.'); }
  else if (name === 'crouch') me.crouch = !me.crouch;
  else if (name === 'person') { cam.first = !cam.first; cam.fixed = null; unsection(); cam.len = Infinity; toast(cam.first ? 'First person, for comparison.' : 'Third person.'); }
  else if (name === 'wide') { const order = [null, 'wide', 'plan'], now = cam.fixed ? order.indexOf(view) : 0, next = order[(now + 1) % 3]; if (next) { const keep = { ...me }; setView(next); Object.assign(me, keep); toast(next === 'plan' ? 'The plan, cut open at chest height. O again: back.' : 'The whole room. O again: the plan.'); } else { cam.fixed = null; unsection(); cam.len = Infinity; view = null; } }
  else if (name === 'variant') { const v = test.variants[arg]; if (v && v !== variant) build(v); }
  else if (name === 'cycle') build(test.variants[(test.variants.indexOf(variant) + 1) % test.variants.length]);
  else if (name === 'next') { const t = TESTS[(TESTS.indexOf(test) + 1) % TESTS.length]; if (t !== test) select(t.id); else toast('This is the only test so far.'); }
  else if (name === 'parts') { ui.parts = (ui.parts + 1) % 3; explain(); }
  else if (name === 'cost') { ui.cost = !ui.cost; panel(); }
  else if (name === 'skin') { dress(skin === skins.plain); panel(); toast(skin === skins.plain ? 'Plain, to judge the space.' : 'The skin from 06A on the same body.'); }
  else if (name === 'grid') { ui.grid = !ui.grid; explain(); }
  else if (name === 'hud') { ui.hud = !ui.hud; $('hud').hidden = !ui.hud; }
  else if (name === 'small') $('panel').classList.toggle('small');
  else if (name === 'pick') { ui.picks[test.id] = variant.key; try { localStorage.setItem(`flesh${CFG.round}.picks`, JSON.stringify(ui.picks)); } catch { /* kept in memory */ } panel(); toast(`Picked ${variant.key} · ${variant.name} for this test. P shows all picks.`); }
  else if (name === 'picks') { const box = $('picks'); box.hidden = !box.hidden; if (!box.hidden) { document.exitPointerLock?.(); box.querySelector('textarea').value = picksText(); box.querySelector('textarea').select(); } }
  else if (name === 'reset') { build(variant); setView('start'); toast('Reset.'); }
}
const press = text => { const [name, arg] = text.split(' '); command(name, arg === undefined || Number.isNaN(+arg) ? arg : +arg); };
const KEYS = { KeyF: 'fire', Space: 'blade', KeyE: 'interact', KeyC: 'crouch', KeyV: 'person', KeyO: 'wide', Tab: 'next', KeyX: 'parts', KeyL: 'skin', KeyK: 'cost', KeyG: 'grid', KeyH: 'hud',
               Enter: 'pick', KeyP: 'picks', KeyR: 'reset', Digit1: 'variant 0', Digit2: 'variant 1', Digit3: 'variant 2' };
function controls() {
  const lock = () => { if (!TOUCH) try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* the page still works unlocked */ } };
  $('start').addEventListener('click', () => { $('start').hidden = true; running = true; fx.wake(); lock(); });
  canvas.addEventListener('click', () => { if (running && !TOUCH && document.pointerLockElement !== canvas) lock(); });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (document.pointerLockElement !== canvas) return;
    cam.yaw -= e.movementX * CFG.cam.mouse; cam.pitch = clamp(cam.pitch - e.movementY * CFG.cam.mouse, CFG.cam.low, CFG.cam.high); });
  addEventListener('mousedown', e => { if (running && document.pointerLockElement === canvas) command(e.button === 2 ? 'fire' : 'blade'); });
  addEventListener('blur', () => { input.keys = {}; });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'TEXTAREA' && e.code !== 'KeyP' && e.code !== 'Escape') return;
    if (e.code === 'Tab' || e.code === 'Space' || e.code === 'Enter') e.preventDefault();
    if (e.code === 'Escape') $('picks').hidden = true;
    if (input.keys[e.code] || e.ctrlKey || e.metaKey) return;
    input.keys[e.code] = true;
    if (!running) return;
    const own = actions().find(a => codeOf(a.key) === e.code);
    if (KEYS[e.code]) press(KEYS[e.code]); else if (own) command('act', own.key);
  });
  addEventListener('keyup', e => { input.keys[e.code] = false; });
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; b.blur(); press(b.dataset.do); });
  if (!TOUCH) return;
  // phone: the left half of the screen is a move stick, the right half looks around
  document.body.classList.add('touch'); $('panel').classList.add('small');
  let look = null;
  const nub = $('stick');
  canvas.addEventListener('touchstart', e => { e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth / 2 && !input.stick) { input.stick = { id: t.identifier, x: t.clientX, y: t.clientY }; nub.style.cssText = `display:block;left:${t.clientX}px;top:${t.clientY}px`; }
      else if (!look) look = { id: t.identifier, x: t.clientX, y: t.clientY };
    } }, { passive: false });
  canvas.addEventListener('touchmove', e => { e.preventDefault();
    for (const t of e.changedTouches) {
      const s = input.stick;
      if (s && t.identifier === s.id) { input.s = clamp((t.clientX - s.x) / 55, -1, 1); input.f = clamp((s.y - t.clientY) / 55, -1, 1); nub.firstElementChild.style.transform = `translate(${input.s * 28}px,${-input.f * 28}px)`; }
      if (look && t.identifier === look.id) { cam.yaw -= (t.clientX - look.x) * CFG.cam.touch; cam.pitch = clamp(cam.pitch - (t.clientY - look.y) * CFG.cam.touch, CFG.cam.low, CFG.cam.high); look.x = t.clientX; look.y = t.clientY; }
    } }, { passive: false });
  const end = e => { for (const t of e.changedTouches) {
    if (input.stick && t.identifier === input.stick.id) { input.stick = null; input.f = input.s = 0; nub.style.display = 'none'; nub.firstElementChild.style.transform = ''; }
    if (look && t.identifier === look.id) look = null; } };
  canvas.addEventListener('touchend', end); canvas.addEventListener('touchcancel', end);
}

// ---------------------------------------------------------------- time
// tick() moves the world one fixed step. draw() shows it. The automation hooks call them directly.
function tick(dt) {
  time += dt;
  for (const k in me.wait) me.wait[k] = Math.max(0, me.wait[k] - dt);
  growth.step(dt, time, me); temper = Math.max(0, temper - CFG.temper.calm * dt);
  settle(dt);
  if (input.world) walk(input.world[0], input.world[1], dt);
  else {
    const K = input.keys, f = input.stick ? input.f : (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0), s = input.stick ? input.s : (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0);
    const yaw = cam.fixed ? cam.fixed.yaw : cam.yaw, sin = Math.sin(yaw), cos = Math.cos(yaw);
    walk(-sin * f + cos * s, -cos * f - sin * s, dt);
  }
  stand(dt);
  fx.step(dt);
  for (const task of tasks) task(dt, time);
  follow(dt);
  if (toastLeft > 0 && (toastLeft -= dt) <= 0) $('toast').style.opacity = 0;
}
function draw() {
  aimCamera();
  growth.present(!!cam.fixed);
  skin.setAgitation(temper); skin.update(time);
  renderer.render(scene, camera);
  const spot = nearSpot();
  $('prompt').textContent = spot?.prompt ? `E: ${spot.prompt}` : '';
  $('dot').hidden = !!cam.fixed;
}
let last = performance.now(), owed = 0;
function frame(now) {
  const real = Math.min(0.1, (now - last) / 1000); last = now;
  if (running) { owed += real; for (let n = 0; owed >= CFG.step && n < 6; n++) { tick(CFG.step); owed -= CFG.step; } if (owed > CFG.step) owed = 0; }
  draw();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- automation: window.__flesh
function report() {
  const c = camera.position, near = world.nearest(c.x, c.y, c.z, b => (b.cam || b.body) && !(cam.fixed && (b.kind === 'wall' || b.kind === 'ceiling')));
  return {
    test: test.id, variant: variant.key, view: view || 'free', depth: ui.depth, time: round(time),
    character: { x: round(me.x), y: round(me.y), z: round(me.z), yaw: round(me.yaw), squeezing: me.squeeze, crouching: me.crouch, clearance: round(clear(me.x, me.z)), fits: fits(me.x, me.z, me.squeeze) },
    camera: { x: round(c.x), y: round(c.y), z: round(c.z), mode: cam.fixed ? 'fixed' : cam.first ? 'first person' : 'follow', arm: cam.fixed ? null : round(cam.len),
              inside: near.d <= 0 ? near.growth ? 'the growth' : near.box.name || near.box.kind : null, clearance: round(near.d), nearest: near.growth ? 'the growth' : near.box?.name || null, figureShown: me.fig.group.visible },
    gaps: growth.gaps(), parts: growth.counts(), agitation: round(temper),
    body: { triangles: growth.triangles, builtIn: growth.ms, samples: growth.samples },
    explain: { parts: ui.parts, grid: ui.grid }, picks: { ...ui.picks },
    drawn: { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles },
  };
}
function hooks() {
  const whenReady = fn => (...args) => { if (!growth) throw new Error('The page is still loading: await __flesh.ready first.'); return fn(...args); };
  const steps = (seconds, each) => { for (let n = Math.max(0, Math.round(seconds / CFG.step)); n > 0; n--) { tick(CFG.step); each?.(); } };
  const all = {
    tests: () => TESTS.map(t => ({ id: t.id, title: t.title, question: t.question, variants: t.variants.map(v => v.key), views: Object.keys(t === test ? views : { start: 1, wide: 1, plan: 1, ...t.views }) })),
    set: (testId, variantKey) => select(testId, variantKey),
    view: name => setView(name),
    // advance in fixed steps, then draw one frame
    step: (seconds = 0) => { steps(seconds); draw(); return round(time); },
    teleport: (x, z, yaw = 0) => { Object.assign(me, { x, z, yaw, y: 0, squeeze: false }); unsection(); cam.yaw = yaw; cam.fixed = null; cam.len = Infinity; view = null; settle(0, true); follow(0); return report().character; },
    // walk toward (dx, dz) in the world for some seconds; says where the figure ended up and whether it squeezed
    move: (dx, dz, seconds = 1) => {
      const from = [me.x, me.z]; let squeezed = false, camera = null;
      input.world = [dx, dz]; steps(seconds, () => { squeezed = squeezed || me.squeeze; if (!camera && !cam.fixed) camera = report().camera.inside; }); input.world = null;
      return { ...report().character, squeezed: squeezed || me.squeeze, went: round(Math.hypot(me.x - from[0], me.z - from[1])), cameraInside: camera };
    },
    // turn the camera without moving the figure
    look: (yaw, pitch = cam.pitch) => { cam.yaw = yaw; cam.pitch = clamp(pitch, CFG.cam.low, CFG.cam.high); cam.fixed = null; unsection(); cam.len = Infinity; follow(0); return report().camera; },
    face: yaw => { me.yaw = yaw + (me.squeeze ? Math.PI / 2 : 0); return round(me.yaw); },
    fire: () => strike('fire', false, true),
    cut: () => strike('blade', false, true),
    aim: kind => strike(kind, true, true),      // as a player does it: at what the middle of the screen shows
    crouch: (on = !me.crouch) => { me.crouch = on; return on; },
    depth: metres => deepen(metres),
    act: key => runAction(key),                // one of the test's own actions
    interact: () => interact(),
    key: name => press(name),                  // any harness command by name: 'parts', 'grid', 'pick', 'variant 1' ...
    trace: () => { const g = growth.slit(me.x, me.z), dir = guide(0, -1); return { slit: g && { u: round(g.u), w: round(g.w), mid: round(g.mid), width: round(g.width), mouth: round(g.widthAt(Math.sign(g.w) * (g.half - 0.1))) }, led: dir, own: round(clear(me.x, me.z)) }; },
    probe: (x, z) => round(clear(x, z)),       // the clearance of a standing body at (x, z)
    field: (x, y, z) => round(growth.live(x, y, z)),
    state: report,
    measure: () => room.measure(),
  };
  return Object.fromEntries(Object.entries(all).map(([name, fn]) => [name, whenReady(fn)]));
}

// ---------------------------------------------------------------- start
// ?test= ?variant= ?view= ?depth= ?hud=0 ?auto=1
async function boot() {
  fit(); controls();
  if (!select(Q.get('test') || '', Q.get('variant') || '')) select('', '');
  if (Q.get('view')) setView(Q.get('view'));
  $('start').hidden = AUTO;
  if (AUTO) draw(); else requestAnimationFrame(frame);
}
window.__flesh = { ready: boot(), ...hooks() };
