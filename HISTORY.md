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

## 07 · Pieces and The boy

**How it was run.** Two pages. A builder made the first draft of 07A, the orchestrator the rest. A production reviewer saw only the files. A second pair of eyes looked at unlabelled pictures and scored every shape for how much it looks like a part of a body, twice for 07B.

**Built: 07A, Pieces.** The growth as an asset request. Both rooms can be seen finished, by piece in flat colours, or as models laid out with their sizes.

| Model | Kind | Size (w × h × d) | Placed |
|---|---|---|---|
| Divider: blocks or narrows the way | general | 2.3 × 3.0 × 1.7 m | granary 2, cellar 2 |
| Lip: the one that works. 0.12 m gap shut, 0.60 m burnt, 1.2 m to squeeze through | general | 1.9 × 3.0 × 1.6 m | granary 1, cellar 2 |
| Breakthrough: where it came up through the floor | one-off, can be left out | 2.8 × 3.0 × 3.6 m | granary 1 |
| The boy's place: designed on 07B | one-off | 3.3 m wide, 2.7 to 3.9 m long | cellar 1 |

**First version of 07B, dropped.** A pen of upright timbers, a rising floor of growth, and a sagging roof. The designer stopped it half way:
- Timber is fine, but not like the bars of a prison, and nothing like a fence. The cellar really is held up by stone and some timber.
- With growth alone and no building in it, it is hard to make a believable way of shutting someone in.
- Combine what a typical medieval cheese cellar already has with the growth, and try several arrangements of the space in that direction.
- General pieces: only what changes the structure or the way through. Decoration can be reused from the project.
- The goal of these pages is that whoever is asked for an asset understands the mechanism, the rough shape and the size, with a direction for the artists. Save the effort on polish.

**Built: 07B, The boy.** Three arrangements. Stone and timber give the shape of the opening, the growth only supplies the force that closes it. In each the boy strikes up to five times, it gives at once, and then it is worse.

| Design | What closes | What he strikes | What it really was |
|---|---|---|---|
| The propped arch | A lintel sinks: 1.62 m to 0.41 m | Dry growth packed in the crack of a pillar | The only mortar the pillar had left |
| The sunken bay | It fills up: 0.40 m to 1.07 m deep, and heaps up under the arch | A dead, cracked crust | It was holding the wet flesh down |
| The cheese press | A lid comes down: 0.96 m to 0.11 m above the rim | A broad, flat sheet tying the beam down | It takes hold again, shorter and thicker |

**Found: shapes.** In the first version the blind look found a stub through the fence, a red gash and a dark hole with a pale rim, scored 3 to 5 out of 5. In the new version nothing scored above 2.5 except the mass over the press, 3.5, read as a mushroom cap. It was then broken into uneven slabs with a beam across them, and the sheet and the packed crack were flattened. A second look found nothing above 3: the tear in the sheet, since made a slanted hard-edged cut. The packed crack scored 0. No one saw bars.

**Found: production** (`07a-pieces/notes/production-review.md`, `07b-boy/notes/production-review.md`)
- The count is realistic. The cellar's far end also needs a thin lining on the walls; library shapes wearing the growth's skin are enough.
- The lip needs a bare, straight, upright wall. A post is too thin for a squeeze.
- Value for cost of the boy's place: the press, then the arch, which is the cheapest, then the bay.
- Weak points. Press: a raised hatchet goes through the lid after two or three blows. Arch: after two blows the lintel hides his face from a standing camera. Bay: the mound hides him after three blows, and the growth rises in front of the player, which was rejected before.

**Designer's feedback** (on 07B; he said nothing about 07A).
- The boy's place still does not work. When she arrives she has to see him, through one gap or several, busy chopping at something, and as an adult she cannot get through.
- He may have crawled down through a gap from the granary. She finds that gap upstairs, does not fit, and has to walk round.
- What it has to show: he is provoking the growth. She has met it several times by now and knows that hurting it makes it grow back in revenge. Small visual reactions are enough, for an experienced professional to work it out. It must not unfold in front of her.
- The changes were far too big and too fast: openings that start wide and end shut, one or two metres of movement. In five to ten minutes of talk the most that can happen is that a child fits at first and no longer fits at the end, a hole of about 30 cm becoming about 20 cm. If he strikes twenty times, no single blow may show a visible change.
- Two ways to try. One: he goes back through the hole he came down, and she tells him to hurry back in. Two: new versions with the opening still toward us, with only that small change.
- He expects things that change shape to be expensive in this kind of game. If so, he prefers the far hole and cheap feedback such as trembling. If not, the small change is worth trying too.

