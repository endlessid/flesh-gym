// Production cards: what each variant would cost to build at full quality, and whether it is
// worth it. One card per variant, shown in the demo beside that variant.
// The production reviewer fills this file. Keep every field under 25 words, written for a designer.
//
//   build    what has to be made
//   size     S, M, L or XL, and what drives it
//   risk     what could go wrong or slip
//   verdict  KEEP, CHANGE (to what) or CUT, with one line of reason
//
// All nine layouts share one kit and one lip. Sizes are estimates of what a layout adds on top of them;
// the kit and the lip are costed in notes/production-review.md. Each verdict is judged against the other
// variants of the same test, not against the whole project.
export default {
  // Where does the growth leave its doorway?
  granary: {
    A: {
      build: "Nine pieces from the shared kit: four freestanding ones in a straight run, a wall panel, two skirts, one lip, one hood.",
      size: "M: no new sculpts. The work is hiding three joins in a straight run, in full view of the start.",
      risk: "The same fold every 1.5 m would give it away. Sliding two joins half a metre hides them inside the posts.",
      verdict: "KEEP: the clearest doorway for the least work. The way on shows from where she starts, against a bare wall.",
    },
    B: {
      build: "Nine pieces, the same kinds as A, turned round two outside corners so that skin shows on three sides.",
      size: "M: no new sculpts if the joins are melted together. Otherwise add a corner piece, which A does not need.",
      risk: "The gap cannot be seen from the start. Behind it is a pocket under two metres across, where the camera presses into the skin.",
      verdict: "CHANGE: turn the gap toward the start. Worth it only if the rest of the room must stay open to search or fight in.",
    },
    C: {
      build: "Thirteen pieces, ten of them freestanding, round a hollow middle nobody sees. One lip, the same as in A.",
      size: "M, upper end: a third more pieces than A, the most joins and the most wet skin on screen.",
      risk: "Reviewed with a 1.3 m lane, since widened to 1.8 m. That is still our least width, so the camera stays tight all along it.",
      verdict: "CUT: from the start it looks almost the same as A, costs more, and gives up most of the room.",
    },
  },

  // In a passage, does it close from one side or from both?
  passage: {
    A: {
      build: "Five pieces: two wall panels, one freestanding piece, one lip, one hood. The smallest layout of the nine.",
      size: "S: nothing beyond the shared kit, and only one edge moves.",
      risk: "Bare brick opposite makes the gap easy to read, but also puts the moving edge under the closest look.",
      verdict: "KEEP: the cheapest, and the clearest contrast between the passage and what has grown in it. Use it as the default.",
    },
    B: {
      build: "Six pieces: two wall panels, two hoods, and the same lip twice, mirrored and moving together.",
      size: "S: no extra sculpt. Twice the moving skin for the few seconds it opens and closes.",
      risk: "Two even halves can read as a curtain or a sliding door. Both lip roots show.",
      verdict: "KEEP, once: inside a door frame, which hides much of both roots. Lantern light through the middle is the best lure of the three.",
    },
    C: {
      build: "Eight pieces: two lips, two hoods, two wall panels and two freestanding pieces. In effect, A built twice.",
      size: "S to assemble, M with the camera work for the turn between the lips.",
      risk: "Reviewed with 1.3 m of floor between the lips, since widened to 1.8 m. The camera wants 2.2 m. Stills cannot judge the turn: play it.",
      verdict: "CHANGE: give the turn about 2.3 m of floor. It needs nothing new, so save it for one late beat in the cellar.",
    },
  },

  // How much of the passage should be growth?
  run: {
    A: {
      build: "Thirteen pieces, all at the obstacles: six lips, one of them hanging, three hoods, four freestanding pieces.",
      size: "M: driven by the hanging lip, a second sculpt with its own closing steps, used once.",
      risk: "Five separate plugs in 18 m read as a row of doors. Nothing suggests that they belong to one body.",
      verdict: "CHANGE to B: this is the cheapest, but it misses the first thing asked for, one continuous body.",
    },
    B: {
      build: "Eighteen pieces: the same obstacles plus five wall panels, all of them past the first obstacle.",
      size: "M: five more pieces than A to place and join, nothing new to sculpt.",
      risk: "The first stretch is the same as A. Judge the two only after the second obstacle, or they look alike.",
      verdict: "KEEP: the passage turns into the body on the way in, for five more placements. The best value on this page.",
    },
    C: {
      build: "Twenty-two pieces: the same obstacles plus nine wall panels, starting at the door.",
      size: "M: only four more pieces than B. The extra cost is frame time, since wet skin fills the screen throughout.",
      risk: "Nothing is left to build up to, and it is the closest of the three to a stock flesh cave.",
      verdict: "CHANGE to B: same parts, same price to sculpt, but B keeps the step from farm to growth.",
    },
  },
};
