# Production review: round 08, the boy

Current consoles and PC, 60 frames a second indoors, Unreal Engine 5.9. Sizes are estimates, from code and stills: **S** one prop, **M** a small kit, **L** weeks across disciplines, **XL** a new system.

## 1. Is a change of 0.10 m expensive?

**No.** One piece half a metre wide that nobody touches is S to M. What costs is a large body changing shape, or a character touching the part that moves. Here that is the boy.

| Way to do it | Size | What drives it |
|---|---|---|
| A stiff stone slides | S | Filling the space it leaves. Only the shadow round it [needs redrawing][shadows] |
| Finished shapes swapped on a camera cut | S | Two or three shapes, [stock tools][cuts]. Tie the swap to lines of talk, since players skip |
| Two shapes blended in the material (world position offset) | S to M | Shape two is made from shape one, then [packed][packing]. With a cap it [can stay in Nanite][nanite], the dense-mesh format, but [users report packed data breaking][thread]. Unverified, so leave Nanite off |
| The same as a morph target on a skeletal mesh | S to M | Set like a facial expression. It [gives up Nanite][nanite] and adds [a little shadow work][shadows]: no loss at this size |
| Simulated flesh | L to XL | May not stop at 0.20 m, and [the manual warns about the cost][flesh]. **CUT** |

**I would** swap at the far gap: from the player's camera the whole change there is under 20 pixels in full HD, less than one per blow. Toward her it is about double, so use a morph target.

**Cheapest sign for a trained eye:** no shape changes. After each blow a low groan, a shiver from the cut to his way out, and light that comes back weaker. All S. Sound is on the page but not among your five signs. Put it first.

## 2. The five signs, best first

| Sign | Size | Needs | From the player's camera | Verdict |
|---|---|---|---|---|
| Light | S | A fixed lamp with a shadow | **Reads best:** the only cold colour. The beam is now too faint | **KEEP**, raise it |
| Shiver | S | The skin must know where the blow landed | Movement draws the eye, but across dark growth | **KEEP**, light its path |
| Falling grit | S | One particle effect | Only inside the beam. Alone it says old building | Third choice |
| Chalk marks | S | Decals | The ticks show, the creeping edge (M) does not | **CHANGE** to still marks |
| Damp | S | A decal | Thin lines, and cellars are wet anyway | **CUT** |

**If only two:** light says his way out is going, the shiver says what is taking it. Dim the lamp but never move it, so that its [shadows stay stored][shadows].

## 3. The three structures, best value first

| | Size | New | From the library | Biggest risk | Cheapest version |
|---|---|---|---|---|---|
| **1. Stone shelves** | M, low end | Slab, upright, growth fillers | Arch, cheeses | Looks like furniture: players will try to clear it | One slab, one upright |
| **2. Wall with vents** | S to M | One pierced wall | Masonry, hatch | Shows least of him and of the light | Two vents |
| **3. Fallen stair** | M, high end | Broken steps, some 30 stones placed by hand | Arch, rubble | Too tidy for a collapse. Made messy, it hides him | Three steps on rubble |

- **Only the shelves show where the hatchet lands.** In the wall a lintel hides it, on the stair a step. Move that vent, and the wall, which is cheaper and the surer barrier, draws level.
- **Players will think he fits through the gaps.** They are up to 0.21 m high, and 0.20 m counts as too small. One shelf bin stands open at about 0.29 by 0.26 m.

## 4. Far against near

| | Far: back up, the way he came | Near: through to her |
|---|---|---|
| His exit | **M.** Into a hole 0.95 m up, his back to us, her own camera. A rope he climbs must move with him | **L.** Crawls through stone and wet growth, in close shots |
| If he sticks | The same clip, stopped | Face and hands on her side for as long as the player stays |
| Players will try | Pulling the rope upstairs, breaking the boards. Fire and blade do not reach | Fire, which by your own rule frees him. Pulling his hands |
| Also hidden | Finding him upstairs | A third opening: the far one, seen shut |
| Cheapest version | Stay on her face. His body puts the light out, and it returns only if he gets through. **S** | His hands come through, a cut, he stands beside her. **M** |

**Far is better value:** M in all, against L. It is far off, so give her one spoken line about the light. I would change my mind if the scene must peak with her hands on his, or if players still miss the gap. Then near, with the stair's sinking stone.

**The biggest cost is in both and not on the page:** five minutes of a child acting in close-up, **L**. On the shelves each blow drops his chin behind a slab, so he must stop to talk. The game must also refuse fire aimed at him.

## 5. First cut, and what will not survive

**First cut:** growth that moves anywhere but at his way out. The page moves three to nine pieces at once, most too little to notice. **Then** the crawlway: nobody sees it end to end, so build two short stubs.

- **Daylight in the gap** would cross a room, a floor and a bent shaft, and an open world has nights. Use a fixed lamp.
- **The near side in "far"** is shut by loose cheeses or a nailed wooden hatch. She has a blade. Build no opening there.
- **The cut heals by 0.13 m,** more than his way out changes. That is regrowth in front of her.
- **"What he cuts" and the far "His way out"** are views she can never have. Judge the signs from "Her view".

## 6. Still one one-off?

**No, two:** the wall, and the trunk of growth he chops at. With the Breakthrough from page 07A that is three, your limit. To get back to two, make the trunk from the Divider, plus a version with the bite in it. The rest stays small if the granary gap shares the Breakthrough's hole and one small growth model serves every opening. Keep the post between that gap and the growth, or she will burn it wider.

**Unverified:** frame times, anything in motion, and whether the game has a child who climbs or crawls. Without one, his exit costs a size more.

[shadows]: https://dev.epicgames.com/documentation/unreal-engine/virtual-shadow-maps-in-unreal-engine
[cuts]: https://dev.epicgames.com/documentation/en-us/unreal-engine/sequencer-track-list-in-unreal-engine
[packing]: https://dev.epicgames.com/documentation/en-us/unreal-engine/static-mesh-morph-targets-in-unreal-engine
[nanite]: https://dev.epicgames.com/documentation/unreal-engine/nanite-virtualized-geometry-in-unreal-engine
[thread]: https://forums.unrealengine.com/t/can-nanite-work-with-full-precision-uvs/1861857
[flesh]: https://dev.epicgames.com/documentation/en-us/unreal-engine/chaos-flesh-overview
