// The Flesh, round 09: the frame every page of this round shares. Canvas, camera, controls, labels, loop, test hooks.
// A page makes one stage, puts its things into stage.scene, builds its controls with stage.ui and starts the loop.
// The page is built like a workshop for parts: what there is on the left, the picture in the middle with its tools above and its time below it, and under
// that what the open option does, why, why not, and what it costs. Nothing lies on top of the picture but what belongs to the picture.
import * as THREE from '../vendor/three.module.js';
import { surroundings } from '../06a-looks/room.js';
import { question, numberOf, costOf, shares } from './options.js';
import { markOf, toggleMark, onMarks } from './marks.js';
import { shell, narrow } from './shell.js';
import { make, icon, meter } from './tools.js';
export { THREE };

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1';
export const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

export function createStage({ key, exposure = 1.1, background = 0x0a0807, env = 0.36, fov = 50, near = 0.05, far = 60 }) {
  document.body.classList.add('page');
  const canvas = make('canvas', { id: 'c' }), tagBox = make('div', { id: 'tags' }), hint = make('p', { id: 'hint' }), noteBox = make('p', { id: 'note' }), dark = make('div', { id: 'dark' }), caption = make('p', { id: 'caption' }), wait = make('div', { id: 'wait' }), lines2 = make('div', { id: 'tracks' });
  tagBox.setAttribute('aria-hidden', 'true'); noteBox.setAttribute('aria-live', 'polite'); wait.setAttribute('role', 'status'); wait.setAttribute('aria-label', 'Loading');
  const viewBox = make('div', { id: 'views' }), show = make('div', { id: 'show' }), tool = make('div', { id: 'tool' }, viewBox, show), when = make('div', { id: 'when' }), info = make('section', { id: 'info' }), more = make('div', { id: 'more' }), Q9 = question(key), frame = shell(key);
  viewBox.setAttribute('role', 'group'); viewBox.setAttribute('aria-label', 'Camera'); show.setAttribute('role', 'group'); show.setAttribute('aria-label', 'Show');
  const box = make('div', { id: 'stage' }, canvas, dark, tagBox, make('div', { id: 'foot' }, hint, noteBox, lines2), caption, wait);
  document.body.append(frame.head, frame.side, tool, box, when, info);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: AUTO });
  let ratio = AUTO ? 1 : Math.min(devicePixelRatio || 1, PHONE ? 1.6 : 2);
  renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure; renderer.localClippingEnabled = true; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(background); scene.environment = surroundings(renderer); scene.environmentIntensity = env;
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);

  // ---------------------------------------------------------------- camera: a named view, or a person walking along a route
  // A view: { label, from: [x, y, z], at: [x, y, z], fov, wide, free, off }. wide: how many metres have to fit across on a narrow screen.
  // off: the player character can never stand here. free: how far the camera may be turned, in radians (default 1.1).
  // Or a walk: { label, route: [[x, y, z], ...], eye, back, ahead }: the camera stands on her own route, `back` metres behind her.
  const look = { name: '', turn: 0, lift: 0, far: 4, at: new THREE.Vector3(), fov, turn0: 0, lift0: 0, free: 1.1, walk: null, s: 0, yaw: 0, pitch: 0 };
  let views = {}, onView = null; const V = new THREE.Vector3(), V2 = new THREE.Vector3(), aspect = () => (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
  // a picture that is higher than wide gets a wider angle, or she would be cut off at its edge. raw: the view has seen to that itself
  const widen = (f, raw) => raw ? f : Math.atan(Math.tan(f * Math.PI / 360) * Math.max(1, 0.85 / aspect())) * 360 / Math.PI, need = v => (v.wide || 0) / 2 / (Math.tan(widen(look.fov, v.raw) * Math.PI / 360) * aspect());
  const curves = new Map(), curveOf = v => { const k = JSON.stringify(v.route); if (!curves.has(k)) { const c = new THREE.CatmullRomCurve3(v.route.map(p => new THREE.Vector3(...p)), false, 'centripetal'); c.arcLengthDivisions = 400; curves.set(k, { c, l: c.getLength() }); } return curves.get(k); };
  const spot = (walk, s, out) => { const { c, l } = walk; if (s < 0) { c.getPointAt(0, out); V2.copy(c.getTangentAt(0)); return out.addScaledVector(V2, s); } if (s > l) { c.getPointAt(1, out); V2.copy(c.getTangentAt(1)); return out.addScaledVector(V2, s - l); } return c.getPointAt(s / l, out); };
  function view(name, keep = false) {
    const v = views[name]; if (!v) return false; look.name = name; look.fov = v.fov || fov; look.free = v.free ?? 1.1; look.raw = !!v.raw;
    if (v.route) { look.walk = { ...curveOf(v), back: v.back ?? 2.1, eye: v.eye ?? 1.72, ahead: v.ahead ?? 1.1 }; if (!keep) { look.s = v.start ?? 0; } look.yaw = look.pitch = 0; }
    else { look.walk = null; const d = V.set(...v.from).sub(V2.set(...v.at)); look.at.set(...v.at); look.turn = look.turn0 = Math.atan2(d.x, d.z); look.lift = look.lift0 = Math.asin(d.y / d.length()); look.far = Math.max(d.length(), need(v)); look.far0 = look.far; }
    for (const b of viewBox.children) b.setAttribute('aria-pressed', String(b.dataset.id === name));
    onView?.(name, v); placeTags(); return true;
  }
  function setViews(list, start) {
    views = list; const named = Object.entries(list).filter(([, v]) => v.label); viewBox.replaceChildren(...named.map(([id, v]) => { const b = make('button', { type: 'button', textContent: v.label }); b.dataset.id = id; b.onclick = () => view(id); return b; }));
    const keep = look.name && list[look.name] ? look.name : start || Object.keys(list)[0]; view(keep, look.name === keep);
  }
  // said once in a visit, and gone with the first touch
  { let told = false; try { told = !!sessionStorage.getItem('flesh-09-told'); sessionStorage.setItem('flesh-09-told', '1'); } catch { /* no storage here: it is said on every page */ } if (!told && !AUTO) { hint.textContent = 'Drag to look around'; setTimeout(() => hint.classList.add('gone'), 5000); } else hint.classList.add('gone'); }
  function placeCamera() {
    camera.fov = widen(look.fov, look.raw); camera.aspect = aspect();
    if (look.walk) { const w = look.walk; spot(w, look.s - w.back, camera.position); camera.position.y += w.eye; spot(w, look.s + w.ahead, V); V.y += w.eye - 0.42; const dx = V.x - camera.position.x, dy = V.y - camera.position.y, dz = V.z - camera.position.z, l = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + look.yaw, p = clamp(Math.atan2(dy, l) + look.pitch, -1.2, 1.2); camera.lookAt(camera.position.x + Math.sin(a) * Math.cos(p), camera.position.y + Math.sin(p), camera.position.z + Math.cos(a) * Math.cos(p)); }
    else { const c = Math.cos(look.lift); camera.position.set(look.at.x + Math.sin(look.turn) * c * look.far, look.at.y + Math.sin(look.lift) * look.far, look.at.z + Math.cos(look.turn) * c * look.far); camera.lookAt(look.at); }
    if (S.shake > 0.0005) { const t = S.time * 37; camera.position.x += S.shake * Math.sin(t * 1.3); camera.position.y += S.shake * Math.sin(t * 1.7 + 1); camera.rotation.z += S.shake * 0.35 * Math.sin(t * 1.1 + 2); }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  { const held = new Map(); let pinch = 0; const gone = () => hint.classList.add('gone');
    canvas.addEventListener('pointerdown', e => { if (hands.down?.(e)) return; held.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture?.(e.pointerId); pinch = 0; });
    canvas.addEventListener('pointermove', e => { if (hands.move?.(e)) return; const p = held.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; gone();
      if (held.size === 2) { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) look.far = clamp(look.far * pinch / d, look.far0 * 0.45, look.far0 * 1.8); pinch = d; return; }
      if (look.walk) { look.yaw = clamp(look.yaw - dx * 0.0045, -1.5, 1.5); look.pitch = clamp(look.pitch - dy * 0.0035, -0.9, 0.7); } else { look.turn = clamp(look.turn - dx * 0.006, look.turn0 - look.free, look.turn0 + look.free); look.lift = clamp(look.lift + dy * 0.005, Math.max(-0.35, look.lift0 - 0.8), Math.min(1.45, look.lift0 + 0.8)); } });
    const end = e => { hands.up?.(e); held.delete(e.pointerId); pinch = 0; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => { e.preventDefault(); if (!look.walk) { look.far = clamp(look.far * Math.exp(e.deltaY * 0.0012), look.far0 * 0.45, look.far0 * 1.8); gone(); } }, { passive: false }); }
  // a page may take the finger for itself: hands.down, move, up; return true from down and move to keep the camera still
  const hands = { down: null, move: null, up: null };
  const ray = new THREE.Raycaster(), P2 = new THREE.Vector2();
  const hit = (e, objects) => { const r = canvas.getBoundingClientRect(); P2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(P2, camera); return ray.intersectObjects(objects, true)[0] || null; };

  // ---------------------------------------------------------------- labels and size lines in the room
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd9a0, depthTest: false, transparent: true })); lines.renderOrder = 9; lines.frustumCulled = false; scene.add(lines);
  let tags = [];
  // sizes: [[a, b, text], ...] draws a line from a to b with the text in its middle. words: [[point, text], ...]
  function label({ sizes = [], words = [] } = {}) {
    const P = []; for (const [a, b] of sizes) { P.push(...a, ...b); const d = [0, 1, 2].map(i => Math.abs(b[i] - a[i])), up = d[1] > d[0] && d[1] > d[2], k = 0.04; for (const e of [a, b]) P.push(e[0] - (up ? k : 0), e[1] - (up ? 0 : k), e[2], e[0] + (up ? k : 0), e[1] + (up ? 0 : k), e[2]); }
    lines.geometry.dispose(); lines.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lines.visible = P.length > 0;
    const all = [...sizes.map(([a, b, t]) => [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], t, 'size']), ...words.map(([p, t]) => [p, t, 'story'])];
    while (tagBox.children.length < all.length) tagBox.append(make('span')); while (tagBox.children.length > all.length) tagBox.lastChild.remove();
    tags = all.map(([p, text, kind], i) => { const el = tagBox.children[i]; if (el.textContent !== text) el.textContent = text; el.className = kind; return { el, p: new THREE.Vector3(...p) }; }); placeTags();
  }
  function placeTags() { const w = canvas.clientWidth, h = canvas.clientHeight; for (const { el, p } of tags) { V.copy(p).project(camera); const on = V.z < 1 && Math.abs(V.x) < 1.12 && Math.abs(V.y) < 1.08; el.style.display = on ? '' : 'none'; if (on) { const half = el.offsetWidth / 2 + 4, x = clamp((V.x * 0.5 + 0.5) * w, half, w - half), y = clamp((-V.y * 0.5 + 0.5) * h, 14, h - 14); el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } } }

  // ---------------------------------------------------------------- the controls
  const controls = {}, press = (b, on) => b.setAttribute('aria-pressed', String(!!on)); let menu = null, stageOf = null, playOf = null;
  const button = (text, onclick, cls = '') => make('button', { type: 'button', textContent: text, className: cls, onclick });
  const trackBox = (i, c) => { const read = make('output'), l = make('label', { className: 'track' }, i, read); c.read = t => { if (read.textContent !== t) read.textContent = t; }; c.show = v => { l.hidden = !v; }; c.box = l; return l; };
  const ui = {
    // which option: a list of numbers and names, and under the picture what the open one does.
    // several: the page itself decides what a tap does and tells the list with show()
    list({ name, onPick, several }) {
      const items = Q9.items, rows = make('div', { id: 'list' }), step = d => { const i = items.findIndex(o => o.id === c.value); c.set(items[(i + d + items.length) % items.length].id); };
      const c = { value: null, options: items, set(id, quiet) { if (!items.some(o => o.id === id)) return false; c.value = id; if (!several) c.show([id]); else paint(); if (!quiet) onPick?.(id); return true; }, show(ids) { c.lit = ids; paint(); }, lit: [] };
      rows.setAttribute('role', 'group'); rows.setAttribute('aria-label', Q9.title); rows.append(...items.map((o, i) => { const b = make('button', { type: 'button', onclick: () => c.set(o.id) }, make('i', { textContent: i + 1 }), make('span', { textContent: o.name })); b.dataset.id = o.id; return b; }));
      const sign = (v, word, name2) => { const b = make('button', { type: 'button', className: v, onclick: () => { toggleMark(key, c.value, v); paint(); } }, icon(name2), word); return b; }, keep = sign('keep', 'Keep', 'yes'), drop = sign('drop', 'Drop', 'no');
      const no = make('b'), called = make('span'), line = make('p', { className: 'line' }), fact = (word, cls) => { const d = make('dd'); facts.append(make('div', { className: cls }, make('dt', { textContent: word }), d)); return d; }, facts = make('dl'), plus = fact('For', 'plus'), minus = fact('Against', 'minus'), cost = fact('Build cost', 'price');
      const arrow = (d, word, n) => { const b = make('button', { type: 'button', onclick: () => step(d) }, icon(n)); b.setAttribute('aria-label', word); b.className = 'step'; return b; };
      info.setAttribute('aria-live', 'polite'); info.append(make('div', { className: 'read' }, make('div', { className: 'what' }, make('h1', {}, no, called), line), facts, more), make('div', { className: 'marks' }, arrow(-1, 'Previous', 'back'), keep, drop, arrow(1, 'Next', 'on')));
      more.append(make('h2', { textContent: Q9.title }), make('p', { className: 'ask', textContent: Q9.ask }));
      function paint() { const o = items.find(q => q.id === c.value); for (const b of rows.children) { const m = markOf(key, b.dataset.id); press(b, c.lit.includes(b.dataset.id)); if (b.dataset.mark !== m) { b.dataset.mark = m; b.querySelector('svg')?.remove(); if (m) b.append(icon(m === 'keep' ? 'yes' : 'no')); } } if (!o) return; const m = markOf(key, o.id); press(keep, m === 'keep'); press(drop, m === 'drop'); no.textContent = numberOf(key, o.id); called.textContent = c.lit.length > 1 ? `${o.name} + ${c.lit.length - 1} more` : o.name; line.textContent = o.line; plus.textContent = o.plus; minus.textContent = o.minus; cost.replaceChildren(meter(costOf(o)), make('small', { textContent: o.why })); cost.title = shares(o); }
      // the same list stands in the column on a wide screen and under the words on a phone
      const put = () => (narrow.matches ? more : frame.slot).append(rows); narrow.addEventListener('change', put); put(); onMarks(paint); controls[name] = c; menu = { step, c, at: i => items[i] && c.set(items[i].id) }; return c;
    },
    // when: the stages of this question, in order
    when({ name, options, value, onPick }) {
      const r = make('div', { className: 'seg' }); r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'When'); const c = { value: null, el: r, options, set(id, quiet) { if (!options.some(o => o.id === id)) return false; c.value = id; for (const b of r.children) press(b, b.dataset.id === id); if (!quiet) onPick?.(id); return true; }, step(d) { const o = options[options.findIndex(q => q.id === c.value) + d]; if (o) c.set(o.id); } };
      r.append(...options.map(o => { const b = button(o.label, () => c.set(o.id)); b.dataset.id = o.id; return b; })); when.append(r); if (value) c.set(value, true); controls[name] = stageOf = c; return c;
    },
    play(onClick) { const b = button('', () => onClick(), 'play'), c = { el: b, click: () => b.click(), set(v) { press(b, v); b.setAttribute('aria-label', v ? 'Stop' : 'Play'); } }; c.set(false); when.append(b); controls.play = playOf = c; return c; },
    act({ name, label, onClick }) { const b = button(label, () => onClick(b), 'act'); when.append(b); controls[name] = { click: () => b.click(), el: b }; return b; },
    // a slider along the lower edge of the picture. inline: beside the play button instead
    track({ name, min = 0, max = 100, step = 1, value = 0, onInput, title, inline }) {
      const i = make('input', { type: 'range', min, max, step }); i.value = value; i.setAttribute('aria-label', title); const at = () => i.style.setProperty('--at', `${(i.value - min) / (max - min) * 100}%`); at(); i.oninput = () => { at(); onInput?.(+i.value); }; const c = { get value() { return +i.value; }, set(v, quiet) { i.value = v; at(); if (!quiet) onInput?.(+i.value); }, el: i, held: () => document.activeElement === i && i.matches(':active') };
      (inline ? when : lines2).append(trackBox(i, c)); if (inline) stageOf = { step: d => c.set(c.value + d * step) }; controls[name] = c; return c;
    },
    // switches for the picture, at the right end of the line above it. act: it does something once instead of staying on
    tools(list) { const out = {}; for (const o of list) { const b = button(o.label, () => o.onClick(b), o.act ? '' : 'tick'); if (!o.act) press(b, false); show.append(b); controls[o.name] = { click: () => b.click(), el: b }; out[o.name] = b; } return out; },
  };
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const k = e.key; if (k === 'ArrowDown' || k === 'ArrowUp') menu?.step(k === 'ArrowDown' ? 1 : -1); else if (k === 'ArrowRight' || k === 'ArrowLeft') stageOf?.step(k === 'ArrowRight' ? 1 : -1); else if (k === ' ' && e.target.tagName !== 'BUTTON') playOf?.click(); else if (/^[0-9]$/.test(k)) menu?.at((+k + 9) % 10); else return; e.preventDefault(); });
  let noteTimer = 0;
  const note = (t, seconds = 0) => { noteBox.textContent = t || ''; noteTimer = seconds; };
  // go dark, change something, come back: for the time between two visits
  const fade = { t: 0, go: null, dir: 0, text: '' };
  function between(text, change) { if (AUTO) { change(); return; } fade.text = text; fade.go = change; fade.dir = 1; }
  function stepFade(dt) { if (!fade.dir && !fade.t) return; if (fade.dir > 0) { fade.t += dt / 0.35; if (fade.t >= 1) { caption.textContent = fade.text; const g = fade.go; fade.go = null; g?.(); fade.dir = -1; fade.t = fade.text ? 1.9 : 1.05; } } else { fade.t -= dt / 0.55; if (fade.t <= 0) { fade.t = 0; fade.dir = 0; } } dark.style.opacity = String(clamp(fade.t)); caption.style.opacity = String(fade.dir < 0 ? clamp(fade.t) : 0); }

  // ---------------------------------------------------------------- the loop
  const S = { time: 0, shake: 0, ready: false, ratio }, ticks = []; let shadows = true;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const s = renderer.getSize(P2); if (s.x !== w || s.y !== h) { renderer.setSize(w, h, false); const v = views[look.name]; if (v && !v.route) look.far = look.far0 = Math.max(V.set(...v.from).distanceTo(V2.set(...v.at)), need(v)); } }
  function tick(dt) { S.time += dt; S.shake *= Math.exp(-dt * 5); if (noteTimer > 0 && (noteTimer -= dt) <= 0) noteBox.textContent = ''; stepFade(dt); for (const f of ticks) f(dt, S.time); }
  function draw() { resize(); placeCamera(); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = shadows; shadows = false; renderer.render(scene, camera); placeTags(); }
  let last = 0, slow = 0, frames = 0;
  function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0.016), real = now - last; last = now; if (document.hidden) return; tick(dt); draw();
    // a weak phone gets a coarser picture rather than a slow one
    if (++frames > 30) { slow = slow * 0.95 + (real > 34 ? 1 : 0) * 0.05; if (slow > 0.6 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); S.ratio = ratio; renderer.setPixelRatio(ratio); slow = 0; frames = 0; const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); } } }
  const page = window.__page = { stage: null, S, look, controls, view: n => { const r = view(n); if (AUTO) draw(); return r; }, pick(n, id) { const r = controls[n]?.set(id); if (AUTO) draw(); return r; }, click(n) { controls[n]?.click(); if (AUTO) draw(); }, slide(n, v) { controls[n]?.set(v); if (AUTO) draw(); }, toggle(n, id, v) { controls[n]?.set(id, v); if (AUTO) draw(); },
    step(sec = 0.1, show = true) { let t = sec; while (t > 1e-6) { const d = Math.min(1 / 30, t); tick(d); t -= d; } if (show) { shadows = true; draw(); } }, walk(s) { look.s = s; if (AUTO) { tick(1 / 30); draw(); } }, note: () => noteBox.textContent, stats: () => ({ triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, geometries: renderer.info.memory.geometries }), state: () => ({ view: look.name, note: noteBox.textContent }) };
  const stage = { THREE, scene, camera, renderer, canvas, ui, look, S, hands, hit, note, between, label, view, setViews, views: () => views, aspect, widen, controls, page,
    onView: f => { onView = f; }, onTick: f => ticks.push(f), fresh: () => { shadows = true; }, shake: k => { S.shake = Math.max(S.shake, k); }, clearNote: () => note(''),
    spot: (route, s, out = new THREE.Vector3()) => spot(curveOf({ route }), s, out), length: route => curveOf({ route }).l,
    start() { wait.remove(); S.ready = true; page.ready = true; if (AUTO) { tick(1 / 30); draw(); } else requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); }); } };
  page.stage = stage; return stage;
}