**Decided.** The three places of 07B are dropped. The numbers above are the frame. The kit of 07A stands until he says otherwise.

**Why the next round changed.** The scene is about noticing, not about a mechanism that shuts. It needed the right scale, a clear view of him, and signs a trained eye can read.

## 08 · The boy

**How it was run.** The orchestrator built the page. A production reviewer saw only the files, looked up the engine's manual and priced each way of making the small change. A second pair of eyes looked at unlabelled pictures three times.

**Built.** One room with everything in it. She stands behind a piece of stone building and sees him through it, chopping at the trunk of the growth. Three structures, two ways out, all switchable from the same spot. A slider from first sight to five minutes later, the whole scene in under a minute, and a button that sends him out: up to the sixteenth blow he gets away, from the seventeenth he sticks.

| Structure | What she sees through it | What closes, if his way out is toward her |
|---|---|---|
| Stone shelves | Gaps of 0.21 m between slabs of slate, with cheeses on them. His face, his hands, the light | Growth in one square bay |
| A wall with vents | Two long, low vents that share one slab: his face and the light in the upper one, his hands and what he strikes in the lower | Growth in a hatch |
| A fallen stair | Gaps between broken steps | A loose stone, pushed down by the growth over it |

- **Sizes.** The opening is 0.36 m wide and goes from 0.30 to 0.20 m high in twenty blows, 5 mm each. Below 0.22 m he no longer fits: the chest of a ten-year-old and his shirt. Every gap she looks through stays under that. His floor is 0.30 m above hers, which brings his face and hands up to her eyes.
- **Back up, the way he came.** The gap in the end wall is behind him, five metres from her. A rope runs from a post in the granary down a crawlway and out of the gap.
- **Through to her.** The gap he came down has closed, with the rope still in it. An opening on her side is all he has.
- **Six signs** that can be switched off one by one, and a slider from faint to plain: a groan, light, a shiver that runs from the cut to his way out, falling grit, chalk marks, damp.

**Found: is a change of 0.10 m expensive?** No. What is expensive is a large body changing shape, or a character touching the part that moves. (`08-boy/notes/production-review.md`)
- A stiff stone that slides, or finished shapes swapped on a camera cut: the cheapest. Two prepared shapes and a number between them: small to medium, and what this page does. Simulated flesh: far too much.
- At the far gap the whole change is under twenty lines of a full-HD picture, so nothing has to move at all: swap it on a cut.
- The real cost is the boy. His climb with his back to us is medium, his crawl toward the camera is large, and in both versions there are five minutes of a child acting in close-up.
- Signs, best first: light, shiver, grit, chalk marks, damp. The groan needs no change of shape at all and was put first. If only two may stay: light says that his way out is going, the shiver says what is taking it.
- Structures, best value first: shelves, wall, stair.
- The light has to be a fixed lamp. Real daylight would not reach the gap, and an open world has nights.
- The boy's place is two one-offs, the structure and the trunk he chops at. To get back to one, make the trunk from the divider, with a second version that has the bite in it.

**Changed after the review.** In the far version there is no longer an opening toward her that is merely blocked: loose cheeses or a nailed hatch would only ask for her blade. The vents were moved so that the place he strikes can be seen. The cut heals by 5 cm in all, not by 13. The scene stays in places where she could stand.

**Found: shapes.** Looked at three times without labels, body parts scored 0 to 5.
- First: a grid of square air holes read as a prison window, so it became two long vents. The growth in the granary ended in a pale tip over the hole, 3. It is a flat wall of it against a post now.
- Second: nothing above 2. A smooth, pale rope read as a tail, so it is old twisted hemp now and hangs against stone.
- Third: nothing above 2. The worst were the parallel folds of the cut. It has since been made from wedges at different angles, with a fallen brace across the trunk. Not looked at again after that.
- Bars: the shelves and the stair still score 3 to 4 out of 5 from close up, as bars lying on their side. Cheeses at eye height help. The wall scores 2 to 3.

