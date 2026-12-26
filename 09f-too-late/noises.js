// The Flesh, 09F: a few more noises on top of the shared ones, all made from sound.tone.
import { sound } from '../09-shared/sound.js';
const rnd = (a, b) => a + (b - a) * Math.random(), { tone } = sound;
export const noises = Object.assign(Object.create(sound), {
  // a knock from inside, through a hand's width of wet flesh
  thud(k = 1) { tone({ f: 86, to: 46, d: 0.22, g: 0.42 * k, pure: true, rise: 0.006 }); tone({ f: 240, to: 90, d: 0.12, g: 0.10 * k, q: 1.2 }); },
  // the back of a hatchet on thick boards
  wood(k = 1) { tone({ f: 168, to: 92, d: 0.16, g: 0.42 * k, pure: true, wave: 'triangle', rise: 0.004 }); tone({ f: 620, to: 260, d: 0.07, g: 0.16 * k, q: 3, rise: 0.003 }); },
  // something wet and heavy is dragged over stone, and stops
  drag(k = 1) { tone({ f: 190, to: 120, d: 0.62, g: 0.34 * k, q: 1.1, rise: 0.10 }); tone({ f: 900, to: 420, d: 0.55, g: 0.10 * k, q: 2.2, rise: 0.12, at: 0.04 }); for (let i = 0; i < 5; i++) tone({ f: rnd(420, 760), to: 200, d: 0.10, g: 0.07 * k, q: 5, at: 0.06 + i * 0.10 }); tone({ f: 70, to: 38, d: 0.34, g: 0.40 * k, pure: true, at: 0.52, rise: 0.01 }); },
  // stone on stone, for d seconds
  grind(d = 2) { for (let q = 0; q < d - 0.3; q += 0.45) tone({ f: rnd(115, 150), to: 105, d: 1.1, g: 0.30, q: 0.9, rise: 0.35, at: q }); for (let i = 0; i < d * 7; i++) tone({ f: rnd(300, 900), to: rnd(180, 300), d: rnd(0.08, 0.2), g: rnd(0.03, 0.09), q: 4, at: i / 7 + rnd(0, 0.1), rise: 0.02 }); },
  // grain running, for d seconds: a hiss, and from k 0.3 on a roar under it. It swells and falls off at the end
  pour(d = 2, k = 0.3) { for (let q = 0; q < d - 0.2; q += 0.4) { const e = Math.min(1, (d - q) / 1.2) * Math.min(1, 0.5 + q); tone({ f: rnd(3900, 4500), to: 3700, d: 1.0, g: 0.26 * k * e, q: 0.5, rise: 0.3, at: q }); if (k > 0.3) { tone({ f: rnd(640, 820), to: 520, d: 1.1, g: 0.50 * k * e, q: 0.4, rise: 0.3, at: q }); tone({ f: rnd(90, 125), to: 74, d: 1.2, g: 0.62 * k * e, q: 0.7, rise: 0.3, at: q }); } } },
  // its breath: slow, wet, hardly there. What the silence takes away
  breath(k = 1) { tone({ f: 170, to: 120, d: 1.7, g: 0.16 * k, q: 0.8, rise: 0.75 }); tone({ f: 620, to: 380, d: 1.3, g: 0.028 * k, q: 1.6, rise: 0.6, at: 0.2 }); },
  wind(k = 1) { tone({ f: 420, to: 300, d: 2.4, g: 0.09 * k, q: 0.6, rise: 0.9 }); },
  // iron on iron
  clank(k = 1) { for (const [f, g] of [[1180, 0.14], [1930, 0.09], [2870, 0.05]]) tone({ f, to: f * 0.985, d: 0.42, g: g * k, pure: true, wave: 'triangle', rise: 0.003 }); tone({ f: 210, to: 90, d: 0.16, g: 0.40 * k, pure: true, wave: 'triangle' }); },
  // a child's voice without words: n syllables in d seconds, stopping dead
  voice(n = 5, k = 1, d = n * 0.19) { const step = d / n; for (let i = 0; i < n; i++) { const f = 285 * (1 + 0.10 * Math.sin(i * 2.3) + (i === n - 1 ? 0.10 : 0)), at = i * step + 0.02, l = i === n - 1 ? step * 0.9 : step * 0.72; tone({ f, to: f * (i % 3 === 1 ? 1.08 : 0.94), d: l * 1.6, g: 0.105 * k, pure: true, wave: 'triangle', at, rise: 0.025 }); tone({ f: 900 + 300 * Math.sin(i * 1.7), to: 1100, d: l, g: 0.060 * k, q: 6, at, rise: 0.02 }); } },
});
