// The Flesh, round 09: every option as a short series of pictures. Mark what to keep and what to drop, and take the choice away as text.
import { QUESTIONS, STORIES, FITS } from './options.js';

const CFG = { every: 1700 };                          // milliseconds from picture to picture
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }, by = id => document.getElementById(id), KEY = 'flesh-09-choice';
const pic = name => make('img', { src: `../09-shared/pictures/${name}.jpg`, alt: '', loading: 'lazy' }), link = (q, id) => `../${q.page}/index.html?${q.param}=${id}${q.more || ''}`, nameOf = (key, id) => QUESTIONS.find(q => q.key === key).items.find(i => i.id === id).name;
let marks = {}; try { marks = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* no storage here: the marks last as long as the page */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch { /* as above */ } };
const picked = (key, v) => QUESTIONS.find(q => q.key === key).items.filter(i => marks[`${key}/${i.id}`] === v);

// ---------------------------------------------------------------- the choice as text, with a word about parts that do not go together
function text() {
  const out = []; for (const q of QUESTIONS) { const k = picked(q.key, 'keep').map(i => i.name), d = picked(q.key, 'drop').map(i => i.name); if (k.length || d.length) out.push([q.title, k.length ? `  keep: ${k.join(', ')}` : '', d.length ? `  drop: ${d.join(', ')}` : ''].filter(Boolean).join('\n')); }
  const no = [], one = []; for (const f of FITS) for (const a of picked(f.from, 'keep')) for (const b of picked(f.to, 'keep')) { const v = f.table[a.id][b.id]; if (v < 2) (v ? one : no).push(`  ${a.name} + ${b.name}`); }
  if (no.length) out.push('Do not go together as drawn:\n' + no.join('\n')); if (one.length) out.push('Go together after one change:\n' + one.join('\n')); return out.join('\n') || 'Nothing marked yet.';
}
function refresh() { const v = Object.values(marks), k = v.filter(x => x === 'keep').length, d = v.filter(x => x === 'drop').length; by('count').textContent = k || d ? `${k} to keep, ${d} to drop` : 'Nothing marked yet'; by('text').value = text(); save(); }

// ---------------------------------------------------------------- one series of pictures: first, later, last
const reels = [];
function reel(q, i) {
  const n = q.frames.length, box = make('a', { className: 'reel', href: link(q, i.id) }), all = q.frames.map((f, k) => { const o = pic(`${q.key}-${i.id}-${k + 1}`); o.width = 420; o.height = 262; return o; }), tag = make('span', { className: 'when' }); box.setAttribute('aria-label', `Play ${i.name}`); box.append(...all, tag); let at = -1;
  const show = k => { if (k === at) return; at = k; all.forEach((o, j) => o.classList.toggle('on', j === k)); tag.textContent = q.frames[k]; }; show(q.still - 1); reels.push({ n, show, still: q.still - 1 }); return box;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)'); let beat = 0; setInterval(() => { if (document.hidden || calm.matches || by('hold').getAttribute('aria-pressed') === 'true') return; beat++; for (const r of reels) r.show(beat % r.n); }, CFG.every);
by('hold').onclick = () => { const b = by('hold'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Run the pictures' : 'Hold the pictures'; if (on) for (const r of reels) r.show(r.still); };

// ---------------------------------------------------------------- the six questions
const painters = {};
for (const q of QUESTIONS) {
  const grid = make('div', { className: 'grid' });
  for (const i of q.items) {
    const key = `${q.key}/${i.id}`, card = make('article', { className: 'card' }), keep = make('button', { type: 'button', textContent: 'Keep', className: 'k' }), drop = make('button', { type: 'button', textContent: 'Drop', className: 'd' }), play = make('a', { href: link(q, i.id), textContent: 'Play' });
    const paint = () => { card.dataset.v = marks[key] || ''; keep.setAttribute('aria-pressed', String(marks[key] === 'keep')); drop.setAttribute('aria-pressed', String(marks[key] === 'drop')); };
    const set = v => { if (marks[key] === v) delete marks[key]; else marks[key] = v; paint(); refresh(); }; painters[key] = paint; keep.onclick = () => set('keep'); drop.onclick = () => set('drop'); keep.setAttribute('aria-label', `Keep ${i.name}`); drop.setAttribute('aria-label', `Drop ${i.name}`); play.setAttribute('aria-label', `Play ${i.name}`);
    card.append(reel(q, i), make('div', { className: 't' }, make('b', { textContent: i.name }), make('span', { textContent: i.line }), make('span', { className: 'cost', textContent: i.cost })), make('div', { className: 'do' }, keep, drop, play)); paint(); grid.append(card);
  }
  by('list').append(make('section', { id: q.key }, make('h2', { textContent: q.title }), make('p', { className: 'ask', textContent: q.ask }), grid));
}

// ---------------------------------------------------------------- the four examples: one picture from every page, and a button that marks all their parts
for (const s of STORIES) {
  const six = make('div', { className: 'six' }), names = [];
  for (const q of QUESTIONS) { const ids = s.picks[q.key], items = ids.map(id => nameOf(q.key, id)); six.append(make('a', { href: link(q, ids[0]) }, Object.assign(pic(`${q.key}-${ids[0]}`), { width: 560, height: 350 }), make('span', { textContent: `${q.key.toUpperCase()} · ${items.join(', ')}` }))); names.push(...ids.map(id => `${q.key}/${id}`)); }
  const all = make('button', { type: 'button', textContent: 'Keep all its parts' }); all.onclick = () => { for (const k of names) { marks[k] = 'keep'; painters[k](); } refresh(); all.textContent = 'Marked'; setTimeout(() => { all.textContent = 'Keep all its parts'; }, 1500); };
  by('stories').append(make('article', { className: 'story' }, make('h3', { textContent: s.name }), make('p', { textContent: s.line }), make('p', { className: 'ask', textContent: s.risk }), six, all));
}
by('clear').onclick = () => { marks = {}; for (const f of Object.values(painters)) f(); refresh(); };
by('copy').onclick = async () => { const b = by('copy'), t = by('text'); let done = false; try { await navigator.clipboard.writeText(t.value); done = true; } catch { t.focus(); t.select(); try { done = document.execCommand('copy'); } catch { done = false; } } b.textContent = done ? 'Copied' : 'Select the text below'; if (!done) t.scrollIntoView({ block: 'center' }); setTimeout(() => { b.textContent = 'Copy my choice'; }, 1800); };
refresh();