**Found: believing it.** The wall is the most solid. The shelves are the most natural in a cheese cellar and show the boy best, but in all three looks the first idea was to clear or topple them. The loose stones of the stair were not believed: one would simply pull them out.

**Found: noticing it.** One blow: no difference, or barely. All twenty, from where she stands: only after a careful look, and an expert who watches the spot would see it happen. From close up: at a glance. That is the scale the designer asked for.

**Designer's feedback.**
- An opening that slowly closes over five minutes is odd, and he would not build it: a change of shape that one can feel in the space of the level is too expensive. While the boy strikes there should be reactions, but not that kind. From them, and from what the player has seen the growth do before, one understands that it is about to strike back, and there is urgency in it. What other, cheap means are there?
- When it really fails, the player may lose control for a short staged moment: it reaches a tipping point, shuts the boy in all at once, and she has to run out. That needs a sketch, and so does what the place looks like in the end.
- The boy did not go down on a rope through the floorboards. In the story, she and the farmer smear a salve on the growth the evening before. It answers a little, something to see such as a change of colour, not like fire. In the night it draws in, which need not be shown, and he slips down. By the morning it has swollen, so he cannot come back that way.
- So the granary has three states: first sight; after fire and cold, bigger; the morning after the salve, bigger again, but not shut completely. Something like a narrow, long lane is left, so that she can walk in and find how he went down.
- He also wants several other ways down that suit the setting and a boy of that age, and that he could use to come back. They need not be as exact as a documentary, but believable, and clear at a glance.
- What stands between them is almost nothing but gaps between stones, and looks as if one blast of force, or one kick, would bring it down. He wants more growth, grown together with something people have built that is really solid.
- Make several prototypes, and show them separately: the house, the way down, what stands between them together with the striking, the final state.
- He is still looking for a direction. The versions should differ a lot, not be neighbours of one idea. Finish matters little.

## 09 · Six questions, one page each

**How it was run.** Four agents looked for ideas apart from each other, each from one side: how farm buildings work, what flesh and fungus do, what is cheap to stage in a level, how a scene like this is told. The orchestrator picked the fifty that differ most, built the shared parts and four of the pages. Two builders made one page each. A production reviewer priced everything from the files. A second pair of eyes looked at unlabelled pictures six times, and after each look the pages were changed. No web page could be opened during the round, so everything that would need looking up is listed in `09-shared/notes/facts.md`.

**Built.** One page for each question of the story, and an overview on which every option can be marked "keep" or "drop" and the choice copied as text. The overview also has four examples of how parts from all six pages make one whole, and says which picks do not go together.

| Page | The question | The options |
|---|---|---|
| 09A The granary | How does it take the house, in three visits, so that a lane is left on the third? | Beside it, along the logs. Through it, a trench where the salve ran. Over it, on old doors that have risen. Under it, where it hangs in the roof. Along the row of things it shoves. In the crack of a house pushed apart. Between grain bins it has risen in. Behind bins it has dragged off. Under a hay loft hanging by one side. Inside it, where it lines the walls |
| 09B The salve | What does it do when they smear something on it, without moving? | It weeps, turns pale, goes clear, foams it off, drinks it, the coat of clay cracks, it goes mouldy, shines in the dark, falls asleep |
| 09C How he got down | What does she find, and can he come back that way? | It let him in and shut (the original story). A hen ladder, the root chute, casks without ends, over the top under the beams, his hiding place in a bin, the slot along the wall |
| 09D Between them | What keeps them apart that no blast and no kick would open? | Across a stone trough, past a millstone, under a fallen pillar, across a pit, under her feet, over her head, behind a door he has barred himself, only his shadow |
| 09E While he strikes | What gives it away in twenty blows, without a change of shape? | The answer from inside comes sooner, the drip stops, the air turns, the dark creeps on, the chips curl, it pushes out the iron, the cat leaves, the hatchet rings, he gives ground, it goes still. Each also upstairs, where she meets it first |
| 09F Too late | What happens when it fails, and what is left? | It snaps shut, it closes between two swings of a lantern, it lets go of the grain it held up, he fells it, it happens behind her back, she shuts the door on him. All with the run after it, on a timeline that shows who has control |

