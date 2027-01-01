// The Flesh, round 09: what he keeps and what he drops, the same on every page of the round.
// It is always kept in the browser. Where the page runs inside Claude it is saved in the page's own small database as well, without a press of a button:
// collection `picks-09`, one entry for each option he has marked. Any later conversation can read it there. On every other server it stays in the browser
// until he copies it (picks.js).
import { numberOf, nameOf, question } from './options.js';
const KEY = 'flesh-09-choice', WAIT = 'flesh-09-unsaved', MET = 'flesh-09-met', HOME = 'picks-09', hear = new Set();
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* no storage here: the marks last as long as the page */ } };
let marks = read(KEY), waiting = read(WAIT), rows = null, busy = false;
// where: 'browser', 'saving', 'saved' or 'failed'
export const store = { where: 'browser' };
const tell = () => { for (const f of hear) f(); }, place = k => k.replace('/', '-'), back = id => `${id[0]}/${id.slice(2)}`;

export const markOf = (key, id) => marks[`${key}/${id}`] || '';
function put(k, v) { if (v) marks[k] = v; else delete marks[k]; waiting[k] = v || ''; write(KEY, marks); write(WAIT, waiting); send(); tell(); }
export function toggleMark(key, id, v) { const k = `${key}/${id}`; put(k, marks[k] === v ? '' : v); return markOf(key, id); }
export const setMark = (key, id, v) => put(`${key}/${id}`, v);
export function clearMarks() { for (const k of Object.keys(marks)) put(k, ''); }
export const counts = () => { const v = Object.values(marks); return { keep: v.filter(x => x === 'keep').length, drop: v.filter(x => x === 'drop').length }; };
// called on every change, also when another page of the round or another device has made it
export const onMarks = f => { hear.add(f); };
{ const again = () => { marks = read(KEY); waiting = read(WAIT); tell(); send(); }; addEventListener('storage', e => { if (e.key === KEY) again(); }); addEventListener('pageshow', e => { if (e.persisted) again(); }); }

// ---------------------------------------------------------------- the database, where there is one
const entry = (k, mark) => { const [q, id] = k.split('/'); return { mark, option: numberOf(q, id), name: nameOf(q, id), question: question(q).title }; };
async function send() {
  if (!rows || busy) return; busy = true;
  while (Object.keys(waiting).length) {
    const k = Object.keys(waiting)[0], v = waiting[k]; if (store.where !== 'saving') { store.where = 'saving'; tell(); }
    try { const row = rows.doc(place(k)); await (v ? row.set(entry(k, v)) : row.delete()); if (waiting[k] === v) delete waiting[k]; write(WAIT, waiting); }
    catch { store.where = 'failed'; busy = false; tell(); setTimeout(send, 15000); return; }
  }
  busy = false; store.where = 'saved'; tell();
}
(async () => {
  let db = null; try { db = await window.claude?.use?.('db'); } catch { /* not here */ } if (!db) return; rows = db.collection(HOME);
  rows.onSnapshot(snap => {
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    // the first time this browser meets the database: what was marked before goes in
    if (!read(MET).yes) { write(MET, { yes: 1 }); if (snap.empty) for (const [k, v] of Object.entries(marks)) waiting[k] = v; write(WAIT, waiting); }
    marks = Object.fromEntries(snap.docs.map(d => [back(d.id), d.data().mark])); for (const [k, v] of Object.entries(waiting)) if (v) marks[k] = v; else delete marks[k];
    write(KEY, marks); if (store.where !== 'failed') store.where = 'saved'; tell(); send();
  }, () => { rows = null; store.where = 'failed'; tell(); });
})();
