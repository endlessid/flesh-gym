// The Flesh, round 09: what he keeps and what he drops. The six pages and the comparison page share it through the browser's storage.
const KEY = 'flesh-09-choice', hear = new Set(); let marks = {};
const load = () => { try { marks = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* no storage here: the marks last as long as the page */ } }; load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch { /* as above */ } for (const f of hear) f(); };
export const markOf = (key, id) => marks[`${key}/${id}`] || '';
export function toggleMark(key, id, v) { const k = `${key}/${id}`; if (marks[k] === v) delete marks[k]; else marks[k] = v; save(); return markOf(key, id); }
export function setMark(key, id, v) { marks[`${key}/${id}`] = v; save(); }
export function clearMarks() { marks = {}; save(); }
export const counts = () => { const v = Object.values(marks); return { keep: v.filter(x => x === 'keep').length, drop: v.filter(x => x === 'drop').length }; };
// called on every change, also when another page of the round has made it
export const onMarks = f => { hear.add(f); const again = () => { load(); f(); }; addEventListener('storage', e => { if (e.key === KEY) again(); }); addEventListener('pageshow', e => { if (e.persisted) again(); }); };
