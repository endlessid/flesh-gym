// The Flesh, round 09: what he keeps and what he drops, the same on every page of the round.
// It is always kept in the browser. Beyond that it has 1 home, and goes there by itself:
//   inside Claude   the page's own small database, collection `picks-09`, one entry for each option he has marked
//   on the website  1 issue of the project on GitHub, once he has given this browser a key (github.js)
// Without a key it stays in the browser until he copies it (picks.js).
import { numberOf, nameOf, question } from './options.js';
import * as hub from './github.js';
const KEY = 'flesh-09-choice', WAIT = 'flesh-09-unsaved', MET = 'flesh-09-met', HOME = 'picks-09', hear = new Set(), inside = !!window.claude;
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* no storage here: the marks last as long as the page */ } };
let marks = read(KEY), waiting = read(WAIT), rows = null, busy = false;
// where: 'browser', 'saving', 'saved', 'failed' or 'refused' (GitHub does not take the key any more). home: 'claude', 'github' or ''
export const store = { where: !inside && hub.lost() ? 'refused' : 'browser', home: !inside && hub.connected() ? 'github' : '', inside };
const tell = () => { for (const f of hear) f(); }, say = where => { if (store.where !== where) { store.where = where; tell(); } }, place = k => k.replace('/', '-'), back = id => `${id[0]}/${id.slice(2)}`;
const some = o => Object.keys(o).length > 0, lay = (top, under) => { const o = { ...under }; for (const [k, v] of Object.entries(top)) if (v) o[k] = v; else delete o[k]; return o; };

export const markOf = (key, id) => marks[`${key}/${id}`] || '', allMarks = () => marks;
function put(k, v) { if (v) marks[k] = v; else delete marks[k]; waiting[k] = v || ''; write(KEY, marks); write(WAIT, waiting); send(); soon(); tell(); }
export function toggleMark(key, id, v) { const k = `${key}/${id}`; put(k, marks[k] === v ? '' : v); return markOf(key, id); }
export const setMark = (key, id, v) => put(`${key}/${id}`, v);
export function clearMarks() { for (const k of Object.keys(marks)) put(k, ''); }
export const counts = () => { const v = Object.values(marks); return { keep: v.filter(x => x === 'keep').length, drop: v.filter(x => x === 'drop').length }; };
// called on every change, also when another page of the round or another device has made it
export const onMarks = f => { hear.add(f); };
{ const again = () => { marks = read(KEY); waiting = read(WAIT); tell(); send(); }; addEventListener('storage', e => { if (e.key === KEY || e.key === WAIT) again(); }); addEventListener('pageshow', e => { if (e.persisted) { again(); sync(); } }); }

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
  let db = null; try { db = await window.claude?.use?.('db'); } catch { /* not here */ } if (!db) return; rows = db.collection(HOME); store.home = 'claude';
  rows.onSnapshot(snap => {
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    // the first time this browser meets the database: what was marked before goes in
    if (!read(MET).yes) { write(MET, { yes: 1 }); if (snap.empty) for (const [k, v] of Object.entries(marks)) waiting[k] = v; write(WAIT, waiting); }
    marks = lay(waiting, Object.fromEntries(snap.docs.map(d => [back(d.id), d.data().mark])));
    write(KEY, marks); if (store.where !== 'failed') store.where = 'saved'; tell(); send();
  }, () => { rows = null; store.where = 'failed'; tell(); });
})();

// ---------------------------------------------------------------- GitHub, on the website
// Always look first, then lay his changes over what is there: another device may have been faster
let timer = 0;
function soon(ms = 1200) { if (store.home !== 'github') return; clearTimeout(timer); timer = setTimeout(sync, ms); if (store.where !== 'failed') say('saving'); }
async function sync() {
  if (store.home !== 'github' || busy) return; busy = true; clearTimeout(timer);
  try {
    do {
      const sent = { ...waiting }; if (some(sent)) say('saving');
      const there = await hub.read(), all = lay(sent, there?.marks || marks); if (some(sent) || !there?.marks) await hub.save(there, all);
      for (const k of Object.keys(sent)) if (waiting[k] === sent[k]) delete waiting[k];
      marks = lay(waiting, all); write(KEY, marks); write(WAIT, waiting); store.where = 'saved'; tell();
    } while (some(waiting));
  } catch (e) {
    if (e.what === 'key' || e.what === 'rights') { hub.forget(e.what); store.home = ''; say('refused'); }
    else { say(some(waiting) ? 'failed' : 'saved'); timer = setTimeout(sync, 15000); }
  }
  busy = false;
}
// takes the key he has pasted. Gives back what is wrong with it, or nothing. What this browser knows goes in at once, also if that is nothing: then he sees that it works
export async function connect(words) {
  const wrong = await hub.connect(words); if (wrong) return wrong; store.home = 'github'; waiting = { ...marks, ...waiting }; write(WAIT, waiting); store.where = 'saving'; tell(); await sync(); return store.where === 'refused' ? hub.lost() : '';
}
export function disconnect() { hub.forget(); clearTimeout(timer); store.home = ''; store.where = 'browser'; tell(); }
if (!inside) { addEventListener('storage', e => { if (!hub.isKey(e.key)) return; hub.again(); store.home = hub.connected() ? 'github' : ''; store.where = hub.lost() ? 'refused' : 'browser'; tell(); sync(); }); sync(); addEventListener('online', sync); document.addEventListener('visibilitychange', sync); }
