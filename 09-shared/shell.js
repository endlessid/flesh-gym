// The Flesh, round 09: what stands round the picture on every page of the round. On a wide screen a column on the left with the six questions, the open one
// unfolded into its options. On a phone one line at the top, and a tap on it shows the same six questions.
// The way through the round always stays in the same place and keeps quiet; the picture and the option's name are what stands out.
import { QUESTIONS } from './options.js';
import { markOf, onMarks } from './marks.js';
import { make, icon } from './tools.js';
import { picksButton } from './picks.js';

export const narrow = matchMedia('(max-aspect-ratio: 1/1), (max-width: 800px) and (min-height: 501px)');
// current: the letter of the open question. extra: more lines below the six, for the page that compares; there the lines stay on the page (#a) instead of
// opening another one, and show(id) says which is open. Returns the two pieces and the place where the options go
export function shell(current, extra) {
  const counts = [], rows = [], everything = [], slot = make('div', { id: 'slot' }), open = QUESTIONS.find(q => q.key === current);
  const links = inside => QUESTIONS.flatMap(q => {
    const n = make('output'), a = make('a', { href: extra ? `#${q.key}` : `../${q.page}/index.html`, className: 'q' }, make('b', { textContent: q.key.toUpperCase() }), make('span', { textContent: q.title }), n); counts.push([q, n]); rows.push([q.key, a]);
    if (q === open) a.setAttribute('aria-current', 'page'); return q === open && inside ? [a, make('p', { className: 'ask', textContent: q.ask }), slot] : [a];
  }).concat((extra || []).map(([id, title]) => { const a = make('a', { href: `#${id}`, className: 'q' }, make('b'), make('span', { textContent: title })); rows.push([id, a]); return a; }));
  const all = () => { const a = make('a', { href: extra ? '#a' : `../09-overview/index.html#${current}`, className: 'q all' }, icon('grid'), make('span', { textContent: `Compare all ${QUESTIONS.reduce((n, q) => n + q.items.length, 0)}` })); if (extra) everything.push(a); return a; }, home = () => make('a', { href: '../index.html', className: 'home' }, icon('back'), make('em', { textContent: 'The Flesh' }), make('span', { textContent: 'All rounds' }));
  const cost = () => { const a = make('a', { href: extra ? '#budget' : '../09-overview/index.html#budget', className: 'q' }, icon('money'), make('span', { textContent: 'Budget' })); rows.push(['budget', a]); return a; };
  const side = make('nav', { id: 'side' }, home(), make('div', { className: 'whole' }, all(), cost(), picksButton()), ...links(true)); side.setAttribute('aria-label', 'Round 09');
  const letter = make('b', { textContent: open ? open.key.toUpperCase() : '' }), called = make('span', { textContent: open ? open.title : '' }), where = make('button', { id: 'where', type: 'button' }, letter, called, icon('down')), menu = make('nav', { id: 'menu', hidden: true }, ...links(false), make('div', { className: 'whole' }, all(), cost()), home()); menu.setAttribute('aria-label', 'Round 09'); where.setAttribute('aria-expanded', 'false'); where.setAttribute('aria-controls', 'menu');
  const fold = v => { menu.hidden = !v; where.setAttribute('aria-expanded', String(v)); }; where.onclick = () => fold(menu.hidden); addEventListener('pointerdown', e => { if (!menu.hidden && !head.contains(e.target)) fold(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { fold(false); where.focus(); } });
  const head = make('header', { id: 'head' }, where, picksButton('Picks'), menu);
  const paint = () => { for (const [q, n] of counts) { const k = q.items.filter(i => markOf(q.key, i.id) === 'keep').length; n.replaceChildren(...(k ? [icon('yes'), String(k)] : [])); n.title = k ? `${k} kept` : ''; } }; onMarks(paint); paint();
  const show = (id, title) => { for (const [k, a] of rows) if (k === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); for (const a of everything) if (id === 'budget') a.removeAttribute('aria-current'); else a.setAttribute('aria-current', 'page'); letter.textContent = QUESTIONS.some(q => q.key === id) ? id.toUpperCase() : ''; called.textContent = title; fold(false); };
  return { side, head, slot, show };
}
