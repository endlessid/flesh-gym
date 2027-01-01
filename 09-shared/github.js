// The Flesh, round 09: his picks in 1 issue of the project on GitHub, so that whoever reads the project finds them. Used on the website only, not inside Claude.
// It needs a key that he makes himself, once for each browser. The key may write issues of this project and nothing else, it stays in his browser,
// and it goes to api.github.com only. Anybody can open an issue in a public project: only one that the owner has opened counts.
import { note, fromNote } from './words.js';
const OWNER = 'endlessid', REPO = `${OWNER}/flesh-gym`, API = 'https://api.github.com', TITLE = 'Round 09: what the designer has picked', KEY = 'flesh-github-key', LOST = 'flesh-github-lost', ISSUE = 'flesh-09-issue';
// GitHub's own form with everything filled in but the choice of the project, which a link cannot make
export const makeKey = `https://github.com/settings/personal-access-tokens/new?name=flesh-gym+picks&description=Saves+what+I+pick+on+the+page&target_name=${OWNER}&expires_in=180&issues=write`;
const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* no storage here: the key lasts as long as the page */ } };
let key = get(KEY);
export const connected = () => !!key, lost = () => get(LOST), address = () => get(ISSUE) && `https://github.com/${REPO}/issues/${get(ISSUE)}`;
export const isKey = k => k === KEY, again = () => { key = get(KEY); };
export function forget(why = '') { key = ''; set(KEY, ''); set(LOST, why); }

// what went wrong. key: GitHub does not know it, rights: it may not write here, gone: no such issue, away: no answer, or too many at once
const trouble = what => Object.assign(new Error(what), { what });
async function call(path, method = 'GET', data = null) {
  let r; try { r = await fetch(API + path, { method, cache: 'no-store', referrerPolicy: 'no-referrer', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${key}`, ...(data ? { 'Content-Type': 'application/json' } : {}) }, body: data ? JSON.stringify(data) : undefined }); } catch { throw trouble('away'); }
  if (r.ok) return r.json(); if (r.status === 401) throw trouble('key');
  if (r.status === 403) { const words = await r.text().catch(() => ''); throw trouble(/rate limit/i.test(words) || r.headers.get('retry-after') ? 'away' : 'rights'); }
  if (r.status === 404 || r.status === 410) throw trouble(method === 'GET' ? 'gone' : 'rights'); throw trouble('away');
}
const his = i => i.title === TITLE && i.user?.login === OWNER && !i.pull_request;
// the issue as it stands now: { number, marks }. marks is null if the page cannot read them. null: there is no issue yet
export async function read() {
  const give = i => { set(ISSUE, String(i.number)); return { number: i.number, marks: fromNote(i.body) }; }, n = get(ISSUE);
  if (n) try { const i = await call(`/repos/${REPO}/issues/${n}`); if (his(i)) return give(i); } catch (e) { if (e.what !== 'gone') throw e; }
  const i = (await call(`/repos/${REPO}/issues?creator=${OWNER}&state=all&sort=created&direction=asc&per_page=100`)).find(his); if (i) return give(i); set(ISSUE, ''); return null;
}
export async function save(there, marks) { const i = there ? await call(`/repos/${REPO}/issues/${there.number}`, 'PATCH', { body: note(marks) }) : await call(`/repos/${REPO}/issues`, 'POST', { title: TITLE, body: note(marks) }); set(ISSUE, String(i.number)); }
// tries a key. Gives back what is wrong with it, or nothing
export async function connect(words) {
  const k = words.trim(); if (/^gh[a-z]_/.test(k)) return 'wide'; if (!/^github_pat_\w{20,}$/.test(k)) return 'odd';
  key = k; try { if ((await call('/user')).login !== OWNER) { key = ''; return 'other'; } } catch (e) { key = ''; return e.what; } set(KEY, k); set(LOST, ''); return '';
}
