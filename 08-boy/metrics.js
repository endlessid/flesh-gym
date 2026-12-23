// Sizes for round 08, in metres. Everything from round 07 still holds; this adds the opening the boy fits
// through and the player character does not. Nothing on the page may hard-code one of these.
//
// Tags: [S] a linked source states it   [R] rule of thumb   [D] derived   [G] given by the designer
import { METRICS as BASE } from '../07-shared/metrics.js';

export const METRICS = {
  ...BASE,

  // the boy's body, nine or ten years old
  boy: {
    shoulders: 0.30,   // [S] bone to bone: 0.296 at nine, 0.304 at ten. US National Center for Health Statistics, series 11 no. 143, table 13
    chest: 0.186,      // [S] front to back, the deepest of twenty at eleven. Same office, series 11 no. 123, table 15
    clothes: 0.034,    // [R] a shirt and room to wriggle
  },

  // the opening he can use
  opening: {
    wide: 0.36,        // [D] of the stone. Over his shoulders, under an adult's shoulders and hips
    high: 0.31,        // [D] of the stone. At gap.adultBlocked: it reads as shut to her
    first: 0.30,       // [G] the smaller side when she first sees him
    last: 0.20,        // [G] and by the end of the talk
    least: 0.22,       // [D] boy.chest + boy.clothes: under this he no longer gets through
    blows: 20,         // [G] so one blow is 5 mm, about two lines of a full-HD picture at 3 m
    minutes: 5,        // [G] five to ten minutes of talk
  },

  // what she looks through: many gaps close together, so that she sees all of him, and each too small for him as well,
  // or he would simply come out that way
  step: 0.30,          // [R] his floor is this much higher than hers, which brings his face and hands up to her eyes
  look: { high: 0.21, wide: 0.27 },   // [D] a long gap stays under opening.least, a square one under boy.shoulders
};
