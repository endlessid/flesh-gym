// The Flesh, round 09: every option as one still picture, one question open at a time. Keep, drop, and take the picks away as text.
import { QUESTIONS, STORIES, FITS, nameOf } from '../09-shared/options.js';
import { markOf, toggleMark, setMark, clearMarks, counts, onMarks } from '../09-shared/marks.js';

const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }, by = id => document.getElementById(id);
const link = (q, id) => `../${q.page}/index.html?${q.param}=${id}${q.more || ''}`, picture = (q, id) => make('img', { src: `../09-shared/pictures/${q.key}-${id}.jpg`, alt: '', loading: 'lazy', width: 420, height: 262 });
const picked = (key, v) => QUESTIONS.find(q => q.key === key).items.filter(i => markOf(key, i.id) === v), painters = [];

// ---------------------------------------------------------------- the picks as text, with a word about parts that do not go together
function text() {
  const out = []; for (const q of QUESTIONS) { const k = picked(q.key, 'keep').map(i => i.name), d = picked(q.key, 'drop').map(i => i.name); if (k.length || d.length) out.push([`09${q.key.toUpperCase()} ${q.title}`, k.length ? `  keep: ${k.join('; ')}` : '', d.length ? `  drop: ${d.join('; ')}` : ''].filter(Boolean).join('\n')); }
  const no = [], one = []; for (const f of FITS) for (const a of picked(f.from, 'keep')) for (const b of picked(f.to, 'keep')) { const v = f.table[a.id][b.id]; if (v < 2) (v ? one : no).push(`  ${a.name} + ${b.name}`); }
  if (no.length) out.push('Do not fit in the same version:\n' + no.join('\n')); if (one.length) out.push('Fit after one change:\n' + one.join('\n')); return out.join('\n');
}
function refresh() { for (const f of painters) f(); const { keep, drop } = counts(); by('bar').hidden = !keep && !drop; by('count').textContent = [keep && `${keep} kept`, drop && `${drop} dropped`].filter(Boolean).join(', '); by('text').value = text(); }

// ---------------------------------------------------------------- one line for every question; opening one shuts the others
const fold = (title, body, id) => { const n = make('span', { className: 'n' }), d = make('details', { name: 'q', id }, make('summary', {}, title, n), body); by('list').append(d); return n; };
for (const q of QUESTIONS) {
  const grid = make('div', { className: 'grid' }), n = fold(q.title, grid, q.key);
  for (const i of q.items) {
    const button = (v, sign, cls, word) => { const b = make('button', { type: 'button', textContent: sign, className: cls, title: word }); b.setAttribute('aria-label', `${word} ${i.name}`); b.onclick = () => { toggleMark(q.key, i.id, v); refresh(); }; return b; };
    const k = button('keep', '✓', 'k', 'Keep'), d = button('drop', '✕', 'd', 'Drop'), pic = make('a', { href: link(q, i.id), tabIndex: -1 }, picture(q, i.id)); pic.setAttribute('aria-hidden', 'true');
    const card = make('div', { className: 'card' }, pic, make('a', { href: link(q, i.id), textContent: i.name }), make('div', { className: 'pick' }, k, d)); grid.append(card);
    painters.push(() => { const m = markOf(q.key, i.id); card.dataset.v = m; k.setAttribute('aria-pressed', String(m === 'keep')); d.setAttribute('aria-pressed', String(m === 'drop')); });
  }
  painters.push(() => { const k = picked(q.key, 'keep').length; n.textContent = k ? `${k} kept` : q.items.length; n.classList.toggle('some', !!k); });
}
{ const box = make('div'); fold('Example sets', box, 'sets').textContent = STORIES.length;
  for (const s of STORIES) { const all = make('button', { type: 'button', textContent: 'Keep all' }); all.onclick = () => { for (const q of QUESTIONS) for (const id of s.picks[q.key]) setMark(q.key, id, 'keep'); refresh(); };
    box.append(make('div', { className: 'set' }, make('span', { textContent: s.name }), all, make('div', { className: 'six' }, ...QUESTIONS.map(q => { const id = s.picks[q.key][0], names = s.picks[q.key].map(x => nameOf(q.key, x)).join(', '), a = make('a', { href: link(q, id), title: names }, picture(q, id)); a.setAttribute('aria-label', names); return a; })))); } }

by('clear').onclick = () => { clearMarks(); refresh(); };
by('copy').onclick = async () => { const b = by('copy'), t = by('text'); let done = false; try { await navigator.clipboard.writeText(t.value); done = true; } catch { t.hidden = false; t.focus(); t.select(); try { done = document.execCommand('copy'); } catch { done = false; } if (!done) t.scrollIntoView({ block: 'center' }); else t.hidden = true; } if (done) { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy picks'; }, 1600); } };
// come back to the question one was looking at
{ const at = QUESTIONS.find(q => q.key === location.hash.slice(1)); if (at) by(at.key).open = true; for (const d of document.querySelectorAll('details')) d.addEventListener('toggle', () => { if (d.open) history.replaceState(null, '', `#${d.id}`); }); }
onMarks(refresh); refresh();
