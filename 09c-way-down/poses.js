// The Flesh, 09C: how he moves. Every way has its own list of moves, each a function from 0 .. 1 to a pose; this file plays such a
// list and holds the moves that more than one way needs. A pose is what figure().pose() wants, and lamp: where his lantern
// hangs, 'hand' or a point in the room.
import { THREE, M, CELLAR } from './build.js';
import { stand, walk, kneel, crawl, climb, chop, blend } from '../09-shared/people.js';
export { stand, walk, kneel, crawl, climb, chop };

export const BOY = M.child.height, HER = M.character.height, RIGHT = Math.PI / 2, LEFT = -Math.PI / 2, OUT = 0;   // RIGHT: he looks along +x. OUT: toward whoever watches the cutaway
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix3 = (a, b, k) => [0, 1, 2].map(i => lerp(a[i], b[i], k));
// a point given in his own terms: x to his side, y up, z ahead, from `at`
export const near = (yaw, at, x, y, z) => [at[0] + x * Math.cos(yaw) + z * Math.sin(yaw), at[1] + y, at[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];

const q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3();
// fill in the hands and feet a pose leaves out, the way the figure would let them fall, so that two poses can be blended
export function full(p, H = BOY) {
  const yaw = p.yaw ?? 0; q.setFromEuler(e.set(p.lean ?? 0.08, yaw, p.roll ?? 0)); const side = i => i ? 1 : -1, shoulder = i => { v.set(side(i) * 0.122 * H, 0.305 * H, 0).applyQuaternion(q); return [p.hip[0] + v.x, p.hip[1] + v.y, p.hip[2] + v.z]; };
  return { ...p, hands: [0, 1].map(i => p.hands?.[i] || near(yaw, shoulder(i), side(i) * 0.045 * H, -0.335 * H, 0.05 * H)), feet: [0, 1].map(i => p.feet?.[i] || near(yaw, p.hip, side(i) * 0.07 * H, -0.455 * H, 0.01 * H)) };
}
export function blendTo(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; a = full(a); b = full(b); const at = p => p.lamp && p.lamp !== 'hand' ? p.lamp : p.hands[0]; const lamp = (a.lamp || 'hand') === 'hand' && (b.lamp || 'hand') === 'hand' ? 'hand' : mix3(at(a), at(b), k); return { ...blend(a, b, k), lamp, coat: k < 0.5 ? a.coat : b.coat, ladder: a.ladder != null && b.ladder != null ? lerp(a.ladder, b.ladder, k) : k < 0.5 ? a.ladder : b.ladder, tip: a.tip != null || b.tip != null ? lerp(a.tip ?? 1, b.tip ?? 1, k) : undefined }; }

// moves: [{ d: seconds, f: k => pose, mix: seconds to blend out of the move before }]
export function sequence(moves) {
  let d = 0; const list = moves.map(m => { const o = { ...m, t0: d }; d += m.d; return o; });
  return { d, moves: list, at(t) { t = clamp(t, 0, d); let i = list.findIndex(m => t < m.t0 + m.d); if (i < 0) i = list.length - 1; const m = list[i], p = m.f(clamp((t - m.t0) / m.d)), b = m.mix ?? 0.28; return i && t - m.t0 < b ? blendTo(list[i - 1].f(1), p, smooth(0, b, t - m.t0)) : p; } };
}

// ---------------------------------------------------------------- moves several ways share
const along = (P, k) => { let l = 0; const S = P.slice(1).map((b, i) => { const d = Math.hypot(b[0] - P[i][0], b[2] - P[i][2]) || 1e-6; l += d; return d; }); let s = k * l, i = 0; while (i < S.length - 1 && s > S[i]) s -= S[i++]; const a = P[i], b = P[i + 1], t = clamp(s / S[i]); return { at: mix3(a, b, t), yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), s: k * l, l }; };
// his lantern in the hand the watcher sees, his hatchet in the other
export const carry = (p, at, yaw, { up = 0.50, ahead = 0.17, side = -0.15 } = {}) => ({ ...p, hands: [near(yaw, at, side * BOY, up * BOY, ahead * BOY), p.hands?.[1] || null], lamp: 'hand' });
// walk along points [[x, y, z], ...] with the lantern in front of him. low: 0 upright .. 1 deep crouch
export const go = (P, { low = 0.12, head = [0, 0.12], ease = 0.0, back = false } = {}) => k => { const s = ease ? smooth(-ease, 1 + ease, k) * 1.0 : k, w = along(P, clamp(s)); let yaw = w.yaw; if (back) yaw += Math.PI; const p = walk(BOY, w.at, yaw, (back ? -1 : 1) * w.s / 0.46, { low, head }); return carry(p, w.at, yaw, { up: 0.50 - 0.10 * low }); };
export const waits = (at, yaw, o = {}) => k => carry(stand(BOY, at, yaw, { lean: 0.10, head: [0, 0.10], breathe: k * 3, ...o }), at, yaw);

