# History

How this project got to where it is, oldest round first. For every round: what was built, the question it asked, what the designer said, and why the next round changed direction.

Read this before planning a round. Nothing listed under "Rejected directions" is to be proposed again. The orchestrator adds the new entry at the end of each round, and records the designer's decisions and his reasons when he gives them.

## 01 · Cellar level

**Built.** A short first-person level in an abandoned cheese cellar: five rooms and a hallway, lit by a carried torch. The player has a sword and a fireball. Deep inside, a boy hacks at the growth with a lantern on the ground beside him. The growth blocks passages, shrinks where it is hit and regrows.

**Question.** How should the growth react to fire and blade in a way that is cheap, reusable, and could later be rebuilt at high-end quality?

**Designer's feedback.**
- Drop the level and the boy for now. Build an empty gym with many walls, and growth of different shapes and thickness between them, such as a wall or a blob.
- No regrowth in front of the player: in the setting it takes far longer. Moving effects on the wound are enough.
- Judge everything as a realistic-looking fantasy game at high-end quality with a reasonable shipping budget.
- Watch for things that look odd at that quality, such as the player clipping into the growth.
- Show a range from cheap to somewhat expensive, taking cues from mid- and high-budget games.
- Keep each iteration as a separate, archived release.

**Why the next round changed.** The level mixed too many things. He wanted to isolate the reaction itself and compare many constructions side by side.

## 02 · Reaction gym

**Built.** One empty hall with eight gates, each blocked by growth built a different way: a valve, hanging tendrils, lobes, three layered membranes of increasing depth, and a blob. Nothing regrows; wounds only have moving effects.

**Question.** Which construction holds up visually and on budget, from cheap to more expensive, without problems such as the player clipping into it?

**Designer's feedback.**
- The gym is too dark, and no light toggle is needed. The only focus is how the growth reacts.
- The valve, the tendrils and the lobes are more promising than the membranes and the blob.
- Ground the design in real-world experience, with some abstraction.
- The growth is the taisui of folklore: closer to a fungus, but it looks like flesh. Its ambiguity is an advantage. It can be rubbery, fungal, fleshy or a little fantastical.
- It need not be a gate. It can be a continuous tunnel that gets denser toward a core.
- Make openings to pass through. Do not delete the growth.
- Fire has the stronger effect. Hacking alone should do nothing.
- Reaching the boy is a traversal challenge: fire first to make space, then jump, squeeze, climb or crouch. The animation can be cheap.
- Added later: fire only works for a while and the growth closes behind the player; blades thicken it; it looks like raw liver and feels like a wet sponge.

**Why the next round changed.** The goal moved from "remove a blocker" to "open a way through and use a movement verb", and the material was pinned to the taisui.

## 03 · Traversal course

**Built.** One tunnel turning from brick to growth, with six stations. Fire makes the growth recoil, shrink, shrivel, tighten or swell for a few seconds. The player then squeezes, crouches, climbs or jumps past before it closes. Blades only make it thicker.

**Question.** Can fire plus a movement verb, combined with the cellar's structure, make small traversal puzzles?

**Designer's feedback.**
- The ideas were on brief, but too mechanical: single shapes changing size on a timer. Fine for a low-poly retro game, too gamey at high-end quality.
- Stop coding and collect film and game references to narrow the direction.
- On the references: a horror game set on an oil rig is the closest visually. Two science-fiction horror games that block paths with biomass are the closest as a gameplay prop, and they are cheap and gamey. A swarm of small creatures fleeing fire feels off.
- No dynamic morphing of the mass: too expensive, and not a fit for the level he imagines.
- Design from the start, with these requirements:
  - One consistent organism above and below ground.
  - A chunk of meat in a room that grows to divide it, leaving a gap that one burst of fire opens enough to squeeze through. Reuse this in the cellar.
  - Ways to investigate its growth, testing first with no marker on the growth itself.
  - At the end, the boy hacks at something that looks like a weak spot or a heart, behind a see-through structure the player cannot affect. He could crawl out, and the player cannot get in.
  - The environment must show in real time that his hacking is trapping him.
  - In one ending it closes in front of the player character, and she must get out.
  - Everything budget-friendly and reused.
  - Outside, a mix of flesh and fungus. Inside, plain meat with no structure. Close to the real reference, not a copied flesh cave.
