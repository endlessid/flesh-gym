// The Flesh, round 09: "Your picks", the same button and the same sheet on every page. What is kept and dropped, and whether it is saved.
// On the website he can have it saved on GitHub by itself: once for each browser he pastes a key here. Until then 1 button copies it as text.
// Why he chose so is not asked here: he says it in the conversation, and it goes into handoff/picks-09.md.
import { QUESTIONS, numberOf } from './options.js';
import { allMarks, toggleMark, clearMarks, counts, onMarks, store, connect, disconnect } from './marks.js';
import { picked, clashes, talk } from './words.js';
import { makeKey, address } from './github.js';
import { make, icon, price } from './tools.js';

const ROOT = new URL('../', import.meta.url), button = (textContent, className, onclick) => make('button', { type: 'button', className, textContent, onclick });
const STATE = {
  browser: 'Kept in this browser only.', saving: 'Saving…', failed: 'Not saved yet. Nothing is lost, and it tries again by itself.',
  refused: 'GitHub does not take the key. Until there is a new one, picks are kept in this browser only.', saved: { claude: 'Saved. Claude can read them in any conversation.', github: 'Saved on GitHub. Whoever reads the project finds them.' },
};
const WRONG = {
  odd: 'That is not the key. It starts with github_pat_', wide: 'That kind of key can do far too much. Make one with the link above.', other: 'That key belongs to another account.',
  key: 'GitHub does not know this key. Copy it once more, or make a new one.', rights: 'This key may not save here. Was flesh-gym selected?', away: 'GitHub does not answer. Try again in a moment.', gone: 'GitHub does not answer. Try again in a moment.',
};

