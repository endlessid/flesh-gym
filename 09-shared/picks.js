// The Flesh, round 09: "Your picks", the same button and the same sheet on every page. What is kept and dropped,
// whether it is saved, and 1 button to take it along as text. Why he chose so is not asked here: he says it in the conversation, and it goes into handoff/picks-09.md.
import { QUESTIONS, FITS, costOf, numberOf, nameOf } from './options.js';
import { markOf, toggleMark, clearMarks, counts, onMarks, store } from './marks.js';
import { make, icon } from './tools.js';

const ROOT = new URL('../', import.meta.url);
const full = (key, id) => `${numberOf(key, id)} ${nameOf(key, id)}`, picked = (key, v) => QUESTIONS.find(q => q.key === key).items.filter(i => markOf(key, i.id) === v);
// what does not go together. 0: not at all, 1: after one change
const clashes = level => FITS.flatMap(f => picked(f.from, 'keep').flatMap(a => picked(f.to, 'keep').filter(b => f.table[a.id][b.id] === level).map(b => `${full(f.from, a.id)} + ${full(f.to, b.id)}`)));
// everything another conversation needs, in plain words
export function text() {
  const out = ['The Flesh, round 09: my picks', 'Project: github.com/endlessid/flesh-gym. Read CLAUDE.md, HISTORY.md and handoff/picks-09.md first.', '"Keep" means take it further, "drop" is final. Whatever is not listed is undecided.', 'I tell you why in this conversation. Write the picks and the reasons into handoff/picks-09.md.', ''];
  for (const q of QUESTIONS) { const k = picked(q.key, 'keep'), d = picked(q.key, 'drop'); if (k.length || d.length) out.push(`${q.key.toUpperCase()} ${q.title}`, ...k.map(i => `  keep  ${full(q.key, i.id)} (about ${costOf(i)} days)`), ...d.map(i => `  drop  ${full(q.key, i.id)}`)); }
  const no = clashes(0), one = clashes(1); if (no.length) out.push('', 'Cannot be in the same version:', ...no.map(t => `  ${t}`)); if (one.length) out.push('', 'Go together after 1 change:', ...one.map(t => `  ${t}`)); return out.join('\n');
}

let sheet = null;
function build() {
  const state = make('p', { className: 'ask' }), body = make('div', { className: 'rows' }), copy = make('button', { type: 'button', className: 'first' }), clear = make('button', { type: 'button', className: 'clear', textContent: 'Clear all' }), shut = make('button', { type: 'button', className: 'shut' }, icon('no')), raw = make('textarea', { readOnly: true, hidden: true });
  shut.setAttribute('aria-label', 'Close'); raw.setAttribute('aria-label', 'Your picks as text'); sheet = make('dialog', { id: 'picks', tabIndex: -1 }, make('header', {}, make('h2', { textContent: 'Your picks' }), clear, shut), state, body, raw, make('footer', {}, copy)); document.body.append(sheet);
  shut.onclick = () => sheet.close(); sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
  let sure = 0; clear.onclick = () => { if (sure) { clearMarks(); sure = 0; } else { sure = 1; setTimeout(() => { sure = 0; paint(); }, 3000); } paint(); };
  copy.onclick = async () => { const t = text(); let done = false; try { await navigator.clipboard.writeText(t); done = true; } catch { raw.value = t; raw.hidden = false; raw.focus(); raw.select(); try { done = document.execCommand('copy'); } catch { done = false; } if (done) raw.hidden = true; } copy.textContent = done ? 'Copied' : 'Select and copy the text'; setTimeout(() => { copy.textContent = 'Copy picks'; }, 1800); };
  function paint() {
    const { keep, drop } = counts(), none = !keep && !drop; copy.textContent = 'Copy picks'; clear.textContent = sure ? 'Really clear?' : 'Clear all'; copy.hidden = clear.hidden = none;
    state.textContent = { browser: 'Kept in this browser. Copy them and paste them into a conversation.', saving: 'Saving…', saved: 'Saved. Claude can read them in any conversation.', failed: 'Not saved yet. They are kept in this browser, and it tries again.' }[store.where]; state.dataset.where = store.where;
    const line = (q, i, v) => { const off = make('button', { type: 'button', onclick: () => toggleMark(q.key, i.id, v) }, icon('no')); off.setAttribute('aria-label', `Unmark ${i.name}`); return make('li', { className: v }, icon(v === 'keep' ? 'yes' : 'no'), make('a', { href: new URL(`${q.page}/index.html?${q.param}=${i.id}${q.more}`, ROOT) }, make('b', { textContent: numberOf(q.key, i.id) }), i.name), make('span', { textContent: v === 'keep' ? `~${costOf(i)} days` : '' }), off); };
    const warn = (title, list) => list.length ? [make('section', { className: 'warn' }, make('h3', { textContent: title }), ...list.map(t => make('p', { textContent: t })))] : [];
    body.replaceChildren(...(none ? [make('p', { textContent: 'Nothing yet. Press Keep or Drop on an option.' })] : QUESTIONS.flatMap(q => { const k = picked(q.key, 'keep'), d = picked(q.key, 'drop'); return k.length || d.length ? [make('section', {}, make('h3', { textContent: q.title }), make('ul', {}, ...k.map(i => line(q, i, 'keep')), ...d.map(i => line(q, i, 'drop'))))] : []; })), ...warn('Cannot be in the same version', clashes(0)), ...warn('Go together after 1 change', clashes(1)));
  }
  onMarks(paint); paint();
}
// a button that opens the sheet and always says how many
export function picksButton(words = 'Your picks') {
  const n = make('output'), b = make('button', { type: 'button', className: 'picks', onclick: () => { if (!sheet) build(); sheet.showModal(); sheet.focus(); } }, icon('list'), make('span', { textContent: words }), n);
  const paint = () => { const { keep, drop } = counts(); n.replaceChildren(...(keep ? [make('span', { className: 'keep' }, icon('yes'), String(keep))] : []), ...(drop ? [make('span', { className: 'drop' }, icon('no'), String(drop))] : [])); b.setAttribute('aria-label', `${words}: ${keep} kept, ${drop} dropped`); }; onMarks(paint); paint(); return b;
}
