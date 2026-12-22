# Round 06 playtest

Played headless with software graphics. 06B was driven through `window.__flesh`; 06A at 1440x900 and 390x780, with emulated touch. Not judged: sound, frame rate, mouse look, a real phone.

## 06B Space

| Test | Variant | Loads | Passable | Sizes | Camera | Fair |
|---|---|---|---|---|---|---|
| Granary | A | yes | yes | pieces | fine | no |
| Granary | B | yes | yes | pieces | cramped | no |
| Granary | C | yes | yes | lane | fine | no |
| Passage | A | yes | yes | pieces | fine | no |
| Passage | B | yes | yes | pieces | fine | no |
| Passage | C | yes | yes | pieces | fine | no |
| Run | A | yes | yes | pieces | fine | no |
| Run | B | yes | yes | pieces | fine | no |
| Run | C | yes | yes | pieces | fine | no |

"Fair: no" applies to all nine because of defect 1. Apart from that, the start, light and lip timing match within each test. Granary B also has the camera fault, and passage B alone shows light through its shut gap. In the run, A and B look the same from the start; they differ further in.

**Played.** No console errors. At slit depths 0.8, 1.2, 1.4, 1.6 and 2.0 m: blocked before fire, open after it (a second burst for some slits from 1.6), shut again after 9 s. A lip closing on her pushed her out; she was never left stuck. After two cuts that land on the lip she passes; the third seals it. The hanging lip stops her standing and lets her through crouched. 700 random moves per variant left her able to walk away. The camera was once inside a prop (granary A, pitchfork). The figure was hidden by a short camera arm in 3 to 14 per cent of those moves.

**Measured** against `06-shared/metrics.js`.

| Item | Found | Metrics |
|---|---|---|
| Doors and door frames | 1.3 x 2.3 m | match |
| Granary; cellar | 7 x 9 x 3.2 m (2.95 under beams); 2.6 wide, 2.8 high | match |
| Gap before and after fire | 0.12 to 0.60 m | match |
| Hanging gap | 0.45 m at rest, crouch after fire | match |
| Squeeze length at 1.4 m; at 2.0 m | 1.2 to 1.4 m (hanging 1.0); 1.9 m | about right |
| Clear floor between staggered lips | about 2.2 m | at least 1.8 |
| Granary C lane at chest height | 1.7 to 1.9 m, less at floor level | 1.8 least |
| Largest growth piece (from the shape numbers in `growth.js`, not the mesh) | wall panel about 3.6 x 3.2 m; bulkhead about 2.1 x 3.2 m | 2.0 most, one-off from 3.0 |

## 06A Looks

Loads with no console errors at both sizes. No button was off screen or covered. All views, the three spots, blows 1 to 5, the refusal of a sixth, "Start again", a double tap, the boy switch, the four signs, drag, scroll and pinch worked. Pictures of the faults below were looked at but, as asked, not kept in the repo.

## Defects, most serious first

| No. | Defect | Where to see it | File |
|---|---|---|---|
| 1 | Each variant's production card, with its verdict (KEEP, CUT, CHANGE to B), is on screen while the designer is choosing. Some cards also describe an earlier layout ("reviewed with a 1.3 m lane"). | Open any variant; press 1, 2, 3 | `06b-space/main.js`, `costs.js` |
| 2 | 06A prints "What it does" before any blow, for example "It was only letting go to take a better grip". The doubt the weak spot should leave is answered in advance. | Weak spot tab on load | `06a-looks/main.js`, `index.html` |
| 3 | A gap against a wall or post does not read at rest: it looks sealed. Only a gap in the middle shows light through. | `shots/passage-compare.jpg`, column 2; `shots/granary-compare.jpg`, column 2 | `06b-space/growth.js`, `tests/` |
| 4 | Granary B: at the mouth of the gap the camera is pressed to the east wall (arm 0.6 to 0.8 m) and her head and back fill the screen. The gap cannot be seen from the start. | From (2.3, -1.6), walk north, then face west | `06b-space/tests/granary.js` |
| 5 | 06A: the boy's hatchet stops well short of all three weak spots. The blow lands with nothing touching it. | `shots/weak-spots-compare.jpg`, middle column | `06a-looks/main.js` |
| 6 | 06A: dragging sideways turns right round behind the body, which is then see-through and reads as a hollow shell. A long pan can lose most of the scene ("Whole" recovers it). | Drag 500 px sideways from "Whole" | `06a-looks/main.js`, `body.js` |
| 7 | At 1280x720 the panel runs off the bottom and does not scroll: the end of the verdict is cut, and the list of parts (X) cannot be seen. | Press X | `06b-space/index.html` |
| 8 | Panels and bulkheads are larger than the cap for a reusable piece. | Table above | `06b-space/growth.js` |
| 9 | Standing 1.4 m or more back and close to the wall, a burst or a swing straight ahead can hit the wall or post instead of the lip. Walking up to the gap first works. | Granary A, (3.2, 0.15), face north, F | `06b-space/main.js`, `growth.js` |
| 10 | At 1.6 m the panel says a second burst is needed, but several slits open with one. | T until 1.6, passage B | `06b-space/main.js` |
| 11 | Granary C's lane is under the least corridor width in places. | Table above | `06b-space/tests/granary.js` |
| 12 | Passage B: a swing dead centre goes through the slot and says "Nothing else happens". | Stand on the centre line, blade | `06b-space/growth.js` |
| 13 | 06A: the "fungus" slider makes very little difference in the Skin view (about 1 per cent of pixels change noticeably from one end to the other). | Skin view, both ends | `06-shared/skin.js` |
| 14 | 06A on the phone: the adult figure is cut by the left edge in "Whole", so the scale person barely reads. | 390x780 on load | `06a-looks/main.js` |
| 15 | 06A sizes its passage, rib and weak-spot height with its own numbers, not from `metrics.js`. | Code | `06a-looks/body.js` |

## Pictures

`shots/granary-compare.jpg`, `shots/passage-compare.jpg`, `shots/run-compare.jpg`, `shots/weak-spots-compare.jpg`. The panel is hidden in the three room pictures. In the granary "gap" column the viewpoint is each variant's own, since B's gap is on another wall.

## Changed after this playtest

The orchestrator changed these before the designer saw the pages. The pictures above show the state before.

- 1: the production cards stay hidden until `K`.
- 2: what a weak spot was really doing is told only after it has answered a blow.
- 3: light now leaks through a slit against a wall, along the wall and over the floor.
- 4, 11: the porch in granary B and the long side in granary C stand further from the east wall. The mouth of B is still the tightest place for the camera, and it still cannot be seen from the start.
- 5: the boy steps in and the hatchet lands on the spot. 6: the view no longer turns behind the wall.
- 7: the panel scrolls. 9: a burst that lands right beside a slit counts. 10: at 1.6 m the panel says "may need".
- 13: the fungus slider now runs from bare flesh to pale mushroom hide. 14: the adult stands further in. 15: the sizes moved to `metrics.js`.
- Not changed: 8, which the production review discusses, and 12.
