// The Flesh, 09E: while he strikes. Twenty blows, five to ten minutes of talk, and nothing in the room may change its shape.
// Ten other ways to let the player feel that time is running out. Every one has been seen before, upstairs, just before it grew.
import { createStage, THREE, AUTO, Q, clamp, lerp, smooth } from '../09-shared/stage.js';
import { figure, stand, chop, blend, lantern } from '../09-shared/people.js';
import { createBits, createPuffs, random } from '../09-shared/fx.js';
import { sound } from '../09-shared/sound.js';
import { makeSet } from './set.js';
import { SIGNS } from './signs.js';

const CFG = {
  blows: 20, every: 1.35,             // seconds between two blows here. In the game they are fifteen to thirty seconds apart
  first: 1.15,                        // how late the answer comes after blow 1, in the time of this page
  real: 4,                            // the same in the game, in seconds
  evening: 8,                         // how long the evening upstairs takes here
  strike: 0.34,                       // when the blade lands, after he begins
};
const st = createStage({ title: '09E · While he strikes', exposure: 1.28, background: 0x080706, env: 0.20 }), { scene, ui } = st;
const cellar = makeSet('cellar', scene), granary = makeSet('granary', scene), boy = figure('boy'), lamp = lantern(3.2); cellar.group.add(boy.group, lamp);
const key = new THREE.SpotLight(0xffdcb8, 17, 0, 0.9, 0.9, 2), glow = new THREE.PointLight(0xffa860, 8, 5, 2), cold = new THREE.HemisphereLight(0xaebfd4, 0x4a3a30, 0.62); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 0.4; key.shadow.camera.far = 10; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 3; scene.add(key, key.target, glow, cold);
const bits = createBits(scene), puffs = createPuffs(scene, { n: 40 }), rnd = random(3);

// ---------------------------------------------------------------- state. blow: how many have fallen; level: 0 at the first, 1 before the last
const on = Object.fromEntries(SIGNS.map((s, i) => [s.id, i === 0])), S = { sign: SIGNS[0], blow: 1, t: 0.9, run: false, wave: 0, answers: [], up: false, eve: 0.0, grown: false, blink: 0, stand: 0, last: -1 };
const level = () => clamp((S.blow - 1) / (CFG.blows - 2)), delay = b => b >= CFG.blows ? -0.28 : lerp(CFG.first, 0, clamp((b - 1) / 18));
const VIEWS = {
  cellar: { label: 'In the cellar', from: [0.08, 1.66, 2.15], at: [0.02, 1.19, -1.0], fov: 52, wide: 2.0, free: 0.55 },
  near: { label: 'Closer', from: [-0.18, 1.42, 0.85], at: [0.14, 1.04, -1.35], fov: 50, wide: 1.25, free: 0.7 },
  before: { label: 'Upstairs, earlier', from: [granary.O + 0.22, 1.72, 4.15], at: [granary.O + 0.40, 0.92, -0.4], fov: 46, wide: 3.5, free: 0.6 },
};
// where he stands. He gives ground only on a cut: at the 6th, the 11th and the 16th blow
const steps = () => on.ground ? (S.blow > 15 ? 3 : S.blow > 10 ? 2 : S.blow > 5 ? 1 : 0) : 0, FLOOR = [[-0.30, 0, -1.27], [-0.47, 0, -1.13], [-0.62, 0, -0.98], [-0.77, 0, -0.80]];
const marks = FLOOR.map((p, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.165, 32), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); m.rotation.x = -Math.PI / 2; m.position.set(p[0], 0.012, p[2]); cellar.group.add(m); return m; });

