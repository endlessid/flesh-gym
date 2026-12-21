# Production review: round 06, looks and space

The round 05 review stands, with one correction in section c. Cheaper routes are options for the designer, not decisions.

**Assumptions.** Current consoles and PC, 60 fps indoors, Unreal Engine 5.9 (documentation read in December 2026): dense sculpted meshes (Nanite), real-time bounce light (Lumen), cached shadows (Virtual Shadow Maps). Sizes are estimates: **S** one prop, **M** a small kit, **L** weeks across disciplines, **XL** a new system. Judged from stills; *motion* marks what only playing can settle.

**In short.** One kit builds all nine layouts. **Biggest cost driver:** the lip together with the character's squeeze, about two fifths of the bill. **First cut:** the hanging lip.

**What the sketch flatters.** It melts all parts in one mathematical field, and its folds follow position in the room, so none of its 102 placed pieces repeats another. Real pieces join and repeat. The rooms also wear plain clay: the wet skin, which shows joins far more, has not been seen on them.

## a. Hiding the joins

| Way | What it means here | Verdict |
|---|---|---|
| Merge each room's kit with a tool | The sketch's own method. Geometry Script (Beta) lists steps to combine meshes, rebuild them as one voxel surface, smooth or roughen chosen areas, and save a static mesh ([reference](https://dev.epicgames.com/documentation/unreal-engine/geometry-scripting-reference-in-unreal-engine)) | **RECOMMENDED** |
| Overlap, one skin laid on by room position | Colour and pores cross the join; a crease stays. Pieces must cross at an angle and end in a fold: Nanite [pays for both of two near-touching skins](https://dev.epicgames.com/documentation/unreal-engine/working-with-naniteenabled-content) | **CHEAPEST FALLBACK** |
| Decals and dressing | Projected decals [work on Nanite meshes](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine). Posts, sacks and water lines cover the worst spots | KEEP, as a finish on either |
| Distance-field blending | A material can [read the distance to the nearest surface](https://dev.epicgames.com/documentation/unreal-engine/utility-material-expressions-in-unreal-engine?lang=en-US), but a forum answer says it [cannot tell its own mesh from a neighbour](https://forums.unrealengine.com/t/distancetonearestsurfacec-exclude-mesh-from-results-without-disabling-distance-fields-for-it/747348) | CUT for joins; possible at the wall |
| Runtime virtual textures | [Captured along one axis](https://dev.epicgames.com/documentation/unreal-engine/runtime-virtual-texturing-in-unreal-engine), so they suit floors, not walls and vaults (my inference) | CUT |
| Nanite displacement | Experimental, moves skin only along its normal, and [cracks are still unsolved](https://dev.epicgames.com/documentation/unreal-engine/working-with-naniteenabled-content) | CUT |
| Landscape-style Mesh Terrain | Experimental, and [tied to open-world levels](https://dev.epicgames.com/documentation/unreal-engine/crafting-mesh-terrain-in-unreal-engine) | CUT |
| Screen-space blending plugin | Third party. Its author quotes [about half a millisecond at 1440p, skinned meshes not yet covered](https://forums.unrealengine.com/t/meshblend-a-plugin-for-blending-meshes-landscapes-etc-in-unreal/1937887) | Reserve, for the fallback |

**The recommendation.** Nobody sculpts a room, so this is not the rejected one-off: the kit stays the source and a button turns a layout into one skin. Cut that skin into slices of about 3 m, because Lumen [handles simple separate pieces better than a whole room in one mesh](https://dev.epicgames.com/documentation/unreal-engine/lumen-technical-details-in-unreal-engine). Detail finer than the voxels is lost, so pores and wrinkles live in the material. The lip stays separate, its still root sunk in the body. The tool is an M and unproven. An artist can try it by hand first with [Voxel Blend](https://dev.epicgames.com/documentation/en-us/unreal-engine/modeling-tools-in-unreal-engine): the straight run of granary A, both ways, wet, under a moving light.

**For level design.** *Merged:* pieces meet anywhere, at any angle; every change needs a re-merge and a collision check, and every arrangement is its own mesh on disk. *Fallback:* nothing to rebuild, but pieces may only meet at folds, so fewer layouts work and creases still show in wet light.

## b. The kit

**About ten sculpts if joins are merged, about fifteen if not.**

| Part | Placed, all layouts | Shapes | Extra if not merged |
|---|---|---|---|
| Bulkhead | 32 | 3 | corner, end |
| Lip | 26 | 2: standing, hanging; four states each | none |
| Panel | 22 | 3 | end |
| Hood | 17 | 1, mirrored | two cover folds |
| Skirt | 5 | 1 | none |

- **Biggest risk to "one body": the bulkhead.** It is a third of all placements, stands free, and runs end to end in lines of up to four. Next is the lip's root, where moving skin meets still skin.
- Paired lips are the standing lip mirrored. The 0.4 m difference in room height is a 14% stretch, well inside the [factor of two the documentation calls hard to notice](https://dev.epicgames.com/documentation/en-us/unreal-engine/mesh-distance-fields-in-unreal-engine) for distance fields.
- Panels are 3 m long and upright pieces are room-high, so both break the 1.5 m cap in `metrics.js`. With a shared skin, sharpness no longer sets that cap. Restate it, or split the panel.

## c. Depth of the lip

| Depth | Fire | Camera (1.16 m behind her in the sketch) | Squeeze move |
|---|---|---|---|
| 0.8 m | one burst | stays outside | enter, exit |
| 1.2 m | one burst | reaches the gap as she leaves it | enter, short edge, exit |
| 1.4 m | one burst, only just | inside for the last 0.25 m | the same |
| 1.6 m | second burst from inside | inside for 0.45 m | adds casting while squeezed |
| 2.0 m | second burst from inside | inside for 0.85 m | adds stopping and backing out |

- **The cost jumps between 1.4 and 1.6 m.** Up to there, one number says how open the lip is. Beyond it the lip is open in one part and shut in another, and the camera lives between two wet walls.
- Time: a finished squeeze will be about half the sketch's speed (estimate). Then 2.0 m takes 3.5 s, and the lip stirs after 3.6 s.
- Size: the sketch moves skin up to 0.7 m past each end of the slit, so a 1.4 m lip can be an asset 2.8 m wide, and a 2.0 m lip passes our 3 m one-off line. Fix the depth before anyone sculpts. For production I would take 1.2 m.
- Movement: it is one straight pull, so an offset in the material can do it without a skeleton. **Correction to round 05:** this need not lose bounce light. Hardware ray tracing [can follow such offsets, actor by actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-ray-tracing-in-unreal-engine); software tracing cannot. Switch it off at rest, or [cached shadows are redrawn](https://dev.epicgames.com/documentation/en-us/unreal-engine/virtual-shadow-maps-in-unreal-engine). Cheapest version: swapped shapes behind steam.
- Pores laid on by position will slide through the lip as it moves. Tie them to its resting shape. *Motion:* drying, quiver, soaking back, the push out.

## d. Danger signs and weak spots, best value first

| Danger sign | Must be built | Size | Risk | Verdict |
|---|---|---|---|---|
| Sweats | Beads and runs in the skin, drips, sound | M | From 5 m it barely differs from calm; bright red beads read as blood | **KEEP.** Brown-amber beads; let drips and sound carry the distance |
| Bruises | A stain spreading from one stored point | S | At full strength the room goes dark and the edge, its best part, is lost | **CHANGE:** about a metre round the hurt, edge always visible |
| Redder | One colour shift | S | Reads from anywhere, says nothing; looks lit from inside | **CHANGE:** a slight shift under the others, no glow |
| Bristles | A second set of surface detail | S | Unseen from 5 m; close up the sponge turns to leather | **CUT** |

| Weak spot | Must be built | Size | Risk | Verdict |
|---|---|---|---|---|
| Open cut | One piece in three swapped shapes, scars the body needs anyway, one tool | S to M | Three blows change it too little; the tool looks like something to take | **KEEP.** Make the healed edges stand out further |
| Soft spot | One moving piece, its own thin skin with juice behind it, a spill | M | Strongest target from 5 m, but close to a stock glowing target or an organ | **CHANGE:** duller and less round. Choose it if the boy is only seen from afar |
| Wrung knot | Folds up to a metre out all move and must blend into the wall | L | Tears open in the sketch; reads as a navel | **CUT** |

Only the soft spot has a picture from 5 m. Look at the open cut from there before choosing. *Motion:* the blow, the answer, running beads, the spreading stain.

## e. The skin

**Sensible version (M):** one opaque material. Two tiling detail sets laid on by position, pore depth in the shading only, wetness as darker colour plus a smooth film in pores and creases. No separate water layer, since [lighting cost grows with each layer](https://dev.epicgames.com/documentation/unreal-engine/overview-of-substrate-materials-in-unreal-engine). Light passing through belongs on the weak spot and thin rims only; elsewhere the effect [can be masked off to save time](https://dev.epicgames.com/documentation/unreal-engine/subsurface-profile-shading-model-in-unreal-engine).

**Survives:** the broken wet highlights, the dark soaked colour, the dry pale rim.

**Does not survive:**
- Four pattern scales, each projected from three sides, on every pixel. Budget two, and one beyond about 3 m.
- Pinprick glints, which will flicker. Fade them into a broad sheen with distance.
- Even pores, which read as pepper from 5 m. Fewer, larger, clustered ones read as sponge.
- Beads on every surface, and breathing that moves the whole skin. Keep beads near the camera, movement to the lip and weak spot.

It has only been shown by lantern. Ask for one picture in granary daylight.

## Ranking per test

Reasons are on the cards in `costs.js`.

- **Granary:** A across the room, B around the back door, C along the wall.
- **Passage:** A one side, B both sides, C staggered.
- **Cellar:** B thickening, C lined throughout, A only at the obstacles.

**First cut:** the hanging lip, a second full sculpt with its own states, used once. Option: a still, low overhang she crouches under keeps the move without a working part. Then, in order: wrung knot, bristles, granary C, any depth over 1.4 m.

**Unverified.** Merge time, disk size, and hairline gaps between slices. The plugin on consoles. The frame cost of full-screen wet skin. Whether the target game has a squeeze move; without one the lip is an XL.

## Changed after this review

The orchestrator changed these before the designer saw the pages. The review above was not redone.

- *Looks.* Beads of sweat are rust-brown, not red. The bruise stops about a metre and a half from the hurt and keeps its edge. The knot no longer tears. The open cut changes more with every blow: thicker edges, and meat that comes out over the tool. The blister is duller and less round. Small pores fade with distance.
- *Space.* `L` puts the finished skin on the rooms, so it can now be seen there by daylight. The pattern no longer slides when a lip moves. The jagged line at the root of paired lips is gone. The lane in granary C and the turn in the staggered passage are 1.8 m wide instead of 1.3 m; the two staggered lips in the cellar test still have 1.3 m between them.
