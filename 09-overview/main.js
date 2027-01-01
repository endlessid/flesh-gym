// The Flesh, round 09: every option as one still picture with one line, one question at a time. And all of them from cheap to expensive.
import { QUESTIONS, STORIES, BASE, PRICES, nameOf, numberOf } from '../09-shared/options.js';
import { markOf, toggleMark, setMark, onMarks } from '../09-shared/marks.js';
import { shell } from '../09-shared/shell.js';
import { make, icon, price } from '../09-shared/tools.js';

const by = id => document.getElementById(id), frame = shell('', [['sets', 'Example sets']]); document.body.prepend(frame.head, frame.side);
const link = (q, id) => `../${q.page}/index.html?${q.param}=${id}${q.more || ''}`, picture = (q, id) => make('img', { src: `../09-shared/pictures/${q.key}-${id}.jpg`, alt: '', loading: 'lazy', width: 420, height: 262 });
let painters = [];

// ---------------------------------------------------------------- a question, or the example sets
function cards(q) {
  return make('div', { className: 'grid' }, ...q.items.map(i => {
    const sign = (v, word, name) => { const b = make('button', { type: 'button', className: v, title: word, onclick: () => toggleMark(q.key, i.id, v) }, icon(name)); b.setAttribute('aria-label', `${word} ${i.name}`); return b; }, k = sign('keep', 'Keep', 'yes'), d = sign('drop', 'Drop', 'no');
    const pic = make('a', { href: link(q, i.id), className: 'pic', tabIndex: -1 }, picture(q, i.id)); pic.setAttribute('aria-hidden', 'true');
    const card = make('article', { className: 'card' }, pic, make('h2', {}, make('a', { href: link(q, i.id) }, make('b', { textContent: numberOf(q.key, i.id) }), i.name)), make('p', { textContent: i.line }), price(i.cost), make('div', { className: 'mark' }, k, d));
    painters.push(() => { const m = markOf(q.key, i.id); card.dataset.v = m; k.setAttribute('aria-pressed', String(m === 'keep')); d.setAttribute('aria-pressed', String(m === 'drop')); }); return card;
  }));
}
function sets() {
  return make('div', {}, ...STORIES.map(s => make('section', { className: 'set' }, make('header', {}, make('h2', { textContent: s.name }), make('button', { type: 'button', textContent: 'Keep all', onclick: () => { for (const q of QUESTIONS) for (const id of s.picks[q.key]) setMark(q.key, id, 'keep'); } })),
    make('div', { className: 'six' }, ...QUESTIONS.map(q => make('a', { href: link(q, s.picks[q.key][0]) }, picture(q, s.picks[q.key][0]), ...s.picks[q.key].flatMap((id, n) => [n ? make('br') : '', make('b', { textContent: `${numberOf(q.key, id)} ` }), nameOf(q.key, id)])))))));
}
const tag = (i, ...first) => [...first, price(i.cost, false), make('em', { textContent: PRICES[i.cost - 1] })];
function budget() {
  return make('div', { className: 'lists' }, ...QUESTIONS.map(q => make('section', {}, make('h2', {}, make('b', { textContent: q.key.toUpperCase() }), q.title), ...[...q.items].sort((a, b) => a.cost - b.cost).map(i => {
    const name = make('span', {}, i.name); painters.push(() => { const m = markOf(q.key, i.id); name.querySelector('svg')?.remove(); if (m) name.append(icon(m === 'keep' ? 'yes' : 'no')); });
    return make('a', { className: 'tag', href: link(q, i.id), title: i.why }, ...tag(i, make('b', { textContent: numberOf(q.key, i.id) }), name)); }))),
    make('section', { className: 'base' }, make('h2', { textContent: 'Every version needs these as well' }), ...BASE.map(b => make('div', { className: 'tag' }, ...tag(b, make('span', { textContent: b.name }))))));
}
const PAGES = [...QUESTIONS.map(q => ({ id: q.key, letter: q.key.toUpperCase(), title: q.title, ask: q.ask, body: () => cards(q) })), { id: 'sets', letter: '', title: 'Example sets', ask: '4 ways in which parts from all 6 questions go together.', body: sets }, { id: 'budget', letter: '', title: 'Budget', ask: 'What it costs to build, from $ very cheap to $$$$$ very expensive. Rough guesses, good for comparing.', body: budget }];
function open() {
  const i = Math.max(0, PAGES.findIndex(p => p.id === location.hash.slice(1))), p = PAGES[i], n = p.id === 'budget' ? null : PAGES[i + 1]; painters = []; frame.show(p.id, p.title);
  document.querySelector('#main h1').replaceChildren(...(p.letter ? [make('b', { textContent: p.letter })] : []), p.title); document.querySelector('#main .ask').textContent = p.ask; by('body').replaceChildren(p.body());
  by('next').hidden = !n; if (n) { by('next').href = `#${n.id}`; by('next').replaceChildren(`${n.letter} ${n.title}`.trim(), icon('on')); } by('main').scrollTop = 0; refresh();
}
const refresh = () => { for (const f of painters) f(); };
// the address says which question is open, so that one comes back to it
onMarks(refresh); addEventListener('hashchange', open); open();
