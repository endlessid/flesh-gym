// The Flesh, 09F: the timeline. The shots as pieces, one colour while the player has control, another while it is taken, and a slider over them.
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const CSS = `
body.page { --free: #93a88a; --taken: #d2702f; }
#strip { flex: 1; min-width: 0; } #when:has(#strip) { height: 76px; } body.page:has(#strip) { grid-template-rows: 48px minmax(0, 1fr) 76px 156px; } @media (max-width: 1100px) { body.page:has(#strip) { grid-template-rows: 48px minmax(0, 1fr) 76px 196px; } }
#strip .key { display: flex; align-items: center; gap: 7px; height: 20px; font-size: var(--small); font-weight: 600; color: var(--ink); } #strip .key::before { content: ""; width: 8px; height: 8px; border-radius: 2px; background: var(--free); } #strip .key.taken::before { background: var(--taken); } #strip .key:empty { visibility: hidden; }
#strip .marks { position: relative; height: 18px; font-size: var(--small); color: var(--quiet); } #strip .marks span { position: absolute; top: 0; white-space: nowrap; padding-left: 5px; border-left: 1px solid var(--quiet); line-height: 14px; } #strip .marks span:first-child { transform: translateX(-100%); padding: 0 5px 0 0; border: 0; border-right: 1px solid var(--quiet); }
#strip .bar { position: relative; height: 20px; } #strip .segs { position: absolute; left: 0; right: 0; top: 6px; height: 8px; display: flex; gap: 2px; overflow: hidden; opacity: .38; } #strip .segs.past { opacity: 1; pointer-events: none; }
#strip .segs i { flex: 1 1 0; min-width: 0; background: var(--free); border-radius: 1px; } #strip .segs i.taken { background: var(--taken); }
#strip input[type=range] { -webkit-appearance: none; appearance: none; position: absolute; inset: 0; width: 100%; height: 20px; margin: 0; background: transparent; cursor: pointer; touch-action: none; }
#strip input::-webkit-slider-runnable-track { height: 20px; background: transparent; } #strip input::-moz-range-track { height: 20px; background: transparent; }
#strip input::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 20px; border-radius: 2px; background: var(--ink); } #strip input::-moz-range-thumb { width: 4px; height: 20px; border: 0; border-radius: 2px; background: var(--ink); }
#hold { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); min-height: 54px; padding: 6px 24px; border-radius: var(--corner); font-size: 16px; font-weight: 600; color: var(--on-go); background: var(--go); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; } #hold.down { background: var(--ink); color: #111; }
@media (max-aspect-ratio: 1/1), (max-width: 800px) and (min-height: 501px) { body.page:has(#strip) { grid-template-rows: auto 44px clamp(230px, 41dvh, 620px) 76px minmax(0, 1fr); } }
`;
export function createStrip(st, { onSeek, onHold }) {
  document.head.append(make('style', { textContent: CSS }));
  const marks = make('div', { className: 'marks' }), key = make('div', { className: 'key' }), segs = make('div', { className: 'segs' }), past = make('div', { className: 'segs past' }), input = make('input', { type: 'range', min: 0, max: 10, step: 0.01, value: 0 }); input.setAttribute('aria-label', 'Time in the scene');
  document.getElementById('when').append(make('div', { id: 'strip' }, key, make('div', { className: 'bar' }, segs, past, input), marks)); input.oninput = () => onSeek(+input.value);
  const hold = make('button', { id: 'hold', type: 'button', textContent: 'Hold the door shut', hidden: true }); document.getElementById('stage').append(hold); const press = v => e => { e.preventDefault(); hold.classList.toggle('down', v); onHold(v); if (v) hold.setPointerCapture?.(e.pointerId); }; hold.addEventListener('pointerdown', press(true)); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) hold.addEventListener(k, press(false)); hold.addEventListener('contextmenu', e => e.preventDefault()); hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(true)(e); }); hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') press(false)(e); });
  let long = 10, now = null; const api = {
    hold, el: input,
    fill(shots, total, ticks) { long = total; input.max = total; now = null; for (const s of [segs, past]) s.replaceChildren(...shots.map(q => { const i = make('i', { className: q.who }); i.style.flexGrow = q.len; return i; })); marks.replaceChildren(...ticks.map(([t, text]) => { const s = make('span', { textContent: text }); s.style.left = `${t / total * 100}%`; return s; })); },
    // who: 'free', 'taken', or nothing when the picture is not a moment of the scene
    show(t, who) { if (document.activeElement !== input || Math.abs(+input.value - t) > 0.02) input.value = t; past.style.clipPath = `inset(0 ${(100 - t / long * 100).toFixed(2)}% 0 0)`; if (who !== now) { now = who; key.textContent = who === 'free' ? 'Player in control' : who === 'taken' ? 'Scene takes over' : ''; key.className = `key ${who}`; } },
  };
  st.controls.time = { set: v => onSeek(+v), get value() { return +input.value; } }; return api;
}
