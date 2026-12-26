// The Flesh, 09F: too late. Six short staged scenes for the moment he is shut in, each a plain function of time, and the run after it.
import { createStage, THREE, AUTO, PHONE, Q, clamp, lerp, smooth } from '../09-shared/stage.js';
import { createWorld, P } from './world.js';
import { SCENES } from './scenes.js';
import { MORE } from './scenes2.js';
import { RUNS, RUN, playRun, outCam, INTO } from './run.js';
import { strikes, vaultAt } from './acts.js';
import { createStrip } from './strip.js';
import { noises as sound } from './noises.js';

const CFG = {
  exposure: 1.16, env: 0.30,
  sway: 0.0045,                        // how much the camera breathes, in metres
  idle: 2.5,                           // seconds from blow to blow while nothing plays
  moment: [1.7, 2.6],                  // "Only the moment": from this long before he is shut in to this long after
  wait: 5,                             // seconds until the page itself goes on when nobody holds the button
  narrow: 0.88,                        // on a phone the talking shots go a little closer
  free: { free: 0.42, taken: 0 },      // how far the player may turn the camera in a shot
};
const ALL = [...SCENES, ...MORE];
for (const s of ALL) { s.end = s.run + RUN; s.all = [...s.shots, ...RUNS[s.id].shots.map(q => ({ ...q, at: q.at + s.run }))]; s.all.forEach((q, i) => { q.len = (s.all[i + 1]?.at ?? s.end) - q.at; }); const sounds = []; for (let q = 0.25; q < s.hush - 1.0; q += 1.55) sounds.push([q, null, n => n.breath()]); for (let q = 0.55, i = 0; q < 4.75; q += 0.315, i++) sounds.push([s.run + q, null, n => n.step(q > 3.4 ? 1.1 : 0.9 + 0.2 * (i % 2))]); sounds.push([s.run + 4.6, null, n => n.wind()]);
  s.noise = [...s.cues, ...RUNS[s.id].cues().map(([q, ...x]) => [q + s.run, ...x]), ...sounds]; }
const st = createStage({ title: '09F · Too late', exposure: CFG.exposure, background: 0x080605, env: CFG.env }), { ui, look } = st, w = createWorld(st);
const S = { s: ALL[0], t: 0, playing: false, until: 99, view: 'scene', wait: 0, idle: 0, held: false, slack: 0, stood: 0, auto: false, tug: 99, tugged: false, sprout: false };
w.onDrip = () => { if (S.playing) sound.drip(0.9); };
w.bite = (k = 1) => { w.chips([-0.24, 1.12, -1.66], [0.03, 0.03, 0.03], 14 * k, { v: [0.7, 1.0, 0.7], any: 0.6, colours: [0x7a3428, 0x5c2018, 0x8a4030], life: 0.9 }); };

