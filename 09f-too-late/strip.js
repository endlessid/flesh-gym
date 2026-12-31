// The Flesh, 09F: the timeline. The shots as pieces, green while she has control, orange while it is taken, and a slider over them.
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const CSS = `
body.page { --free: #5fae9c; --taken: #cf6a3e; }
#foot:has(#strip) { bottom: 12px; } #when:has(#strip) { width: min(860px, 100%); align-items: flex-end; } #strip { flex: 1; min-width: 0; padding: 7px 14px 8px; border-radius: 11px; background: var(--glass); }
#strip .marks { position: relative; height: 18px; font-size: 12px; color: var(--dim); } #strip .marks .at { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
#strip .key { position: absolute; left: 0; top: 0; font-weight: 600; } #strip .key.free { color: var(--free); } #strip .key.taken { color: var(--taken); }
#strip .bar { position: relative; height: 20px; } #strip .segs { position: absolute; left: 0; right: 0; top: 7px; height: 6px; display: flex; gap: 1px; border-radius: 3px; overflow: hidden; opacity: .4; } #strip .segs.past { opacity: 1; pointer-events: none; }
#strip .segs i { flex: 1 1 0; min-width: 0; background: var(--free); } #strip .segs i.taken { background: var(--taken); }
#strip input[type=range] { -webkit-appearance: none; appearance: none; position: absolute; inset: 0; width: 100%; height: 20px; margin: 0; background: transparent; cursor: pointer; touch-action: none; }
#strip input::-webkit-slider-runnable-track { height: 20px; background: transparent; } #strip input::-moz-range-track { height: 20px; background: transparent; }
#strip input::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 20px; border-radius: 2px; background: var(--ink); } #strip input::-moz-range-thumb { width: 4px; height: 20px; border: 0; border-radius: 2px; background: var(--ink); }
#hold { position: absolute; left: 50%; bottom: 92px; transform: translateX(-50%); min-height: 54px; padding: 6px 22px; font-size: 16px; font-weight: 650; background: #2f6f62; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; } #hold.down { background: #5fae9c; color: #0d1512; }
`;
export function createStrip(st, { onSeek, onHold }) {
  document.head.append(make('style', { textContent: CSS }));
  const marks = make('div', { className: 'marks' }), key = make('span', { className: 'key' }), segs = make('div', { className: 'segs' }), past = make('div', { className: 'segs past' }), input = make('input', { type: 'range', min: 0, max: 10, step: 0.01, value: 0 }); input.setAttribute('aria-label', 'Time in the scene');
  document.getElementById('when').append(make('div', { id: 'strip' }, marks, make('div', { className: 'bar' }, segs, past, input))); input.oninput = () => onSeek(+input.value);
  const hold = make('button', { id: 'hold', type: 'button', textContent: 'Hold the door shut', hidden: true }); document.getElementById('stage').append(hold); const press = v => e => { e.preventDefault(); hold.classList.toggle('down', v); onHold(v); if (v) hold.setPointerCapture?.(e.pointerId); }; hold.addEventListener('pointerdown', press(true)); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) hold.addEventListener(k, press(false)); hold.addEventListener('contextmenu', e => e.preventDefault()); hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(true)(e); }); hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') press(false)(e); });
  let long = 10, now = null; const api = {
    hold, el: input,
    fill(shots, total, ticks) { long = total; input.max = total; now = null; for (const s of [segs, past]) s.replaceChildren(...shots.map(q => { const i = make('i', { className: q.who }); i.style.flexGrow = q.len; return i; })); marks.replaceChildren(key, ...ticks.map(([t, text]) => { const s = make('span', { textContent: text, className: 'at' }); s.style.left = `${t / total * 100}%`; return s; })); },
    // who: 'free', 'taken', or nothing when the picture is not a moment of the scene
    show(t, who) { if (document.activeElement !== input || Math.abs(+input.value - t) > 0.02) input.value = t; past.style.clipPath = `inset(0 ${(100 - t / long * 100).toFixed(2)}% 0 0)`; if (who !== now) { now = who; key.textContent = who === 'free' ? 'In control' : who === 'taken' ? 'No control' : ''; key.className = `key ${who}`; } },
  };
  st.controls.time = { set: v => onSeek(+v), get value() { return +input.value; } }; return api;
}
