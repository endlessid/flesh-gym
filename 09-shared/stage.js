// The Flesh, round 09: the frame every page of this round shares. Canvas, camera, buttons, labels, loop, test hooks.
// A page makes one stage, puts its things into stage.scene, builds its panel with stage.ui and starts the loop.
import * as THREE from '../vendor/three.module.js';
import { surroundings } from '../06a-looks/room.js';
export { THREE };

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const Q = new URLSearchParams(location.search), AUTO = Q.get('auto') === '1';
export const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
const ROUND = [['09-overview', 'All at a glance'], ['09a-granary', 'A · The granary'], ['09b-salve', 'B · The salve'], ['09c-way-down', 'C · How he got down'], ['09d-between', 'D · Between them'], ['09e-signs', 'E · While he strikes'], ['09f-too-late', 'F · Too late']];
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export function createStage({ title, exposure = 1.1, background = 0x0a0807, env = 0.36, fov = 50, near = 0.05, far = 60 }) {
  document.body.classList.add('page');
  const canvas = make('canvas', { id: 'c' }), tagBox = make('div', { id: 'tags' }), hint = make('p', { id: 'hint' }), viewBox = make('div', { id: 'views' }), noteBox = make('p', { id: 'note' }), dark = make('div', { id: 'dark' }), caption = make('p', { id: 'caption' }), wait = make('div', { id: 'wait', textContent: 'Growing…' });
  tagBox.setAttribute('aria-hidden', 'true'); noteBox.setAttribute('aria-live', 'polite'); viewBox.setAttribute('role', 'group'); viewBox.setAttribute('aria-label', 'View');
  const box = make('div', { id: 'stage' }, canvas, dark, tagBox, make('p', { id: 'name', textContent: title }), hint, viewBox, noteBox, caption, wait), panel = make('div', { id: 'panel' });
  document.body.append(box, panel);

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
  const curves = new Map(), curveOf = v => { const k = JSON.stringify(v.route); if (!curves.has(k)) { const c = new THREE.CatmullRomCurve3(v.route.map(p => new THREE.Vector3(...p)), false, 'centripetal'); c.arcLengthDivisions = 400; curves.set(k, { c, l: c.getLength() }); } return curves.get(k); };
  const spot = (walk, s, out) => { const { c, l } = walk; if (s < 0) { c.getPointAt(0, out); V2.copy(c.getTangentAt(0)); return out.addScaledVector(V2, s); } if (s > l) { c.getPointAt(1, out); V2.copy(c.getTangentAt(1)); return out.addScaledVector(V2, s - l); } return c.getPointAt(s / l, out); };
  function view(name, keep = false) {
    const v = views[name]; if (!v) return false; look.name = name; look.fov = v.fov || fov; look.free = v.free ?? 1.1;
    if (v.route) { look.walk = { ...curveOf(v), back: v.back ?? 2.1, eye: v.eye ?? 1.72, ahead: v.ahead ?? 1.1 }; if (!keep) { look.s = v.start ?? 0; } look.yaw = look.pitch = 0; }
    else { look.walk = null; const d = V.set(...v.from).sub(V2.set(...v.at)); look.at.set(...v.at); look.turn = look.turn0 = Math.atan2(d.x, d.z); look.lift = look.lift0 = Math.asin(d.y / d.length()); look.far = d.length(); const need = (v.wide || 0) / 2 / (Math.tan(look.fov * Math.PI / 360) * aspect()); look.far = Math.max(look.far, need); look.far0 = look.far; }
    for (const b of viewBox.children) b.setAttribute('aria-pressed', String(b.dataset.id === name));
    hint.textContent = v.off ? 'Only for you: she can never stand here' : v.hint || (look.walk ? 'Drag to look round' : 'Drag to look around · pinch to zoom'); hint.classList.toggle('gone', false);
    onView?.(name, v); placeTags(); return true;
  }
  function setViews(list, start) {
    views = list; viewBox.replaceChildren(...Object.entries(list).filter(([, v]) => v.label).map(([id, v]) => { const b = make('button', { type: 'button', textContent: v.label }); b.dataset.id = id; b.onclick = () => view(id); return b; }));
    const keep = look.name && list[look.name] ? look.name : start || Object.keys(list)[0]; view(keep, look.name === keep);
  }
  function placeCamera() {
    camera.fov = look.fov; camera.aspect = aspect();
    if (look.walk) { const w = look.walk; spot(w, look.s - w.back, camera.position); camera.position.y += w.eye; spot(w, look.s + w.ahead, V); V.y += w.eye - 0.42; const dx = V.x - camera.position.x, dy = V.y - camera.position.y, dz = V.z - camera.position.z, l = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + look.yaw, p = clamp(Math.atan2(dy, l) + look.pitch, -1.2, 1.2); camera.lookAt(camera.position.x + Math.sin(a) * Math.cos(p), camera.position.y + Math.sin(p), camera.position.z + Math.cos(a) * Math.cos(p)); }
    else { const c = Math.cos(look.lift); camera.position.set(look.at.x + Math.sin(look.turn) * c * look.far, look.at.y + Math.sin(look.lift) * look.far, look.at.z + Math.cos(look.turn) * c * look.far); camera.lookAt(look.at); }
    if (S.shake > 0.0005) { const t = S.time * 37; camera.position.x += S.shake * Math.sin(t * 1.3); camera.position.y += S.shake * Math.sin(t * 1.7 + 1); camera.rotation.z += S.shake * 0.35 * Math.sin(t * 1.1 + 2); }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  { const held = new Map(); let pinch = 0; const gone = () => { if (!views[look.name]?.off) hint.classList.add('gone'); };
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

  // ---------------------------------------------------------------- the panel
  const controls = {};
  const row = (cls, ...kids) => make('div', { className: 'row ' + cls }, ...kids), head = text => text ? [make('p', { className: 'lab', textContent: text })] : [];
  const ui = {
    // one of several. options: [{ id, label }]. Returns { set, value }. In tests: __page.pick(name, id)
    pick({ name, label, options, value, onPick, columns, small }) {
      const r = row(`pick${small ? ' small' : ''}`); if (columns) r.style.setProperty('--n', columns); r.setAttribute('role', 'group'); if (label) r.setAttribute('aria-label', label); const c = { value: null, el: r, options };
      const paint = () => { for (const b of r.children) b.setAttribute('aria-pressed', String(b.dataset.id === c.value)); };
      c.set = (id, quiet) => { if (!c.options.some(o => o.id === id)) return false; c.value = id; paint(); if (!quiet) onPick?.(id); return true; };
      c.fill = (list, id) => { c.options = list; r.replaceChildren(...list.map(o => { const b = make('button', { type: 'button', textContent: o.label }); b.dataset.id = o.id; b.onclick = () => c.set(o.id); return b; })); if (id) c.set(id, true); else paint(); };
      c.fill(options, value); panel.append(...head(label), r); controls[name] = c; return c;
    },
    // any number of several, all on to begin with unless `off` lists them
    toggles({ name, label, options, off = [], onChange, columns }) {
      const on = Object.fromEntries(options.map(o => [o.id, !off.includes(o.id)])), r = row('pick small'); if (columns) r.style.setProperty('--n', columns); r.setAttribute('role', 'group'); if (label) r.setAttribute('aria-label', label);
      const paint = () => { for (const b of r.children) b.setAttribute('aria-pressed', String(on[b.dataset.id])); }; const c = { on, set(id, v, quiet) { on[id] = v ?? !on[id]; paint(); if (!quiet) onChange?.(id, on[id]); } };
      r.append(...options.map(o => { const b = make('button', { type: 'button', textContent: o.label }); b.dataset.id = o.id; b.onclick = () => c.set(o.id); return b; })); paint(); panel.append(...head(label), r); controls[name] = c; return c;
    },
    // buttons that do something: [{ name, label, onClick, strong }]
    buttons(list) { const r = row('acts'); const out = {}; r.append(...list.map(o => { const b = make('button', { type: 'button', textContent: o.label, className: o.strong ? 'strong' : '' }); b.onclick = () => o.onClick(b); controls[o.name] = { click: () => b.click(), el: b }; out[o.name] = b; return b; })); panel.append(r); return out; },
    slider({ name, left = '', right = '', label, min = 0, max = 100, step = 1, value = 0, onInput, title }) {
      const i = make('input', { type: 'range', min, max, step }); i.value = value; i.setAttribute('aria-label', title || label || name); i.oninput = () => onInput?.(+i.value); const c = { get value() { return +i.value; }, set(v, quiet) { i.value = v; if (!quiet) onInput?.(+i.value); }, el: i, held: () => document.activeElement === i };
      panel.append(...head(label), make('label', { className: 'slide' }, make('span', { textContent: left }), i, make('span', { textContent: right }))); controls[name] = c; return c;
    },
    // a line of text that can be changed: const t = ui.text('How it works'); t('...')
    text(title, cls = 'says') { const s = make('span'), p = make('p', { className: cls }, ...(title ? [make('b', { textContent: title + ': ' })] : []), s); panel.append(p); return t => { if (s.textContent !== t) s.textContent = t; p.hidden = !t; }; },
    status() { const p = make('p', { className: 'status' }); p.setAttribute('aria-live', 'polite'); panel.append(p); return (t, kind = '') => { if (p.textContent !== t) p.textContent = t; p.className = 'status ' + kind; p.hidden = !t; }; },
  };
  // from one page of the round to the next, at the foot of every panel
  const ways = () => { const here = location.pathname, n = make('nav', { className: 'round' }); n.setAttribute('aria-label', 'The other pages of this round'); n.append(...ROUND.map(([dir, name]) => { const a = make('a', { href: `../${dir}/index.html`, textContent: name }); if (here.includes(dir)) a.setAttribute('aria-current', 'page'); return a; }), make('a', { href: '../index.html', textContent: 'All releases' })); return n; };
  let noteTimer = 0;
  const note = (t, seconds = 0) => { noteBox.textContent = t || ''; noteTimer = seconds; if (t) hint.classList.add('gone'); };
  // go dark, change something, come back: for the time between two visits
  const fade = { t: 0, go: null, dir: 0, text: '' };
  function between(text, change) { if (AUTO) { change(); return; } fade.text = text; fade.go = change; fade.dir = 1; }
  function stepFade(dt) { if (!fade.dir && !fade.t) return; if (fade.dir > 0) { fade.t += dt / 0.35; if (fade.t >= 1) { caption.textContent = fade.text; const g = fade.go; fade.go = null; g?.(); fade.dir = -1; fade.t = fade.text ? 1.9 : 1.05; } } else { fade.t -= dt / 0.55; if (fade.t <= 0) { fade.t = 0; fade.dir = 0; } } dark.style.opacity = String(clamp(fade.t)); caption.style.opacity = String(fade.dir < 0 ? clamp(fade.t) : 0); }

  // ---------------------------------------------------------------- the loop
  const S = { time: 0, shake: 0, ready: false, ratio }, ticks = []; let shadows = true;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const s = renderer.getSize(P2); if (s.x !== w || s.y !== h) { renderer.setSize(w, h, false); const v = views[look.name]; if (v && !v.route) { const need = (v.wide || 0) / 2 / (Math.tan(look.fov * Math.PI / 360) * aspect()), base = V.set(...v.from).distanceTo(V2.set(...v.at)); look.far = look.far0 = Math.max(base, need); } } }
  function tick(dt) { S.time += dt; S.shake *= Math.exp(-dt * 5); if (noteTimer > 0 && (noteTimer -= dt) <= 0) noteBox.textContent = ''; stepFade(dt); for (const f of ticks) f(dt, S.time); }
  function draw() { resize(); placeCamera(); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = shadows; shadows = false; renderer.render(scene, camera); placeTags(); }
  let last = 0, slow = 0, frames = 0;
  function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0.016), real = now - last; last = now; if (document.hidden) return; tick(dt); draw();
    // a weak phone gets a coarser picture rather than a slow one
    if (++frames > 30) { slow = slow * 0.95 + (real > 34 ? 1 : 0) * 0.05; if (slow > 0.6 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); S.ratio = ratio; renderer.setPixelRatio(ratio); slow = 0; frames = 0; const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); } } }
  const page = window.__page = { stage: null, S, look, controls, view: n => { const r = view(n); if (AUTO) draw(); return r; }, pick(n, id) { const r = controls[n]?.set(id); if (AUTO) draw(); return r; }, click(n) { controls[n]?.click(); if (AUTO) draw(); }, slide(n, v) { controls[n]?.set(v); if (AUTO) draw(); }, toggle(n, id, v) { controls[n]?.set(id, v); if (AUTO) draw(); },
    step(sec = 0.1, show = true) { let t = sec; while (t > 1e-6) { const d = Math.min(1 / 30, t); tick(d); t -= d; } if (show) { shadows = true; draw(); } }, walk(s) { look.s = s; if (AUTO) { tick(1 / 30); draw(); } }, note: () => noteBox.textContent, stats: () => ({ triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, geometries: renderer.info.memory.geometries }), state: () => ({ view: look.name, note: noteBox.textContent }) };
  const stage = { THREE, scene, camera, renderer, canvas, ui, look, S, hands, hit, note, between, label, view, setViews, views: () => views, aspect, controls, page,
    onView: f => { onView = f; }, onTick: f => ticks.push(f), fresh: () => { shadows = true; }, shake: k => { S.shake = Math.max(S.shake, k); }, clearNote: () => note(''),
    spot: (route, s, out = new THREE.Vector3()) => spot(curveOf({ route }), s, out), length: route => curveOf({ route }).l,
    start() { wait.remove(); panel.append(ways()); S.ready = true; page.ready = true; if (AUTO) { tick(1 / 30); draw(); } else requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); }); } };
  page.stage = stage; return stage;
}