// ---------------------------------------------------------------- the camera. A shot says from where, to where; the finger may turn it a little while she has control
const shotAt = (s, t) => { let i = s.all.length - 1; while (i && t + 1e-4 < s.all[i].at) i--; return i; }, mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function shotCam(s, i, t) {
  const q = s.all[i], c = typeof q.cam === 'function' ? q.cam(t - s.run) : q.cam;
  if (c.turn) { const a = shotCam(s, i - 1, q.at), b = shotCam(s, i + 1, s.all[i + 1].at + 9), k = smooth(0, 0.48, t - q.at), yaw = v => Math.atan2(v.at[0] - v.from[0], v.at[2] - v.from[2]), pit = v => Math.atan2(v.at[1] - v.from[1], Math.hypot(v.at[0] - v.from[0], v.at[2] - v.from[2])); let ya = yaw(a), yb = yaw(b); if (ya > 1) ya -= 2 * Math.PI; if (yb > 1) yb -= 2 * Math.PI; const y = lerp(ya, yb, k), p = lerp(pit(a), pit(b), k), f = mix3(a.from, b.from, k); f[0] -= 0.12 * Math.sin(Math.PI * k); return { from: f, at: [f[0] + Math.sin(y) * Math.cos(p) * 2, f[1] + Math.sin(p) * 2, f[2] + Math.cos(y) * Math.cos(p) * 2], fov: lerp(a.fov, b.fov, k) }; }
  if (q.blend && i && t < q.at + q.blend) { const a = shotCam(s, i - 1, q.at), k = smooth(0, q.blend, t - q.at); return { from: mix3(a.from, c.from, k), at: mix3(a.at, c.at, k), fov: lerp(a.fov, c.fov, k), pivot: c.pivot }; }
  return c;
}
const turned = { turn: 0, lift: 0, zoom: 1, last: null }, F = new THREE.Vector3(), A = new THREE.Vector3(), D = new THREE.Vector3(), I = new THREE.Vector3();
const blocked = (x, y, z) => Math.abs(x) > P.w - 0.15 || y > vaultAt(clamp(x, -P.w, P.w)) - 0.13 || y < 0.14 || z > P.end - 0.2 || z < (S.s.id === 'back' && w.wall === false ? 1.0 : 0.55) || (z > P.rib.z0 - 0.13 && z < P.rib.z1 + 0.13 && (x < P.rib.x0 + 0.12 || x > P.rib.x1 - 0.12));
function aim(c, free, walls, dt) {
  // the frame sets the distance anew when the picture changes its size, and the starting distance with it: that is not the finger
  if (turned.last && look.far0 !== turned.last.far) turned.last.far = look.far;
  if (turned.last) { turned.turn += look.turn - turned.last.turn; turned.lift += look.lift - turned.last.lift; turned.zoom = clamp(turned.zoom * look.far / turned.last.far, 0.45, 1.6); }
  if (free < 0.05) { const k = Math.exp(-dt * 7); turned.turn *= k; turned.lift *= k; turned.zoom = lerp(1, turned.zoom, k); } turned.turn = clamp(turned.turn, -free, free); turned.lift = clamp(turned.lift, -Math.min(0.7, free * 0.7), Math.min(0.8, free * 0.8));
  F.set(...c.from); A.set(...c.at); D.subVectors(A, F); const long = D.length(); D.normalize(); const p = c.pivot || long; I.copy(F).addScaledVector(D, p); const bt = Math.atan2(-D.x, -D.z), bl = Math.asin(-D.y); let turn = bt + turned.turn, lift = clamp(bl + turned.lift, -1.2, 1.45), far = p * turned.zoom;
  if (walls) { const co = Math.cos(lift), dx = Math.sin(turn) * co, dy = Math.sin(lift), dz = Math.cos(turn) * co; let ok = 0.30; for (let q = 0.30; q <= far; q += 0.04) { if (blocked(I.x + dx * q, I.y + dy * q, I.z + dz * q)) break; ok = q; } far = Math.min(far, ok + 0.04); }
  const k = w.kick, t = w.clock, still = 1 - w.still, sx = CFG.sway * still * Math.sin(t * 0.83) + k * Math.sin(t * 71), sy = CFG.sway * still * Math.sin(t * 1.13 + 1) + k * Math.cos(t * 83); look.at.set(I.x + sx, I.y + sy, I.z); look.turn0 = bt; look.lift0 = bl; look.free = free; look.turn = turn; look.lift = lift; look.far = look.far0 = far;
  const fov = c.fov * (S.view === 'scene' && walls && st.aspect() < 1.15 ? CFG.narrow : 1), wide = c.wide ? 2 * Math.atan(c.wide / 2 / long / st.aspect()) * 180 / Math.PI : 0; look.fov = Math.max(fov, wide); turned.last = { turn: look.turn, lift: look.lift, far: look.far };
}

// labels are only made anew when they say something else
let said = '{}'; const label = m => { const k = JSON.stringify(m); if (k !== said) { said = k; st.label(m); } };