// Climbing with the hatchet in his belt and the lantern on a cord below him. foot, yaw, slope as in climb(). from, to: height of
// his hips. tight: elbows and knees close, for a narrow hole. cord: how far under his hips the lantern hangs, floor: where it comes to rest
export const climbs = ({ foot, yaw, slope = 0, back = 0.24, rise = 0.25, wide = 0.16, from, to, tight = () => 0, cord = 0.98, floor = CELLAR, head = [0, -0.25], behind = 0.10, lag = 0.55 }) => k => {
  const y = lerp(from, to, k), t = clamp(tight(y)), p = climb(BOY, foot, yaw, y, { rise, wide: lerp(wide, wide * 0.7, t), back, slope, head }), up = to > from, drop = up ? Math.min(cord, cord * (0.4 + 0.6 * k)) : cord, lx = near(yaw, p.hip, 0, 0, -behind);
  return { ...p, empty: true, elbow: t > 0.5 ? [0.2, -1, -0.5] : p.elbow, knee: t > 0.5 ? [0.35, 0.15, 1] : p.knee, lamp: [lx[0], Math.max(floor + 0.215, y - drop), lx[2]] };
};
// from one place to a higher or lower one, a hand on the edge: a to b, both [x, y, z], where he stands
export const steps = (a, b, yaw, { hands = null, lean = 0.45, lamp = 'hand' } = {}) => k => {
  const u = b[1] >= a[1], hi = u ? b : a, h = 0.485 * BOY, body = smooth(0.22, 0.85, k), one = smooth(0, 0.42, k), two = smooth(0.55, 1, k), arc = (p, q, t, l) => { const m = mix3(p, q, t); m[1] = (u ? lerp(p[1], q[1], smooth(0, 0.6, t)) : lerp(p[1], q[1], smooth(0.4, 1, t))) + l * Math.sin(Math.PI * t); return m; };
  const at = mix3(a, b, body), dip = 0.10 * Math.sin(Math.PI * k), bend = lean * Math.sin(Math.PI * clamp(k * 1.05)); at[1] = u ? lerp(a[1], b[1], smooth(0.30, 0.95, k)) : lerp(a[1], b[1], smooth(0.15, 0.8, k));
  const f = (s, t) => arc(near(yaw, a, s * 0.06 * BOY, 0.035 * BOY, 0), near(yaw, b, s * 0.06 * BOY, 0.035 * BOY, 0), t, 0.06), g = Math.sin(Math.PI * clamp(k * 1.1)), p = { hip: near(yaw, [at[0], at[1] + h - dip, at[2]], 0, 0, -0.06 * g), yaw, lean: 0.08 + bend, head: [0, 0.05], feet: [f(-1, u ? one : one), f(1, two)], hands: hands || [null, null] };
  const r = full(p); if (!hands) { const edge = near(yaw, [hi[0], hi[1] + 0.02, hi[2]], 0.17, 0, u ? -0.08 : 0.02); r.hands[1] = mix3(r.hands[1], edge, smooth(0.05, 0.35, k) * (1 - smooth(0.70, 0.95, k))); r.hands[0] = near(yaw, [at[0], at[1], at[2]], -0.16 * BOY, 0.50 * BOY, 0.15 * BOY); } r.empty = true; r.lamp = lamp; return r;
};
// what he does all morning: strikes at it. hit: where. every: seconds from blow to blow
export const strikes = (at, yaw, hit, every = 2.6) => t => ({ ...chop(BOY, at, yaw, hit, t % every, { stuck: 0.3 }), lamp: near(yaw, [at[0], at[1] + 0.215, at[2]], -0.42, 0, 0.10) });
// her, bending over something. at: the floor under her
export const bends = (at, yaw, { lean = 0.7, hand = null, other = null, down = 0.06, head = [0, 0.35] } = {}) => ({ hip: near(yaw, [at[0], at[1] + (0.49 - down) * HER, at[2]], 0, 0, -0.10 * lean), yaw, lean, head, hands: [other, hand], feet: [near(yaw, at, -0.08 * HER, 0.035 * HER, 0.10), near(yaw, at, 0.08 * HER, 0.035 * HER, -0.14)] });