**Found: what it costs.** (`09-shared/notes/production-review.md`)
- Cheapest as a whole: *drags the bins along*, *goes mouldy*, *his hiding place*, *under her feet*, three signs (*it answers sooner*, *it pushes out the iron*, *it goes still*), and *it lets go*, with the slab it was holding aside instead of the grain. One large one-off, the stump.
- The two big costs are on none of the pages: ten minutes of talk with a boy in close-up, and her squeeze past the edge of the growth, if that stays.
- All nine salves hide the same medium cost: two people smearing a wall with the strokes appearing under their hands. First thing to cut.
- Nobody sees the night, so his way down costs no animation. His way back does.
- Every ending leaves his way up open. One small piece of growth has to close the hole upstairs at the same moment.
- *Behind her back* has to be built whichever ending is chosen: it is what happens if she walks away in the middle.
- If the player keeps control during the run, standing still needs an ending of its own.
- Whether he can get out decides which way down goes with which place in the cellar. The two tables are in the review, and the overview uses them.

**Found: shapes.** Looked at six times without labels, body parts scored 0 to 5.
- Any dark or red hole in the growth is read as a wound or worse, even a hewn notch with flat faces (4). Where he strikes there are now only short, straight, healed marks.
- Two matching banks of growth on either side of a path (3). One is now twice as high as the other.
- The end of a lane with a round plan reads as the inside of a body (2 to 4). With corners it does not.
- Growth that ends in a free, curved edge reads as a tongue (3). Ending at a post or a pier it does not.
- A cask seen from above, a lit round hole in flesh with a collar round it (4). With a square of boards round its rim it is a well.
- First sight as a dome: a breast (3). Two leaning, flat-topped blocks: nothing.
- Two mounds with a plank walk between them (3), a hollow with a round arch (3), a slanting gap with soft ends (3). One bank is higher now, the arch has corners, the gap ends at stones.
- A hollow of growth behind the boy, with a paler rim (4), and a gap in the floor with a soft lump in it (4). He stands before plain bricks now, and the gap has stone on both sides and ends at the step.
- A ceiling with deep wet folds reads as the roof of a mouth (3). The skin lies flatter overhead now.
- In the sixth look nothing in the growth was at 3 or more. What was, was a candle: a pale shaft with a rounded flame. It is an oil lamp now.

**Found: believing it.** In every look, whatever was made of timber was the first thing people wanted to kick, burn or lever, however thick it was: a log across an opening, a wedge under a millstone, planks on a fallen beam, spokes. Stone was believed at once, and iron. So a second block stands on the trough, the beam is a fallen pillar, a pier of brick carries the ledge, and the lid she walks on is two slabs. A hatch in a door, spokes in a window, a door with iron straps, and any level bar with somebody behind it read as a cell (3 to 4). The door is four squared timbers now, with an air gap over it, and it is still the one place where people expect a push to work. In the window lies a stone that has come down aslant.

**Found: understanding it.** A path was only seen from the door when the camera looked at its mouth. Footprints do most of the work in showing that a child went down, and they have to look like feet. Of the ways down, the hiding place and the hen ladder were understood best, *over the top* worst. Of the signs, the cat and the curling chips were noticed first. The growth turning pale was read as "he is winning", three times, the opposite of what is meant. So it no longer does: a dark, wet stain creeps from the wound toward his way out instead. In still pictures the first and the last blow looked alike, so the signs are bigger now: strips of linen on the spikes, a run of drops that dries up, and the boy is seen from the side in front of plain bricks.

**Found: light.** Lantern light has almost no blue in it. A blue or violet stain goes black on red flesh and reads as burnt. Pale, golden, glossy and see-through carry.

**Ideas that were left out**, in case a direction needs them: a second, identical room next door that shows what the first one looked like a day earlier. An old stove as the way down. A beam laid over the hole that tips when he steps on it. The crawl space under the floor boards. Candles that go out from the floor upward. A flagstone standing on edge. The player bracing a beam while he climbs out.

**Not tested.** On a real phone at full speed, and the sound, which was only measured.

**Decided.** Waiting for the designer.

## Between rounds 09 and 10 · How we work

**What the designer asked.** Whether anything in the way we work could be better.