// ---------------------------------------------------------------- one picture
const seconds = () => S.view === 'left' ? S.s.rest + S.wait : S.view === 'yard' ? S.s.end : S.t;
function picture(dt = 0) {
  const s = S.s, t = seconds(), run = S.view !== 'left' && t >= s.run, i = shotAt(s, S.view === 'left' ? Math.min(t, s.run - 0.01) : t); w.view = S.view; w.slack = S.slack; w.tug = S.view === 'left' ? S.tug : 99; w.sprout = S.sprout; w.reset(s.gate); s.play(t, w);
  if (S.view === 'left') w.kick = Math.min(w.kick, 0.004); if (run) playRun(s.id, t - s.run, w);
  if (S.view === 'scene' && !S.playing && S.t < 0.02) { const u = S.idle % CFG.idle; w.pose('boy', strikes(u, [0.9])); }
  const v = st.views()[S.view]; let show = {}, note = '';
  if (S.view === 'scene') { const q = s.all[i]; aim(shotCam(s, i, t), CFG.free[q.who] * (run ? 0.6 : 1), !run && q.who === 'free', dt); show = run && t - s.run > 3.3 ? {} : { yard: s.id === 'back' || run || t > 4.6 && s.id === 'back' }; note = s.lines.find(l => t >= l[0] && t < l[1])?.[2] || ''; label({}); }
  else if (S.view === 'left') { aim(v, 1.25, true, dt); w.her.group.visible = false; w.L.hang = Math.max(w.L.hang, 0.8); w.L.near = Math.max(w.L.near, 0.8); label({}); }
  else if (S.view === 'yard') { aim(v, 0.35, false, dt); if (s.id === 'door') w.her.group.visible = false; label({}); }
  else { const h = run ? { from: [8.2, 8.4, 9.6], at: [0, 0.6, 5.0], fov: 40, show: { ...s.how.show, 'pass right': false, 'cell right': false, 'pass left': true, rib: true, end: true, yard: false } } : s.how; show = h.show; aim({ ...h, wide: run ? 10 : 6.4 }, 3, false, dt); w.L.air = 1.9; w.L.work = 1.5; w.haze = 0.7; if (run) RUNS[s.id].marks?.(t - s.run, w); const m = run ? { words: RUNS[s.id].words } : s.how.marks(t, w); label(m); const c = shotCam(s, i, t); if (!run || t - s.run < 3.3) w.showEye(c.from, c.at, c.fov); }
  if (S.view !== 'yard' && !(run && t - s.run > 3.2)) w.L.yard = S.view === 'how' ? 0 : w.L.yard;
  w.finish(dt, { show }); if (st.note !== null) st.note(note); if (!PHONE || S.playing || S.view !== 'scene' || beat % 3 === 0) st.fresh(); if (S.view === 'left') strip.show(s.rest, { see: S.sprout ? 'Weeks later the grain has sprouted, toward the daylight.' : s.left }, S.sprout ? 901 : 900, 'What stays'); else if (S.view === 'yard') strip.show(t, { see: s.all[s.all.length - 1].see }, 902, 'After the run'); else strip.show(t, s.all[i], i); return i;
}
// particles are the only thing with a memory: run the last seconds again, without a sound
function rewind(t) { const s = S.s; w.clearFx(); const from = Math.max(0, t - 2.6), d = 1 / 30; for (let q = from; q < t - 1e-4; q += d) { fire(q, q + d, true); w.stepFx(d); } }
function fire(a, b, quiet = false) { const s = S.s; for (const [q, f, n] of s.noise) if (q > a && q <= b) { f?.(w); if (!quiet) n?.(sound); } if (S.view !== 'left' && b > s.run) RUNS[s.id].pour?.(b - s.run, b - a, w); else s.pour?.(b, b - a, w); }

// grow every piece of this scene and prepare its materials ahead of time, one step to a picture, so that nothing halts in the middle of the blow
let jobs = [], beat = 0; const warm = all => { while (jobs.length) { const s = S.s, q = jobs.shift(); w.view = 'scene'; w.slack = 0; w.tug = 99; w.reset(s.gate); s.play(q, w); if (q >= s.run) playRun(s.id, q - s.run, w); w.finish(0, {}); st.renderer.compile(st.scene, st.camera); if (!all) return; } };

