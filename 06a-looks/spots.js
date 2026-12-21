// The Flesh, 06A: three ideas for the weak spot.
//
// All three sit in the same place, at the height a boy would swing at, and obey the same rule:
// a blow gives at once (something opens, sags or comes loose), and a moment later the whole body
// answers and the spot is bigger than before. What differs is why you would want to hit it.
//
// shape(s) returns the function body.shape() calls for every point near the spot. s holds
//   level  how many blows it has answered (0 .. 5, eased)    hit  the jolt of a blow, 1 at impact, gone in a third of a second
//   give   1 while the blow seems to have worked, 0 at rest  pulse  slow beat, 0 .. 1
import { noise, clamp, lerp, smooth } from './body.js';

const bell = (x, w) => Math.exp(-(x * x) / (w * w));

export const SPOTS = [
  {
    id: 'soft', kind: 1, name: 'Soft spot',
    why: 'Everywhere else the hide is thick and full of holes. Here it is stretched thin over a swelling, and dark juice moves behind it. It looks like the one place you could burst.',
    works: 'It splits, the juice pours out and the skin goes slack and pale.',
    truth: 'The juice is what it swells with. The body drinks it back like a sponge, and it fills up again, bigger and darker than before.',
    build: 'One small moving piece about a metre across, one thin-skin material, a spill decal.',
    // a blister about 45 cm across, hanging a little over its own lower edge
    shape: s => (r, a, x, y, o) => {
      const R0 = 0.225 * (1 + 0.06 * s.level), n = noise(x * 3.6 + 3, y * 3.6, 1.7), n2 = noise(x * 8.5, y * 8.5 + 4, 6.1);
      const q = Math.hypot(x * 1.10 + 0.03 * n, y * (y > 0 ? 0.92 : 1.02)) * (1 + 0.10 * Math.sin(2 * a + 0.9) * smooth(0, 0.2, r) + 0.20 * n + 0.09 * n2);
      const out = q - R0, brow = 0.5 + 0.5 * Math.sin(a), pull = smooth(0.12, 0.24, r) * bell(out - 0.09, 0.15) * (0.5 + 0.5 * Math.sin(a * 13 + 3 * noise(x * 3, y * 3, 5))) * (0.35 + 0.65 * brow);
      const inside = clamp(1 - (q / R0) ** 2), full = lerp(0.150 + 0.026 * s.level + 0.014 * s.pulse, 0.012, s.give);
      // the hide thins toward it, bunches a little above, and the full sac hangs over its own lower edge
      let d = (0.055 + 0.018 * s.level) * (1 + 0.9 * n) * bell(out - 0.07, 0.11) * (0.45 + 0.55 * brow) + 0.026 * pull * (1 - 0.5 * s.give) - 0.018 * bell(out, 0.035);
      if (q < R0) d += full * Math.pow(inside, 0.70) * (1 + 0.42 * (-y / R0)) - 0.12 * s.hit * bell(r, 0.09)
        // emptied, it hangs like an old waterskin: crumpled across, with one split in it
        + s.give * smooth(0, 0.35, inside) * (0.013 * Math.sin(y * 62 + 6 * noise(x * 5, y * 3, 2) + 1.6 * Math.cos(x * 10)) + 0.026 * noise(x * 8, y * 15, 4)) - s.give * 0.055 * bell(x * 0.86 - y * 0.5 + 0.02 * n2, 0.014) * smooth(0.05, 0.4, inside);
      o.d = d; o.y = -0.50 * full * inside; o.keep = smooth(0.26, 0.70, r); o.spot = smooth(R0 + 0.030, R0 - 0.075, q);
      o.ao = (1 - 0.42 * bell(out - 0.005, 0.035) * (0.55 + 0.45 * (1 - brow))) * (1 - 0.25 * pull);
    },
  },
  {
    id: 'knot', kind: 2, name: 'Wrung knot',
    why: 'Every fold on the wall runs to one place, where the hide is wrung into a hard pale stump, like a sack tied off. It looks as if the whole thing hangs from it: cut here and it comes down.',
    works: 'The folds go slack across the whole wall, as if it had come loose.',
    truth: 'It was only letting go to take a better grip. It winds up tighter, and the folds reach further.',
    build: 'One small moving piece, with folds sculpted to blend into the wall skin around it.',
    shape: s => {
      const reach = 0.62 + 0.055 * s.level, tight = (1 + 0.10 * s.level) * (1 - 0.72 * s.give), twist = 2.3 + 0.35 * s.level - 1.1 * s.give;
      return (r, a, x, y, o) => {
        const th = a + twist * Math.exp(-r / 0.26) + 0.35 * noise(Math.cos(a) * 1.2 + 4, Math.sin(a) * 1.2, r * 2.0), u = th * 9 / (Math.PI * 2) + 0.55 * noise(Math.cos(a) * 1.7, Math.sin(a) * 1.7 + 8, 3.3), f = u - Math.floor(u);
        const roll = Math.pow(Math.sin(Math.PI * f), 0.85), side = Math.sin(2 * Math.PI * f);
        const env = smooth(0.03, 0.17, r) * (1 - smooth(reach * 0.55, reach * 1.55, r)), w = 0.105 * tight * env * (0.75 + 0.6 * noise(Math.cos(a) * 2 + 9, Math.sin(a) * 2, 1));
        const stump = (0.215 * (1 - 0.38 * s.give) + 0.012 * s.level) * bell(r, 0.155) + 0.045 * bell(r, 0.055) - 0.075 * s.hit * bell(r, 0.12);
        o.d = stump + w * (roll - 0.5); o.x = -Math.sin(a) * side * w * 0.12; o.y = Math.cos(a) * side * w * 0.12 - 0.10 * stump - 0.045 * s.give * env;
        o.keep = smooth(0.25, 0.85, r); o.ao = lerp(1, clamp(0.30 + 0.85 * roll), env * clamp(tight)); 
        o.spot = clamp(smooth(0.125, 0.055, r) + 0.65 * smooth(0.30, 0.10, r) * smooth(0.55, 0.95, roll)); o.pale = 0.55 * smooth(0.42, 0.16, r) * smooth(0.62, 0.98, roll);
      };
    },
  },
  {
    id: 'cut', kind: 3, name: 'Open cut',
    why: 'All over it old cuts have healed into pale ridges. Here is one that has not: a deep gash, raw inside, with the farmer’s billhook still stuck in it. Somebody has already got this far.',
    works: 'It opens wider and bleeds. You are getting through.',
    truth: 'Meat wells up from behind and lifts the edges. It is healing outward: the wound is where it grows fastest.',
    build: 'One small moving piece, scar decals that the body already needs, one tool.',
    shape: s => {
      const al = -0.62, c = Math.cos(al), n = Math.sin(al), L = 0.30 + 0.030 * s.level + 0.03 * s.give, W = 0.052 + 0.034 * s.give + 0.007 * s.level;
      const scars = [[-0.17, -0.05, 0.22], [-0.27, 0.10, 0.16], [0.155, 0.04, 0.24], [0.245, -0.12, 0.17], [0.34, 0.06, 0.13], [-0.36, -0.12, 0.12]];
      return (r, a, x, y, o) => {
        const u = x * c + y * n, v = -x * n + y * c + 0.022 * Math.sin(u * 11 + 1), k = clamp(1 - (u / L) ** 2), w = W * Math.pow(k, 0.7) + 0.0015, q = Math.abs(v) / w;
        const well = smooth(0.2, 3.6, s.level) * (1 - s.give), deep = lerp(0.135, -0.105, well);
        let d = 0, ao = 1, pale = 0;
        const lips = (0.052 + 0.030 * s.level) * bell(Math.abs(v) - w - 0.045, 0.046 + 0.007 * s.level) * Math.pow(k, 0.55) + 0.022 * bell(Math.abs(v) - w - 0.13, 0.06) * k;
        d += lips * (1 + 0.35 * noise(u * 9, v * 9, 2));
        if (q < 1.25 && k > 0) { const t = clamp(1 - q * q * 0.8); d -= (deep * Math.pow(t, 0.55) - 0.012 * noise(u * 22, v * 22, 7)) * Math.pow(k, 0.45); ao = lerp(1, lerp(0.22, 0.85, well), Math.pow(t, 0.5) * k); d -= 0.03 * s.hit * t; }
        for (const [vo, uo, l] of scars) { const kk = clamp(1 - ((u - uo) / l) ** 2), g = bell(v - vo - 0.02 * Math.sin(u * 8 + vo * 20), 0.0115) * Math.pow(kk, 0.5); d += 0.019 * g; pale = Math.max(pale, g); }
        pale = Math.max(pale, 0.75 * bell(Math.abs(v) - w - 0.014, 0.014) * Math.pow(k, 0.4) * (0.5 + 0.5 * well));
        o.d = d; o.y = -0.12 * lips; o.keep = smooth(0.30, 0.80, r); o.ao = ao; o.pale = pale; o.spot = smooth(1.12, 0.86, q) * smooth(0.0, 0.06, k);
      };
    },
  },
];