**What was wrong.** Nine versions of the boy's place were built in rounds 05 and 07, and all of them were dropped. One broke a rule he had set in round 01, and the reviewer saw it only once it was built. The kit designer was still told to start from the five parts of round 04. The look at unlabelled pictures, which found most of the bad shapes, was written down nowhere.

**Decided.**
- From round 10 on, rough grey stills come first. They are checked by fresh eyes and against the rejected directions. He answers with letters, and only what he picked is built.
- Role files say how to work. What the design is stands only in `CLAUDE.md` and in this file.
- The result of the project is one page in `handoff/` for the team that builds the real thing. A first draft is there, with gaps where his choices from round 09 belong.
- Every round starts in a new conversation.
- Choosing is a knockout. What he keeps is explored further, even when two kept options cannot be in the same version: they become separate routes. Only what he drops is out.

No page was changed.

## 09, laid out again

Still round 09. Not one option was added, dropped or changed. Only the pages round them are new. It took two passes.

**Designer's feedback on the first layout.**
- Far too many words, and a screen full of moving previews is overwhelming.
- On the front page round 09 lay spread out, unlike every round before it. It should unfold instead.
- Every page carried too much at once. The controls filled the screen, and that made choosing confusing.
- The names of the options were hard to understand. They should explain, and stay short.
- He must still be able to get to every option and every stage, in more than one way.

**First pass: dropped.** Names only, everything else hidden behind "Details". He called it bare bones: words that say what a thing does are needed.

**What he said about that.**
- The old pages were not that bad. What they lacked was weight: nothing was bigger, stronger or earlier than anything else, and there was too much of it.
- He wants the balance: short and clear, but enough to decide. The important things in the right place.
- Not a page that sells something, no effects. Closer to the debug tool of a game, or to websites with complex functions. Signs in a station were only an example of clear information, not something to copy.
- On the front page: a title, one plain sentence, and one still picture for each round.
- Learn from something that already exists, such as a well-known skill for tool interfaces.

**Second pass: decided.** What was learned is in `.claude/skills/page-design/`.
- Built like a workshop for parts. Left: the six questions, the open one unfolded into its numbered options. Above the picture: from where. Below it: when. Under that, in words: the option's name in the largest type, one line on what it does, one reason for, one against, the cost as a bar, and "Keep" and "Drop".
- Four sizes of text and no more.
- Colours: first a cool grey with blue. He said it looked like the website of a software company, and that he liked the colours of the first rounds better, with their touch of old pixel games. Now soot, parchment, blood and lantern light again, nearly square corners, and a title in a blackletter drawn in pixels. That lettering stays on the title.
- Every option has a number: A4 is the fourth of question A. He can answer with that.
- On a phone the picture and its controls stay, the words scroll under them, and "Keep", "Drop" and the steps to either side stay at the bottom.
- "Compare all" shows one question at a time, one still picture and one line for each option. The same column on the left moves through both.
- The front page gives every round a picture, a title and a sentence. Round 09 stands out, and its six parts unfold.
- Numbers are digits everywhere ("Compare all 50", not "fifty"). He asked for that afterwards.
- The older rounds stay as they are.
- The long texts moved to `09-shared/notes/options.md`, for the page in `handoff/`.
- He asked where his choice is kept and how it reaches a new agent, and wanted it simple. "Your picks" is on every page now, with 1 button that copies them as text. Inside Claude they are saved by themselves as well. Why he chose so he says in the conversation, never on the page. Both end up in `handoff/picks-09.md`.
- Copying by hand was still too much work for him. Of 3 ways he chose this one: the website saves every pick by itself into 1 issue of the project, with a key he makes once for each browser. The key may write issues and nothing else. No pull request, no copying, and whoever reads the project finds them.
- "Small" and "medium" were taken for sizes. Work days were tried next and dropped at once: they look more exact than they are, and he only wants to know which option is dearer than which. The budget is now 5 dollar signs and a word, from "very cheap" to "very expensive". "Budget" lists all 50 from the cheapest to the dearest, and what every version needs anyway. The example set "Cheapest" now takes what is cheapest in every question; before, it held the grain that crashes down, which is expensive.

**New names.** The old ones, still used in the entry on round 09 and in its notes, stand in brackets.