// ---------------------------------------------------------------- the clock
function tick(dt) {
  const s = S.s; if (!AUTO && beat++ > 3 && beat % 3 === 0) warm(); w.clock += dt; S.idle += dt; if (S.tug < 9) S.tug += dt;
  if (S.view === 'left') { const a = seconds(); S.wait += dt; const b = seconds(); if (b < s.run - 0.2) fire(a, b); else s.pour?.(b, dt, w); w.stepFx(dt); }
  else if (S.playing) {
    let d = dt; const h = s.hold, inHold = h && S.t >= h[0] - 1e-6 && S.t < h[1]; strip.hold.hidden = !inHold;
    if (inHold) { const go = S.held || S.auto; S.slack = lerp(S.slack, go ? 0 : 1, 1 - Math.exp(-dt * 7)); if (!go) { d = 0; if ((S.stood += dt) > CFG.wait) S.auto = true; } } else S.slack = lerp(S.slack, 0, 1 - Math.exp(-dt * 7));
    const a = S.t, b = Math.min(S.t + d, S.until, s.end); if (b > a) fire(a, b); S.t = b; w.stepFx(dt); if (S.t >= Math.min(S.until, s.end) - 1e-6) stop();
  } else { strip.hold.hidden = true; if (S.view === 'scene' && S.t < 0.02) { const a = (S.idle - dt) % CFG.idle, b = S.idle % CFG.idle; if (a < 0.9 && b >= 0.9) w.bite(); w.stepFx(dt); } }
  picture(dt);
}
function play(from = 0, until = 99) { sound.wake(); warm(true); if (S.view !== 'how') { if (S.view !== 'scene') { S.view = 'scene'; st.view('scene'); } } S.t = from; S.until = until; S.playing = true; S.held = S.auto = false; S.stood = 0; S.slack = 0; rewind(from); sound.air(1); acts.play.textContent = 'Stop'; document.getElementById('hint').classList.add('gone'); }
function stop() { S.playing = false; strip.hold.hidden = true; sound.quiet(0.25); acts.play.textContent = 'Play the scene'; }
function seek(t) { if (S.playing) stop(); if (S.view === 'left' || S.view === 'yard') { S.view = 'scene'; st.view('scene'); } S.t = clamp(t, 0, S.s.end); S.slack = 0; rewind(S.t); picture(0); }

