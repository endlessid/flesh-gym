// Sizes for round 09, in metres. Everything from rounds 07 and 08 still holds; this adds the house, the lane and what a
// child needs to get down and up. Nothing on a page may hard-code one of these.
//
// Tags: [S] a linked source states it   [R] rule of thumb   [D] derived   [G] given by the designer
import { METRICS as BASE } from '../08-boy/metrics.js';

export const METRICS = {
  ...BASE,

  // the granary: a log house on stone corners, one door in the gable, the cellar under its back half
  house: {
    width: 7, depth: 9,       // [D] clear floor, as METRICS.granary: a real 4 by 6 m granary times one and a half
    height: 3.2,              // [S] floor to tie beams, as ceiling.granary
    log: 0.30,                // [R] one squared log of the wall, and the wall's thickness
    plank: 0.28, plankThick: 0.06,   // [R]
    joist: 0.22, joistDeep: 0.24, joistEvery: 0.90,   // [R] so the clear space between two joists is 0.68, or 0.35 where one more was put in
    post: 0.25,               // [R]
    roof: 3.4,                // [R] tie beams to ridge
    door: { x: -1.55, width: 1.3, height: 2.3 },   // [S] sizes from METRICS.door; it sits left of the middle
    cellarFloor: -3.30,       // [D] ceiling.cellar 2.8 + vault and floor 0.5
    cellarWall: 0.60,         // [R] field stone
  },

  // the lane she walks in along, the morning after
  lane: {
    wide: 1.05,               // [D] character.radius twice, and elbow room: she walks, she does not squeeze
    high: 2.2,                // [R] over her head, under the camera's comfort
    long: 4.5,                // [R] four to five metres: long enough to feel it, short enough to walk twice
    end: 1.9,                 // [D] room to turn, kneel and let the camera round her
  },

  // a hole a child of ten goes through and a grown woman does not
  hole: { wide: 0.30, long: 0.42 },     // [D] over boy.shoulders and boy.chest with a shirt on; under gap.adultBlocked, so that it looks shut to her
};