| Page | Options |
|---|---|
| A | Wall across the room (*Divides the room*); Covers the floor (*Floods the floor*); Walkway over the top (*Lifts the path*); Hangs from the ceiling (*Hangs in the roof*); Pushes barrels forward (*Shoves things ahead*); Splits the house wall (*Pushes the house apart*); Overflows the grain bins (*Rises in the bins*); Drags the grain bins away (*Drags the bins along*); Collapses the hayloft (*Brings down the loft*); Covers every wall (*Takes the walls*) |
| B | Sweats, leaves salt (*It weeps*); Turns pale (*Turns pale*); Turns see-through (*Goes clear*); Foams up (*Foams it off*); Absorbs it (*Drinks it*); Dries and cracks (*The coat cracks*); Grows mould (*Goes mouldy*); Glows in the dark (*Shines in the dark*); Stops breathing (*Falls asleep*) |
| C | Gap that closed again (*It let him in*); Ladder in a floor hole (*A hen ladder*); Turnip chute (*The root chute*); Barrel as a tunnel (*The cask*); Crawled over the top (*Over the top*); Hatch in his hideout (*His hiding place*); Open gap along the wall (*The slot along the wall*) |
| D | Stone counter, low gap (*Across a trough*); Millstone in the doorway (*Past a millstone*); Fallen pillar (*Under a fallen pillar*); Collapsed floor (*Across a pit*); Stone floor, he is below (*Under her feet*); High ledge, he is above (*Over her head*); Door he barred himself (*Behind a barred door*); Window, only his shadow (*Only his shadow*) |
| E | Thuds come faster (*It answers sooner*); Dripping stops (*The drip stops*); Dust gets sucked in (*The air turns*); Dark stain spreads (*The dark creeps on*); Cut pieces curl up (*The chips curl*); Iron spikes pop out (*It pushes out the iron*); Cat runs away (*The cat leaves*); Hatchet bounces off (*The hatchet rings*); Boy backs away (*He gives ground*); Everything goes quiet (*It goes still*) |
| F | Slams shut (*Snaps shut*); Shuts as the lamp swings (*Between two swings*); Grain crashes down (*Lets go*); Growth falls like a tree (*He fells it*); Shuts behind her back (*Behind her back*); She bars the door (*She shuts the door*) |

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
- **Prison bars, pens and fences of timber** round the boy.
- **Holding the boy with growth alone**, with no stone or timber in it.
- **Designing decoration for the kit.** The project has plenty to reuse.
- **Openings that change by a metre, or from wide open to shut, in the time of one talk.** From 0.30 to 0.20 m is the most.
- **Any single blow with a visible result.** He strikes about twenty times.
- **The propped arch, the sunken bay and the cheese press** of 07B.
- **An opening that closes little by little while they talk** (08). Too expensive, and odd. While he strikes, nothing changes the space.
- **A rope through the floorboards** as the boy's way down (08).
- **Pages full of text, controls or moving previews** (09). See "Pages" in `CLAUDE.md`.
- **Stone shelves, a wall with vents, a fallen stair** (08): anything between them that is mostly gaps between loose stones. One blast or one kick would bring it down.

## Open questions

1. Waiting for the designer, round 09: one direction for each of the six pages, or parts of several. From round 07: whether the kit of 07A stands. From round 06: which sign of danger, where the granary doorway sits, how much of the cellar is lined.
2. Which signs of 09E the player has to meet upstairs first, and on which visit. Without that none of them says that it will strike back.
3. Whether the salve may show where it was smeared the next morning. Most of the lanes of 09A lean on that.
4. What the player can do if she goes back to the granary while he is in the cellar, and whether his way down can be blocked or widened from above.
5. What the game does when the player aims fire at the boy.
6. Whether a tool can merge a room's kit into one skin at full quality. Worth one hand-made trial before anyone sculpts.
7. Whether anything on the growth marks the places worth investigating on the first visit.
8. Whether the target game already has squeeze-through and crawl moves, and a child who can climb or crawl. If not, each costs a size more.
9. The target game's own indoor camera distance, run speed and knock-down move.
10. How the seal on the cellar is broken, and where the growth comes out into the yard.
11. Not yet built in any playable: what happens after he gets out, and after he does not.