// ---------------------------------------------------------------- views and panel
const viewsOf = s => ({
  scene: { label: 'The scene', from: [0.10, 1.66, 3.18], at: [0.04, 1.40, 0], fov: 50 },
  left: { label: 'What is left', ...(s.leftCam || { from: [0.12, 1.62, 3.05], at: [0.02, 1.32, 0.1], fov: 52, pivot: 1.75 }), hint: 'What stays when it is over. Drag to look round' },
  yard: { label: 'From the yard', ...(s.id === 'door' ? INTO : outCam), hint: 'What the passage looks like after she has run' },
  how: { label: 'How it is done', from: s.how.from, at: s.how.at, fov: s.how.fov, off: true, free: 3 },
});
st.onView((n, v) => { if (!ready) return; const was = S.view; S.view = n; turned.turn = turned.lift = 0; turned.zoom = 1; turned.last = null; if (n === 'left') { if (S.playing) stop(); S.wait = 0; S.tug = 99; S.tugged = false; w.clearFx(); sound.on && sound.air(0.4); } if (n === 'yard') { if (S.playing) stop(); w.clearFx(); } if ((was === 'left' || was === 'yard') && n !== was && !S.playing) { sound.quiet(); rewind(S.t); } extras(); picture(0); });
let ready = false, acts = null, pickScene = null;
const strip = createStrip(st, { onSeek: t => { sound.wake(); seek(t); }, onHold: v => { S.held = v; } });
pickScene = ui.pick({ name: 'scene', label: 'How it shuts him in', columns: 2, small: true, options: ALL.map(s => ({ id: s.id, label: s.name })), onPick: id => choose(id) });
acts = ui.buttons([{ name: 'play', label: 'Play the scene', strong: true, onClick: () => S.playing ? stop() : play(S.t > 0.02 && S.t < S.s.end - 0.05 ? S.t : 0) }, { name: 'moment', label: 'Only the moment', onClick: () => play(Math.max(0, S.s.shut - CFG.moment[0]), Math.min(S.s.shut + CFG.moment[1], S.s.run)) }, { name: 'touch', label: 'Touch the strap', onClick: () => { sound.wake(); if (S.view !== 'left') st.view('left'); touch(); } }, { name: 'later', label: 'Weeks later', onClick: () => { sound.wake(); const v = !S.sprout; if (S.view !== 'left') st.view('left'); S.sprout = v; S.wait = 9; extras(); picture(0); } }]);
const idea = ui.text(''), moves = ui.text('What really moves'), left = ui.text('What is left'), away = ui.text('The run'), pieces = ui.text('What has to be made'), good = ui.text('What speaks for it'), bad = ui.text('What speaks against it'), cost = ui.text('What it costs');
ui.text('For all six')('If she has walked away before it happens, “Behind her back” can stand in for any of them: when she returns, it is shut. His way in, upstairs, has to close at the same moment, or he climbs out again: one small piece of growth over the hole. And the run is drawn as if the player had control. Then standing still has to cost her something, which is a second ending to build.');
const list = document.createElement('details'), rows = document.createElement('ol'); { const h = document.createElement('summary'); h.textContent = 'All shots, second by second'; list.append(h, rows); document.getElementById('panel').append(list); }
function extras() { acts.touch.hidden = S.s.id !== 'back'; acts.later.hidden = S.s.id !== 'lets-go'; acts.later.setAttribute('aria-pressed', String(S.sprout && S.view === 'left')); }
function touch() { if (S.tugged) return; S.tugged = true; S.tug = 0; if (sound.on) { sound.squelch(0.15); setTimeout(() => { sound.creak(0.6); sound.knock(0.35); }, 1450); } }
function choose(id) {
  const s = ALL.find(x => x.id === id) || ALL[0]; if (S.playing) stop(); S.s = s; S.t = 0; S.wait = 0; S.tug = 99; S.tugged = S.sprout = false; w.clearFx(); beat = 0; jobs = AUTO ? [] : [s.shut + 0.2, s.rest, s.run + 1.6, s.run + 2.4, s.run + 3.1, s.run + 4.4, s.end]; strip.fill(s.all, s.end, [[s.shut, 'shut in'], [s.run, 'she runs']]); idea(s.idea); moves(s.moves); left(s.left); away(RUNS[s.id].title); pieces(s.make); good(s.good); bad(s.bad); cost(s.cost);
  rows.replaceChildren(...s.all.map(q => { const li = document.createElement('li'), b = document.createElement('b'); li.className = q.who; b.textContent = `${q.at.toFixed(1)} s, ${q.len.toFixed(1)} s long. ${q.who === 'free' ? 'She has control' : 'Control taken'}. `; li.append(b, `${q.see} `, Object.assign(document.createElement('i'), { textContent: `Heard: ${q.hear} Moves: ${q.moves}` })); li.onclick = () => { sound.wake(); seek(q.at + 0.02); }; return li; }));
  ready = true; extras(); st.setViews(viewsOf(s), 'scene');
}
// the strap can be touched in the picture as well
st.hands.down = e => { if (S.view === 'left' && S.s.id === 'back' && st.hit(e, [w.parts.strap().taut, w.parts.strap().ring])) { sound.wake(); touch(); return true; } return false; };
st.onTick(tick); choose(ALL.some(s => s.id === Q.get('scene')) ? Q.get('scene') : ALL[0].id); pickScene.set(S.s.id, true); if (Q.get('t')) seek(+Q.get('t')); if (Q.get('view')) st.view(Q.get('view'));
st.renderer.setSize(st.canvas.clientWidth, st.canvas.clientHeight, false); st.start();
Object.assign(window.__page, { ALL, S2: S, w, at(id, t, view = 'scene') { if (S.s.id !== id) { pickScene.set(id); } if (S.view !== view) st.view(view); if (view === 'left') { S.wait = t || 0; } else if (view !== 'yard') { S.t = t; rewind(t); } picture(0); __page.step(0.001); return st.look.name; }, hold(v) { S.held = v; } });