- Process he prefers: concept first, then define look and function, then a playable prototype.

**Why the next round changed.** He paused code, reviewed references, ruled out dynamic morphing and asked to restart from a concept with one consistent, cheap, reusable solution.

## 04 · Concept sheet

**Built.** Not playable: nine rough sketches, a parts list and open questions. The mass is static, and one reusable seam, the fold, is the only moving part. Fire opens it like a drying sponge, scars record harm, and one mood value drives the whole organism. The kit has five parts: lobe, fold, threads and cords, bulb, scar.

**Question.** Can one cheap prop carry the room above ground, the cellar hurdles, the boy's chamber and the ending?

**Designer's feedback.** He likes the direction: split the growth into a few reusable parts, some plain dressing and some functional, layered together. He does not accept the result.
- The props are far too big. Rooms and props must follow the interior metrics of a typical third-person game.
- Five part types may be too many. He wants to see three.
- It is not clear how the parts layer, nor which only dress the room and which do something.
- The form and surface of the flesh are not what he has in mind, and the sketches were too rough to judge.
- Every solution must balance how it will look at high-end quality against what it costs to build. He asked for a dedicated reviewer for that.
- Open questions are to be settled by playable A/B comparisons, which he decides by playing.

**Why the next round changed.** Sketches could not answer questions of size, look or cost. The next round had to be playable, at true scale, in third person, with every option carrying its cost.

## 05 · A/B room

**How it was run.** The first round with separate agents: a metrics researcher, a kit designer, builders that each own one test, a production reviewer, and an orchestrator that briefs them. The independent playtester did not run this round; the orchestrator ran those checks.

**Built.** A third-person room at sourced sizes, with five comparisons that can be switched from where you stand, each variant carrying a production cost card. Also a viewer for three looks of the growth.

| Test | Variants |
|---|---|
| Lumps or pieces | A three room-sized lumps · B stacked pieces, none over 1.5 m |
| Five kinds of part, or three | A five parts · B lump, strand, skin · C lump, lip, ridge |
| What it is made of | A liver · B pale and waxy · C shelves |
| The boy's opening | A keyhole fold · B web of cords · C burrow under ordinary pieces |
| First visit: props or marks | A props only · B marks on the growth as well |

**Found: sizes** (`05-ab/notes/metrics.md`)
- Rooms are about one and a half times real size, doors only slightly enlarged, props not enlarged at all.
- Door 1.3 by 2.3 m. Granary 7 by 9 m. Squeeze gap 0.45 m. Child-only hole 0.45 m square.
- One growth piece is 1.5 m across normally and 2 m at most. From 3 m it is a one-off. The lobes in the 04 sheet were two to three times too big.
- Least certain: the indoor camera distance of 2.2 m, which no shipped game confirmed.

**Found: production** (`05-ab/notes/production-review.md`)
- The fold is the biggest cost, a little under half of the whole. It is three sculpts with five to seven states each, not one rig, and it depends on the target game having squeeze and crawl moves.
- Cutting five part types to three saves almost nothing. It is a question of readability, not of budget.
- A body that never moves will look like wax at full quality. The cheapest life is sound, and colour and wetness pulsing in the material.
- First thing to cut: the beat where the player presses the flesh and it sinks. Scars should sit at fixed, authored spots.
- The three ways to open the seam differ most in cost. Rigged lips are the expensive one. A stack that is scaled is nearly free but reads as a prop shrinking. Rigid blocks swapped behind steam are cheap and keep strictly to "no dynamic morphing", but shut in one step.
- The reviewer's ranking by value for cost: stacked pieces over big lumps; lump-lip-ridge, then five parts, then lump-strand-skin; liver, then pale, then shelves; web, then burrow, then keyhole. Props and marks cost the same.