const hooks = { drip: () => sound.drip(0.9), spike: () => { sound.tone?.({ f: 2600, to: 2350, d: 0.7, g: 0.06, pure: true }); sound.tone?.({ f: 4100, to: 3900, d: 0.4, g: 0.03, pure: true }); }, get still() { return AUTO; } };
function answer(k = 1) { S.wave = 0.01; sound.groan(0.3 * k); sound.rumble(0.7 * k, 0.02); setTimeout(() => sound.rumble(0, 0.25), 160); const x = S.up ? granary.O : 0; for (let i = 0; i < 26; i++) bits.put(x + rnd(-1.0, 1.2), rnd(1.9, 2.3), S.up ? rnd(-0.6, 0.6) : rnd(-1.5, 0.3), rnd(-0.05, 0.05), 0, rnd(-0.05, 0.05), rnd() < 0.5 ? 0x9a8a70 : 0x5a4a3c, 1.4); for (let i = 0; i < 5; i++) puffs.put(x + rnd(-0.8, 1.0), rnd(1.7, 2.1), S.up ? 0 : rnd(-1.2, 0), 0, -0.25, 0, { strong: 0.16, life: 1.5 }); st.shake(0.02 * k); }
function strike() {
  const L = level(), hard = on.rings ? L : 0, h = cellar.hit; if (hard > 0.8) sound.knock(1); else { sound.chop(1 - 0.8 * hard); if (hard > 0.35) sound.wrench(0.6); } for (let i = 0; i < (hard > 0.8 ? 3 : 10); i++) bits.put(h[0], h[1], h[2] + 0.02, rnd(-1.5, -0.2), rnd(0.4, 1.9), rnd(-0.2, 1.2), hard > 0.8 ? 0xc8a070 : rnd() < 0.6 ? 0x5a1a14 : 0xa05a48, 1.0);
  if (!on.answer) S.wave = 0.01; else { const d = delay(S.blow); if (d >= 0) S.answers.push(d); }
}

// ---------------------------------------------------------------- people
function people(dt) {
  const L = level(), P = FLOOR[S.stand], hard = on.rings ? L : 0, B = [P[0], P[1], P[2]], yaw = Math.atan2(cellar.hit[0] - B[0], cellar.hit[2] - B[2]), reach = Math.hypot(cellar.hit[0] - B[0], cellar.hit[2] - B[2]), t = S.t; let p = chop(boy.H, B, yaw, cellar.hit, t, { stuck: hard > 0.35 && hard <= 0.8 ? 0.9 : 0, tired: 0.3 + 0.5 * L }); p = { ...p, lean: p.lean + 0.34 * clamp(reach - 0.55) };
  if (hard > 0.8) { const k = smooth(CFG.strike, CFG.strike + 0.06, t) * (1 - smooth(0.75, 1.3, t)); p = { ...p, lean: p.lean - 0.24 * k, hands: p.hands.map(h => h && [h[0] - 0.16 * k * Math.sin(yaw), h[1] + 0.17 * k, h[2] - 0.16 * k * Math.cos(yaw)]) }; }
  const talk = smooth(0.95, 1.2, t) * (AUTO ? 1 : 0.0); p.head = [clamp(talk * -1.2, -1.2, 1.2), p.head?.[1] ?? 0]; boy.pose(p);
  const l = [B[0] - 0.46, 1.36, B[2] - 0.42]; lamp.position.set(...l); marks.forEach((m, i) => { m.material.opacity = on.ground ? (i === S.stand ? 0.9 : i < S.stand ? 0.45 : 0) : 0; });
  // upstairs: she stands before it, the farmer beside her, or in the doorway
  const far = on.ground ? smooth(0.45, 0.5, S.eve) : 0, G = granary; G.her.pose(stand(G.her.H, [-1.36, 0, 1.25], Math.PI - 0.72, { breathe: S.time })); G.farmer.group.visible = !far; G.farmer.pose(stand(G.farmer.H, [2.52, 0, 0.62], Math.PI + 0.95, { breathe: S.time + 1, lean: 0.1 }));
}
function light() {
  const O = S.up ? granary.O : 0; if (S.up) { key.position.set(O - 1.6, 2.8, 4.4); key.target.position.set(O + 0.5, 0.7, -0.5); key.intensity = 85; key.color.set(0xf4dfc4); glow.position.set(O + 2.02, 1.05, 0.95); glow.intensity = 3.2; cold.intensity = 1.9; } else { const l = lamp.position; key.position.set(-0.95, 1.72, 1.75); key.target.position.set(0.62, 1.15, -1.2); key.intensity = 22; key.color.set(0xffdcb8); glow.position.set(l.x + 0.05, l.y - 0.16, l.z + 0.06); glow.intensity = 8 * (1 + 0.05 * Math.sin(S.time * 9.1) + 0.04 * Math.sin(S.time * 14.3)); cold.intensity = 0.62; }
}

