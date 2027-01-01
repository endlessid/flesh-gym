// The Flesh, round 09: every option as one still picture with one line, one question at a time. Keep, drop, and take the picks away as text.
import { QUESTIONS, STORIES, FITS, COSTS, nameOf, numberOf } from '../09-shared/options.js';
import { markOf, toggleMark, setMark, clearMarks, counts, onMarks } from '../09-shared/marks.js';
import { shell, make, icon, meter } from '../09-shared/shell.js';

const by = id => document.getElementById(id), frame = shell('', [['sets', 'Example sets']]); document.body.prepend(frame.head, frame.side);
const link = (q, id) => `../${q.page}/index.html?${q.param}=${id}${q.more || ''}`, picture = (q, id) => make('img', { src: `../09-shared/pictures/${q.key}-${id}.jpg`, alt: '', loading: 'lazy', width: 420, height: 262 });
const picked = (key, v) => QUESTIONS.find(q => q.key === key).items.filter(i => markOf(key, i.id) === v), full = (key, id) => `${numberOf(key, id)} ${nameOf(key, id)}`;
let painters = [];

// ---------------------------------------------------------------- the picks as text, with a word about parts that do not go together
function text() {
  const out = []; for (const q of QUESTIONS) { const k = picked(q.key, 'keep').map(i => full(q.key, i.id)), d = picked(q.key, 'drop').map(i => full(q.key, i.id)); if (k.length || d.length) out.push([`09${q.key.toUpperCase()} ${q.title}`, k.length ? `  keep: ${k.join('; ')}` : '', d.length ? `  drop: ${d.join('; ')}` : ''].filter(Boolean).join('\n')); }
  const no = [], one = []; for (const f of FITS) for (const a of picked(f.from, 'keep')) for (const b of picked(f.to, 'keep')) { const v = f.table[a.id][b.id]; if (v < 2) (v ? one : no).push(`  ${full(f.from, a.id)} + ${full(f.to, b.id)}`); }
  if (no.length) out.push('Do not fit in the same version:\n' + no.join('\n')); if (one.length) out.push('Fit after one change:\n' + one.join('\n')); return out.join('\n');
}

// ---------------------------------------------------------------- a question, or the example sets
function cards(q) {
  return make('div', { className: 'grid' }, ...q.items.map(i => {
    const sign = (v, word, name) => { const b = make('button', { type: 'button', className: v, title: word, onclick: () => toggleMark(q.key, i.id, v) }, icon(name)); b.setAttribute('aria-label', `${word} ${i.name}`); return b; }, k = sign('keep', 'Keep', 'yes'), d = sign('drop', 'Drop', 'no');
    const pic = make('a', { href: link(q, i.id), className: 'pic', tabIndex: -1 }, picture(q, i.id)); pic.setAttribute('aria-hidden', 'true');
    const card = make('article', { className: 'card' }, pic, make('h2', {}, make('a', { href: link(q, i.id) }, make('b', { textContent: numberOf(q.key, i.id) }), i.name)), make('p', { textContent: i.line }), meter(COSTS.indexOf(i.cost) + 1, i.cost), make('div', { className: 'mark' }, k, d));
    painters.push(() => { const m = markOf(q.key, i.id); card.dataset.v = m; k.setAttribute('aria-pressed', String(m === 'keep')); d.setAttribute('aria-pressed', String(m === 'drop')); }); return card;
  }));
}
function sets() {
  return make('div', {}, ...STORIES.map(s => make('section', { className: 'set' }, make('header', {}, make('h2', { textContent: s.name }), make('button', { type: 'button', textContent: 'Keep all', onclick: () => { for (const q of QUESTIONS) for (const id of s.picks[q.key]) setMark(q.key, id, 'keep'); } })),
    make('div', { className: 'six' }, ...QUESTIONS.map(q => make('a', { href: link(q, s.picks[q.key][0]) }, picture(q, s.picks[q.key][0]), ...s.picks[q.key].flatMap((id, n) => [n ? make('br') : '', make('b', { textContent: `${numberOf(q.key, id)} ` }), nameOf(q.key, id)])))))));
}
const PAGES = [...QUESTIONS.map(q => ({ id: q.key, letter: q.key.toUpperCase(), title: q.title, ask: q.ask, body: () => cards(q) })), { id: 'sets', letter: '', title: 'Example sets', ask: 'Four ways in which parts from all six questions go together.', body: sets }];
function open() {
  const i = Math.max(0, PAGES.findIndex(p => p.id === location.hash.slice(1))), p = PAGES[i], n = PAGES[i + 1]; painters = []; frame.show(p.id, p.title);
  document.querySelector('#main h1').replaceChildren(...(p.letter ? [make('b', { textContent: p.letter })] : []), p.title); document.querySelector('#main .ask').textContent = p.ask; by('body').replaceChildren(p.body());
  by('next').hidden = !n; if (n) { by('next').href = `#${n.id}`; by('next').replaceChildren(`${n.letter} ${n.title}`.trim(), icon('on')); } by('main').scrollTop = 0; refresh();
}
function refresh() {
  for (const f of painters) f(); const { keep, drop } = counts(); by('picks').classList.toggle('none', !keep && !drop); document.querySelector('#picks output').textContent = [keep && `${keep} kept`, drop && `${drop} dropped`].filter(Boolean).join(', '); by('text').value = text();
}

by('clear').onclick = clearMarks;
by('copy').onclick = async () => { const b = by('copy'), t = by('text'); let done = false; try { await navigator.clipboard.writeText(t.value); done = true; } catch { t.hidden = false; t.focus(); t.select(); try { done = document.execCommand('copy'); } catch { done = false; } if (!done) t.scrollIntoView({ block: 'center' }); else t.hidden = true; } if (done) { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy picks'; }, 1600); } };
// the address says which question is open, so that one comes back to it
onMarks(refresh); addEventListener('hashchange', open); open();
