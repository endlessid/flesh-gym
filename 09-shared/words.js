// The Flesh, round 09: his picks as plain text, for a conversation and for GitHub. `marks` is { 'a/roof': 'keep' | 'drop' }.
import { QUESTIONS, FITS, PRICES, numberOf, nameOf } from './options.js';
const full = (key, id) => `${numberOf(key, id)} ${nameOf(key, id)}`;
export const picked = (marks, key, v) => QUESTIONS.find(q => q.key === key).items.filter(i => marks[`${key}/${i.id}`] === v);
// what does not go together. 0: not at all, 1: after one change
export const clashes = (marks, level) => FITS.flatMap(f => picked(marks, f.from, 'keep').flatMap(a => picked(marks, f.to, 'keep').filter(b => f.table[a.id][b.id] === level).map(b => `${full(f.from, a.id)} + ${full(f.to, b.id)}`)));
const MEANS = '"Keep" means take it further, "drop" is final. Whatever is not listed is undecided.';
function list(marks) {
  const out = []; for (const q of QUESTIONS) { const k = picked(marks, q.key, 'keep'), d = picked(marks, q.key, 'drop'); if (k.length || d.length) out.push('', `${q.key.toUpperCase()} ${q.title}`, ...k.map(i => `- keep ${full(q.key, i.id)} (${PRICES[i.cost - 1].toLowerCase()} to build)`), ...d.map(i => `- drop ${full(q.key, i.id)}`)); }
  const no = clashes(marks, 0), one = clashes(marks, 1); if (no.length) out.push('', 'Cannot be in the same version:', ...no.map(t => `- ${t}`)); if (one.length) out.push('', 'Go together after 1 change:', ...one.map(t => `- ${t}`)); return out;
}
// to paste into a conversation
export const talk = marks => ['The Flesh, round 09: my picks', 'Project: github.com/endlessid/flesh-gym. Read CLAUDE.md, HISTORY.md and handoff/picks-09.md first.', MEANS, 'I tell you why in this conversation. Write the picks and the reasons into handoff/picks-09.md.', ...list(marks)].join('\n');
// what stands in the issue on GitHub. The last line is for the page itself: it reads the picks back from there
export const note = marks => ['What the designer has picked in round 09. His page writes this by itself: do not edit it by hand, the next pick replaces it.', '', MEANS, ...(Object.keys(marks).length ? list(marks) : ['', 'Nothing picked yet.']), '', 'Why he chose so stands in `handoff/picks-09.md`. Where it is missing there, ask him in the conversation.', '', `<!-- picks ${JSON.stringify(marks)} -->`].join('\n');
// the way back. null: there is nothing in it that this page has written
export function fromNote(body) {
  const m = /<!-- picks (\{.*\}) -->/.exec(body || ''); if (!m) return null; let all; try { all = JSON.parse(m[1]); } catch { return null; }
  const out = {}; for (const q of QUESTIONS) for (const i of q.items) { const k = `${q.key}/${i.id}`, v = all[k]; if (v === 'keep' || v === 'drop') out[k] = v; } return out;
}