// ---------------------------------------------------------------- panel
const signs = ui.toggles({ name: 'signs', label: 'What gives it away. Tap one, or put several together', columns: 2, options: SIGNS.map(s => ({ id: s.id, label: s.name })), off: SIGNS.slice(1).map(s => s.id), onChange: (id, v) => { sound.wake(); if (!S.many) { for (const s of SIGNS) signs.set(s.id, s.id === id, true); v = true; } for (const s of SIGNS) on[s.id] = signs.on[s.id]; S.sign = SIGNS.find(s => s.id === id && v) || SIGNS.find(s => on[s.id]) || SIGNS[0]; placeBoy(true); say(); st.fresh(); } });
const slider = ui.slider({ name: 'blow', left: 'Blow 1', right: 'Blow 20', min: 1, max: 20, step: 1, value: 1, title: 'How many blows have fallen', onInput: v => { if (S.up) { S.eve = (v - 1) / 19; S.grown = false; granary.later(false); } else { S.blow = v; S.run = false; placeBoy(true); } play(false); say(); } });
let acts = null; acts = ui.buttons([
  { name: 'play', label: 'Play twenty blows', strong: true, onClick: () => { sound.wake(); if (S.run) return play(false); if (S.up) { S.eve = 0; S.grown = false; granary.later(false); } else { S.blow = 0; S.t = CFG.every; S.answers = []; S.stand = 0; } play(true); } },
  { name: 'many', label: 'Several at once', onClick: b => { S.many = !S.many; b.setAttribute('aria-pressed', String(S.many)); if (!S.many) { for (const s of SIGNS) signs.set(s.id, s === S.sign, true); for (const s of SIGNS) on[s.id] = s === S.sign; say(); } } },
  { name: 'all', label: 'All ten', onClick: () => { sound.wake(); S.many = true; acts.many.setAttribute('aria-pressed', 'true'); const all = SIGNS.every(s => on[s.id]); for (const s of SIGNS) { signs.set(s.id, all ? s === S.sign : true, true); on[s.id] = signs.on[s.id]; } placeBoy(true); say(); } },
]);
const status = ui.status(), sees = ui.text('What one sees and hears'), before = ui.text('Where she has met it before'), good = ui.text('What speaks for it'), bad = ui.text('What speaks against it'), cost = ui.text('What it costs');
ui.text('')('What stands between them is left out here, down to the stone in front, so that every sign can be seen. In the game twenty blows take five to ten minutes. Here they take half a minute.');
function play(v) { S.run = v; acts.play.setAttribute('aria-pressed', String(v)); }
function placeBoy(quiet) { const s = steps(); if (s !== S.stand) { S.stand = s; if (!quiet) S.blink = 1; st.fresh(); } }
function say() {
  const s = S.sign, L = S.up ? S.eve : level(), i = L > 0.93 ? 2 : L > 0.34 ? 1 : 0; sees(s.at[i]); before(s.before); good(s.good); bad(s.bad); cost(s.cost); acts.play.textContent = S.up ? 'Play the evening' : 'Play twenty blows';
  if (S.up) status(S.grown ? 'The next visit. It has grown.' : S.eve < 0.05 ? 'She has just burnt it for the first time.' : S.eve > 0.93 ? 'Her last burst. That night it will grow.' : 'She goes on.'); else { const d = delay(S.blow) * CFG.real / CFG.first; status(on.answer ? `Blow ${S.blow} of 20. It answers ${d < 0 ? 'before the blow falls' : d < 0.12 ? 'in the same moment' : `after ${d.toFixed(1)} seconds`}.` : `Blow ${S.blow} of 20.`, S.blow > 18 ? 'bad' : ''); }
}