**Designer's feedback.**
- Two pages of the same round were both called 05. Pages of one round should be lettered, 05A and 05B.
- *The look.* The attempt at a high-definition look is worth continuing.
  - Threads, and the cords ending in small balls, make no sense to him. They do not look like part of one organism.
  - The larger error is that everything is assembled from small pieces. He pictures the taisui as a whole, a little like being inside one huge living thing whose walls are flesh.
  - Liver is the right direction. Pale wax does not read as anything. Meat shelves are worse: they look like sliced mushrooms.
  - Drying by fire reads well. The wet state does not look wet, it looks glossy, like a polished pebble. He wants a substance that is half sponge, half flesh, with some fungus in it.
  - Agitation works for now: movement, and a brighter red. The red is a little generic. He asks for more grounded signs of danger, without veins or nerves. The base is fungus that resembles flesh, not flesh.
- *The room.*
  - Fire makes it shrink and you pass through: the right direction. But the barrier is too thin. The squeeze needs some depth, though not more than fire could believably reach.
  - Sizes are fine.
  - The growth still looks assembled from round and simple shapes. He pictures something continuous, without needing many odd one-off props. One idea: let it form something like a doorway in the room. In the open granary it can close against a wall on one side only. In the cellar passages it can close from one side or both.
  - One or two working parts are enough. Everything else can be static. The design comes from combining a few assets with the space.
- *Missing.* A weak spot on the liver-like body: something that makes the boy, and the player, want to chop at it, so that hitting it seems to help while leaving open that it is only being provoked.

**Decided.** Liver as the base look. No pale wax, no shelves, no threads, cords or bulbs. Prop-scale sizes stay, but not as visible stacked pieces. The way through closes against the room. One or two working parts.

**Why the next round changed.** Look and space are now separate problems. The look needs one good body, and the space needs many quick layouts, so the round splits into two pages.

## 06 · Looks and Space

**How it was run.** Two pages in parallel, one for the look and one for the space, sharing one set of sizes and one skin. A production reviewer and a playtester saw only the files. Most of what they found was fixed before the designer saw the pages; the review lists what changed.

**Built: 06A, Looks.** One unbroken body lining the end of a cellar passage: walls, vault and the edges of the floor, grown over a stone rib and round a cask. The skin is half sponge, half flesh, with a pale fungal rim where it is still spreading. Water stands in pores and creases and runs off steep places; between them the skin is only damp.

| What is compared | Options |
|---|---|
| How it shows danger | Redder (from round 05) · Sweats: rust-brown juice beads up from the pores and runs · Bruises: it stains blue-black from the hurt outward · Bristles: the pores shut and the skin stands up |
| The weak spot | Soft spot: a taut blister with dark juice behind thin skin · Wrung knot: every fold runs to one pale stump · Open cut: a wound that has not healed, the farmer's billhook still in it |

All three weak spots follow one rule: a blow gives at once, and a moment later the whole body answers and the spot is bigger than before.

**Built: 06B, Space.** Third person, plain on purpose. Five parts (panel, bulkhead, hood, skirt, lip) melt into one body, and only the lip works. The slit is 1.4 m deep by default and can be changed while playing. `L` puts the 06A skin on it.

| Test | Variants |
|---|---|
| Where the growth leaves its doorway, in the granary | A across the room · B around the back door · C along the wall |
| In a passage, one side or both | A one side · B both sides · C staggered |
| How much of the passage is growth | A only at the obstacles · B thickening · C lined throughout |

**Found: production** (`06b-space/notes/production-review.md`)
- One kit builds all nine layouts: about ten sculpts if the joins are merged by a tool per room, about fifteen if pieces only overlap.
- One continuous body is possible without sculpting rooms: the kit stays the source, and a tool turns each layout into one skin. That tool is unproven. The cheapest fallback is overlapping pieces that share one skin and meet only at folds.
- The biggest cost is still the lip together with the character's squeeze, about two fifths of the whole.
- Depth: up to 1.4 m one burst does it. From 1.6 m the lip has to be open in one place and shut in another, she has to burn from inside, and the camera lives between two wet walls. The cost jumps there.
- The reviewer's ranking by value for cost: sweats, bruises, redder, bristles. Open cut, soft spot, wrung knot. Granary A, B, C. Passage A, B, C. Cellar B, C, A.
- First thing to cut: the lip that hangs from the vault, a second full sculpt used once.

