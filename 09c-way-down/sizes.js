// The Flesh, 09C: the seven openings, in metres. metrics.js holds the bodies, the house, the lane and one hole for a child; these are
// the seven ways to be such a hole. Every one lets him through with his shirt on and keeps her out: see check().
//
// Tags: [G] given in the task for this page   [D] derived from metrics.js
import { METRICS as M } from '../09-shared/metrics.js';

// how wide and how deep a body is, dressed. metrics.js has no shoulders for her, so hers are his at her height   [D]
export const HIS = { wide: M.boy.shoulders + M.boy.clothes, deep: M.boy.chest + M.boy.clothes };
export const HERS = { wide: M.boy.shoulders * M.character.height / M.child.height + M.boy.clothes, deep: M.character.squeezeRadius * 2 };

export const OPENING = {
  let: { w: 0.45, d: 0.25 },                                           // [G] last night: beside the wall, one short piece of board
  hen: { w: M.hole.wide, d: 0.50 },                                    // [G] one broad board: at 0.30 it looks shut to her
  chute: { w: 0.34, d: 0.32, long: 2.6 },                              // [D] inside the box: as wide as his shoulders
  cask: { round: 0.36 },                                               // [D] as narrow as his shoulders allow
  over: { band: M.gap.adultBlocked },                                  // [G] what is left under the beams
  hide: { w: 0.34, d: 0.34, crawl: { wide: 0.60, high: 0.60 } },       // [G] the shaft, and the passage from its foot
  slot: { band: 0.25 },                                                // [G] from the edge of the floor to the wall
};
// does an upright body of this width and depth go through? A body is an oval, as wide as the shoulders and as deep as the chest
const goes = (b, o) => o.round ? Math.max(b.wide, b.deep) <= o.round : o.band ? b.deep <= o.band : Math.min(o.w, o.d) >= b.deep && Math.max(o.w, o.d) >= b.wide;
export const check = () => Object.fromEntries(Object.entries(OPENING).map(([k, o]) => [k, { he: goes(HIS, o), she: goes(HERS, o) }]));