let sheet = null;
// what he does once in each browser
function setup(done) {
  const field = make('input', { type: 'password', id: 'key', autocomplete: 'off', spellcheck: false, placeholder: 'github_pat_…' }), go = make('button', { type: 'submit', className: 'first', textContent: 'Save' }), wrong = make('p', { className: 'wrong' }); wrong.setAttribute('role', 'alert'); field.setAttribute('aria-label', 'GitHub key');
  const form = make('form', { className: 'setup', hidden: true }, make('p', { textContent: 'Once in each browser, and only for the owner of the project.' }),
    make('ol', {}, make('li', {}, make('a', { href: makeKey, target: '_blank', rel: 'noopener', textContent: 'Make a key on GitHub' })), make('li', {}, 'There: "Only select repositories", then flesh-gym'), make('li', {}, 'Generate the token, copy it, paste it here')),
    make('div', {}, field, go), wrong, make('p', { className: 'small', textContent: 'The key stays in this browser. It can write issues of this project, nothing else.' }));
  form.onsubmit = async e => { e.preventDefault(); wrong.textContent = ''; go.disabled = true; go.textContent = 'Trying…'; const no = await connect(field.value); go.disabled = false; go.textContent = 'Save'; if (no) wrong.textContent = WRONG[no]; else { field.value = ''; done(); } };
  return form;
}
function build() {
  const state = make('p', { className: 'ask' }), body = make('div', { className: 'rows' }), raw = make('textarea', { readOnly: true, hidden: true }), shut = make('button', { type: 'button', className: 'shut', onclick: () => sheet.close() }, icon('no')); shut.setAttribute('aria-label', 'Close'); raw.setAttribute('aria-label', 'Your picks as text');
  let sure = 0; const clear = button('Clear all', 'clear', () => { if (sure) { clearMarks(); sure = 0; } else { sure = 1; setTimeout(() => { sure = 0; paint(); }, 3000); } paint(); });
  const copy = button('Copy picks', '', async () => { const t = talk(allMarks()); let done = false; try { await navigator.clipboard.writeText(t); done = true; } catch { raw.value = t; raw.hidden = false; raw.focus(); raw.select(); try { done = document.execCommand('copy'); } catch { done = false; } if (done) raw.hidden = true; } copy.textContent = done ? 'Copied' : 'Select and copy the text'; setTimeout(() => { copy.textContent = 'Copy picks'; }, 1800); });
  const form = setup(() => { form.hidden = true; paint(); }), start = button('Save to GitHub', 'first', () => { form.hidden = false; paint(); }), cancel = button('Not now', 'quiet', () => { form.hidden = true; paint(); });
  let bye = 0; const leave = button('Forget key', 'quiet', () => { if (bye) { disconnect(); bye = 0; } else { bye = 1; setTimeout(() => { bye = 0; paint(); }, 3000); } paint(); });
  sheet = make('dialog', { id: 'picks', tabIndex: -1, onclick: e => { if (e.target === sheet) sheet.close(); } }, make('header', {}, make('h2', { textContent: 'Your picks' }), clear, shut), state, form, body, raw, make('footer', {}, start, copy, leave, cancel)); document.body.append(sheet);
  function paint() {
    const marks = allMarks(), { keep, drop } = counts(), none = !keep && !drop, github = store.home === 'github', asks = !form.hidden; clear.textContent = sure ? 'Really clear?' : 'Clear all'; leave.textContent = bye ? 'Really forget it?' : 'Forget key';
    clear.hidden = none || asks; copy.hidden = none || asks; body.hidden = asks; cancel.hidden = !asks; start.hidden = asks || store.inside || github; start.textContent = store.where === 'refused' ? 'Use a new key' : 'Save to GitHub'; leave.hidden = asks || !github;
    const s = STATE[store.where], link = github && address(); state.replaceChildren(typeof s === 'string' ? s : s[store.home || 'claude'], ...(link && store.where === 'saved' ? [' ', make('a', { href: link, target: '_blank', rel: 'noopener', textContent: 'Open' })] : [])); state.dataset.where = store.where;
    const line = (q, i, v) => { const off = make('button', { type: 'button', onclick: () => toggleMark(q.key, i.id, v) }, icon('no')); off.setAttribute('aria-label', `Unmark ${i.name}`); return make('li', { className: v }, icon(v === 'keep' ? 'yes' : 'no'), make('a', { href: new URL(`${q.page}/index.html?${q.param}=${i.id}${q.more}`, ROOT) }, make('b', { textContent: numberOf(q.key, i.id) }), i.name), v === 'keep' ? price(i.cost, false) : '', off); };
    const warn = (title, list) => list.length ? [make('section', { className: 'warn' }, make('h3', { textContent: title }), ...list.map(t => make('p', { textContent: t })))] : [];
    body.replaceChildren(...(none ? [make('p', { textContent: 'Nothing yet. Press Keep or Drop on an option.' })] : QUESTIONS.flatMap(q => { const k = picked(marks, q.key, 'keep'), d = picked(marks, q.key, 'drop'); return k.length || d.length ? [make('section', {}, make('h3', { textContent: q.title }), make('ul', {}, ...k.map(i => line(q, i, 'keep')), ...d.map(i => line(q, i, 'drop'))))] : []; })), ...warn('Cannot be in the same version', clashes(marks, 0)), ...warn('Go together after 1 change', clashes(marks, 1)));
  }
  onMarks(paint); paint();
}
// a button that opens the sheet and always says how many, and "!" when something is not saved
export function picksButton(words = 'Your picks') {
  const n = make('output'), b = make('button', { type: 'button', className: 'picks', onclick: () => { if (!sheet) build(); sheet.showModal(); sheet.focus(); } }, icon('list'), make('span', { textContent: words }), n);
  const paint = () => { const { keep, drop } = counts(), bad = store.where === 'failed' || store.where === 'refused'; n.replaceChildren(...(keep ? [make('span', { className: 'keep' }, icon('yes'), String(keep))] : []), ...(drop ? [make('span', { className: 'drop' }, icon('no'), String(drop))] : []), ...(bad ? [make('span', { className: 'bad', title: 'Not saved', textContent: '!' })] : [])); b.setAttribute('aria-label', `${words}: ${keep} kept, ${drop} dropped${bad ? ', not saved' : ''}`); }; onMarks(paint); paint(); return b;
}
