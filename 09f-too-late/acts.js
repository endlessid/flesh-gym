// The Flesh, 09F: what the two of them do, as functions of time. Every pose is plain data for figure().pose().
import { clamp, lerp, smooth } from '../09-shared/stage.js';
import { METRICS as M } from '../09-shared/metrics.js';
import { stand, walk, chop, crawl, blend } from '../09-shared/people.js';
import { P, vaultAt } from './room.js';
import { CUT } from './growth.js';

export const BH = M.child.height, HH = M.character.height;
const YAW = -1.68, add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// numbers or points along a line of times: [[time, value], ...], eased from one to the next
export const track = (...keys) => t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, p] = keys[i - 1], [b, q] = keys[i]; if (t <= b) { const k = smooth(a, b, t); return Array.isArray(p) ? p.map((v, j) => lerp(v, q[j], k)) : lerp(p, q, k); } } return keys[keys.length - 1][1]; };
// the same without stops in between, for somebody who runs
export const flow = (...K) => { const n = K.length, s = [], m = []; for (let i = 0; i < n - 1; i++) s.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])); m.push(0); for (let i = 1; i < n - 1; i++) m.push(s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i])); m.push(0); return t => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * K[i][1] + (b - 2 * a + u) * h * m[i] + (3 * a - 2 * b) * K[i + 1][1] + (b - a) * h * m[i + 1]; }; };

// ---------------------------------------------------------------- the boy
// He strikes; blows: the times they land. After the last one he is as the blow left him, or ready again
export function strikes(t, blows, o = {}) { let last = null; for (const b of blows) if (t >= b - 0.34) last = b; return chop(BH, o.at || P.boy, o.yaw ?? YAW, CUT.hit, last === null ? 9 : t - last + 0.34, o); }
// standing somewhere, looking somewhere: at [x, y, z] in the room. hold: the hatchet hangs from his hand
export function there(at, yaw, look = null, o = {}) {
  let head = o.head || [0, 0]; if (look) { const dx = look[0] - at[0], dz = look[2] - at[2], dy = look[1] - at[1] - 0.92 * BH; let a = Math.atan2(dx, dz) - yaw; a -= Math.round(a / 6.283) * 6.283; head = [clamp(a, -1.25, 1.25), clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.9, 0.7)]; }
  const f = [Math.sin(yaw), Math.cos(yaw)], side = [Math.cos(yaw), -Math.sin(yaw)], h = 0.49 - (o.low || 0), hand = (s, y, z) => [at[0] + side[0] * s * BH + f[0] * z * BH, at[1] + y * BH, at[2] + side[1] * s * BH + f[1] * z * BH];
  return { hip: add(at, [0, h * BH, 0]), yaw, lean: o.lean ?? 0.06, head, hands: o.hands || [hand(-0.17, 0.45, 0.05), hand(0.18, 0.44, 0.08)], feet: [hand(-0.075, 0.035, 0.05), hand(0.075, 0.035, -0.05)], tool: o.tool || { up: [f[0] * 0.8, -0.55, f[1] * 0.8], edge: [f[0] * -0.4, -0.8, f[1] * -0.4] }, empty: !!o.empty };
}
// making himself small, arms over his head
export const small = (at, yaw, k = 1) => { const f = [Math.sin(yaw), Math.cos(yaw)], hip = lerp(0.45, 0.22, k) * BH, lean = lerp(0.2, 0.95, k), top = [at[0] + f[0] * 0.40 * BH * Math.sin(lean), at[1] + hip + 0.40 * BH * Math.cos(lean), at[2] + f[1] * 0.40 * BH * Math.sin(lean)]; return { hip: add(at, [0, hip, 0]), yaw, lean, head: [0, 0.35], hands: [-1, 1].map(s => [top[0] + f[1] * s * 0.09, top[1] + 0.16, top[2] - f[0] * s * 0.09]), feet: [-1, 1].map(s => [at[0] + f[1] * s * 0.10, at[1] + 0.05, at[2] - f[0] * s * 0.10]), knee: [0.3, 0.3, 1], empty: true }; };
export const onAllFours = (at, yaw) => crawl(BH, at, yaw, 0, { low: 0.7, head: [0, -0.3] });
export { blend, chop };

