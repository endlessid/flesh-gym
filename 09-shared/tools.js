// The Flesh, round 09: small things every page builds with: an element, an icon, the cost as a bar.
import { stepOf } from './options.js';
export const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const PATHS = { back: 'M10 3 5 8l5 5', on: 'm6 3 5 5-5 5', down: 'm3.5 6 4.5 4.5L12.5 6', yes: 'm3 8.5 3.3 3.3L13 5', no: 'm4 4 8 8m0-8-8 8', list: 'M2.5 4h1m3 0h7m-11 4h1m3 0h7m-11 4h1m3 0h7', days: 'M2.5 13.5v-3h3v3zm4-0v-6h3v6zm4 0v-11h3v11z', grid: 'M2.5 2.5h4v4h-4zm7 0h4v4h-4zm-7 7h4v4h-4zm7 0h4v4h-4z' };
export function icon(name) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('class', `icon ${name}`); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', PATHS[name]); s.append(p); return s; }
// what it costs to build: six steps as a bar, and the days
export const meter = days => { const b = make('span', { className: 'meter' }, ...Array.from({ length: 6 }, (_, i) => make('i', { className: i < stepOf(days) ? 'on' : '' }))); b.setAttribute('aria-hidden', 'true'); return make('span', { className: 'cost' }, b, `~${days} days`); };