st.onView(n => { const up = n === 'before'; if (up !== S.up) { S.up = up; play(false); bits.clear(); puffs.clear(); S.answers = []; slider.set(up ? 1 + Math.round(S.eve * 19) : S.blow, true); slider.el.parentElement.firstChild.textContent = up ? 'First burst' : 'Blow 1'; slider.el.parentElement.lastChild.textContent = up ? 'Last burst' : 'Blow 20'; } cellar.group.visible = !up; granary.group.visible = up; light(); say(); st.fresh(); });
st.onTick((dt, t) => {
  S.time = t; const set = S.up ? granary : cellar;
  if (S.up) { if (S.run) { const a = S.eve; S.eve = Math.min(1, S.eve + dt / CFG.evening); const n = Math.floor(a * 5), m = Math.floor(S.eve * 5); if (on.answer && m !== n) S.answers.push(lerp(CFG.first, 0, m / 5)); slider.set(1 + S.eve * 19, true); if (S.eve >= 1 && a < 1) { play(false); setTimeout(() => S.up && st.between('By the next visit…', () => { S.grown = true; granary.later(true); say(); st.fresh(); }), AUTO ? 0 : 900); } say(); } }
  else {
    if (S.run || !AUTO) S.t += dt; const every = S.run ? CFG.every : 3.4;
    if (S.run && S.blow === CFG.blows - 1 && on.answer && S.last !== 20 && S.t > every + CFG.strike + delay(20) - every && S.t > CFG.every - 0.10) { S.last = 20; answer(1.2); }
    if (S.t >= every) { S.t -= every; if (S.run) { if (S.blow >= CFG.blows) { play(false); } else { S.blow++; slider.set(S.blow, true); placeBoy(false); say(); } S.last = S.blow === 20 ? 20 : -1; } S.hit = false; }
    if (!S.hit && S.t >= CFG.strike && S.t < CFG.strike + 0.2) { S.hit = true; strike(); }
  }
  S.answers = S.answers.map(a => a - dt).filter(a => { if (a > 0) return true; answer(1); return false; });
  if (S.wave) { S.wave += dt * 2.0; const k = on.answer ? 1.5 : 0.6; set.skin.uniforms.uWave.value = S.wave; set.skin.uniforms.uWaveAmt.value = k * Math.max(0, 1 - S.wave / 3.0); if (S.wave > 3) S.wave = 0; } else set.skin.uniforms.uWaveAmt.value = 0;
  if (S.blink) { S.blink = Math.max(0, S.blink - dt * 5); document.getElementById('dark').style.opacity = String(S.blink > 0 ? Math.min(1, S.blink * 1.6) : 0); }
  set.apply(S.up ? S.eve : level(), on, t, dt, hooks); set.skin.update(t * 1); bits.step(dt); puffs.step(dt); people(dt); light();
  const quiet = on.still && (S.up ? S.eve : level()) > 0.95; if (quiet !== S.quiet) { S.quiet = quiet; sound.air(quiet ? 0 : 0.9); }
});
document.body.addEventListener('pointerdown', () => { sound.wake(); sound.air(0.9); }, { once: true });
st.setViews(VIEWS, 'cellar'); if (SIGNS.some(s => s.id === Q.get('sign'))) signs.set(Q.get('sign'), true); say(); st.start();
Object.assign(window.__page, { S2: S, sets: { cellar, granary }, go(ids, blow, view = 'cellar', t = 0.9) { S.many = true; for (const s of SIGNS) { signs.set(s.id, ids === 'all' || ids.includes(s.id), true); on[s.id] = signs.on[s.id]; } S.sign = SIGNS.find(s => on[s.id]) || SIGNS[0]; st.view(view); if (view === 'before') { S.eve = (blow - 1) / 19; } else S.blow = blow; S.t = t; placeBoy(true); slider.set(blow, true); say(); for (let i = 0; i < 40; i++) (S.up ? granary : cellar).apply(S.up ? S.eve : level(), on, i * 0.1, 0.1, { still: true }); __page.step(0.05); return st.look.name; } });