// ---------------------------------------------------------------- the player character
// she stands and talks to him; hand: 0 .. 1 held out to him; back: how far she has stepped away; guard: an arm before her face
export function talks(t, { at = P.her, yaw = -2.72, hand = 0, back = 0, guard = 0, lean = 0.06, head = null } = {}) {
  const p = [at[0] + 0.10 * back, 0, at[2] + back], base = stand(HH, p, yaw, { breathe: t, lean: lean - 0.16 * guard, head: head || [0, 0.04] }), f = [Math.sin(yaw), Math.cos(yaw)], s = [Math.cos(yaw), -Math.sin(yaw)], pt = (a, y, z) => [p[0] + s[0] * a + f[0] * z, y, p[2] + s[1] * a + f[1] * z];
  const rest = [pt(-0.27, 0.80, 0.06), pt(0.27, 0.80, 0.06)], out = pt(-0.05, 1.22 + 0.02 * Math.sin(t * 2.1), 0.50), g = [pt(-0.10, 1.52, 0.30), pt(0.13, 1.42, 0.30)], mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  return { ...base, hands: [mix(mix(rest[0], out, hand), g[0], guard), mix(rest[1], g[1], guard)], feet: [pt(-0.11, 0.06, 0.10 - 0.16 * guard), pt(0.11, 0.06, -0.06 - 0.10 * guard)] };
}
// back along the passage, up the steps, and round again. u: seconds since she started
const Z = flow([0, P.her[2] - 0.05], [0.42, P.her[2] + 0.10], [1.05, 3.05], [3.40, P.end + 0.15], [4.55, P.out + 2.30], [5.05, P.out + 2.62]), X = track([0, P.her[0]], [0.9, 0.24], [2.6, 0.02], [3.9, 0], [4.9, -0.34]);
export const runZ = Z, floorAt = z => clamp((z - P.out - 0.02 + 0.10) / P.going, 0, P.steps) * P.rise;
export function runs(u, { slow = null } = {}) {
  const z = Z(u), x = X(u), v = (Z(u + 0.03) - Z(u - 0.03)) / 0.06, away = smooth(0.05, 0.42, u), round = smooth(4.85, 5.45, u), yaw = lerp(-2.72, 0, away) + 2.90 * round, run = smooth(0.8, 2.4, v);
  if (v < 0.35) { const s = talks(u, { at: [x, 0, z], yaw, head: [0, 0.10 * round], lean: lerp(0.10, 0.05, round) }), y = floorAt(z); return { ...s, hip: add(s.hip, [0, y, 0]), hands: s.hands.map(h => add(h, [0, y, 0])), feet: s.feet.map(h => add(h, [0, y, 0])) }; }
  return walk(HH, [x, floorAt(z), z], yaw, z / lerp(0.62, 0.92, run), { run, lean: lerp(0.10, 0.30, run) + 0.18 * smooth(P.out, P.out + 0.6, z) * run, head: [0, -0.10] });
}
// her shoulder to the door. open: how far it still stands open, in radians; k: how hard she leans
export function pushes(open, k = 1, t = 0) {
  const d = [Math.cos(open), Math.sin(open)], n = [-Math.sin(open), Math.cos(open)], r = 0.86, off = 0.50 - 0.08 * k, at = [P.door.x0 - 0.05 + d[0] * r + n[0] * off, 0, 0.065 + d[1] * r + n[1] * off], yaw = Math.atan2(-n[0], -n[1]), f = [-n[0], -n[1]], s = [Math.cos(yaw), -Math.sin(yaw)], pt = (a, y, z) => [at[0] + s[0] * a + f[0] * z, y, at[2] + s[1] * a + f[1] * z], jig = 0.008 * Math.sin(t * 31) * k;
  return { hip: pt(0, 0.80 - 0.05 * k + jig, -0.12 * k), yaw, lean: 0.12 + 0.42 * k, head: [0.5, 0.10], hands: [pt(-0.24, 1.30 + jig, off - 0.10), pt(0.24, 1.16, off - 0.10)], feet: [pt(-0.12, 0.06, -0.06), pt(0.14, 0.06, -0.52 * k - 0.1)], elbow: [0.9, -0.3, -0.3] };
}
export { stand, walk, P, vaultAt };