**Designer's feedback.**
- The material and the overall form are fairly good. Keep them.
- Can the growth be taken apart into the kind of models a normal game production uses, or is it one odd-shaped prop made for each place? It will not be used widely and there are only two places, so either could do: one large one-off, or a few one-offs plus a few pieces that combine. The number of assets has to be reasonable and on the lean side. One or two one-off props, three at the very most; the rest has to be general pieces that fit together.
- The weak spots still do not work, and several more versions are needed. One of them looks like an anus. Do not go that way.
- The place that holds the boy in the end looks like genitals. Do not go that way either.
- If a slit tells the player "you can do something here, burn it, it shrinks and you pass", then the place that holds the boy cannot use the slit again, and certainly not an upright one. It needs a different design language. It can be a one-off: best of all, the boy's place is the unique design and everything else is put together from pieces.

**Decided.** Skin and form stay. A small kit plus one or two one-offs. The boy's place is the first one-off. The upright gap means "burn and pass" and nothing else. Which danger sign and which layouts he prefers was not said.

**Why the next round changed.** Look and space hold up well enough to ask what they are built from, and the boy's chamber needs a design of its own.

## Rejected directions

Do not propose these again.

- **Growth that disappears or is deleted when hit** (the blob, burn-and-gone). It looks wrong at high quality and does not feel like flesh.
- **Several layered-membrane variants as separate designs.** They are one design at almost the same cost. Keep one at most.
- **The blade as a way through.** Hacking alone does nothing; it only thickens the growth.
- **A paste or potion as the tool in the cellar.** Too slow when rescuing a boy in a hurry.
- **A dark gym with a light toggle.** Irrelevant to testing the reaction.
- **A mass of many small things fleeing fire.** Feels off.
- **Dynamic morphing of the mass.** Too expensive, and not a fit for the level.
- **Regrowth in front of the player.** In the setting it takes far longer.
- **The mechanical station set from 03.** Too gamey at high-end quality.
- **Copying a typical flesh cave from another game.** Only as a last resort.
- **A mass that is visibly stacked from round pieces or simple shapes.** However it is built, it must read as one body.
- **Room-sized one-off sculpts.** The body is made from reusable assets. One or two one-off props are allowed, three at the very most.
- **Threads, cords and bulbs as separate parts.** They do not look like the same organism.
- **Pale wax** as the look: it does not read as anything. **Meat shelves**: they look like sliced mushrooms.
- **Polished, glossy skin** as the sign of wetness.
- **Veins and nerves** as the sign of danger or life.
- **Shapes that read as genitals or an anus**: folds that run to one point, round holes with a rim, upright slits between matching swellings. The wrung knot, the open cut and the boy's keyhole all went this way.
- **An upright slit anywhere but at a way through.** It means "burn it and pass".

## Open questions

1. Waiting for the designer, both pages of round 06: which sign of danger, which weak spot, where the granary doorway sits, one side or both in a passage, how much of the cellar is lined, how deep the slit is.
2. Whether a tool can merge a room's kit into one skin at full quality. Worth one hand-made trial before anyone sculpts.
3. Where the weak spot sits in the boy's chamber, and whether the player reaches it or only watches him strike it. If he is only seen from far away, the spot has to read from there.
4. How the boy's opening is made. None of the three versions in 05 drew a reaction.
5. Whether anything on the growth marks the places worth investigating on the first visit.
6. Whether the target game already has squeeze-through and crawl moves. If not, the lip costs far more.
7. The target game's own indoor camera distance, if it differs from 2.2 m.
8. How the seal on the cellar is broken, and where the growth comes out into the yard.
9. Not yet built in any playable: the hidden time pressure in the boy's chamber as a full sequence, and both endings.
