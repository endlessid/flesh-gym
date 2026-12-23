# The Flesh: project brief for every agent

Read this first. It applies to the main session and to every subagent.

## What this repo is

A sandbox for designing one obstacle before a AAA team builds it for real: a living growth, part meat and part fungus, that has taken over a small medieval farm. It sits in a granary above ground and a cellar below. A boy has crawled in after it.

The final version belongs in a third-person, open-world RPG built in Unreal Engine 5. Nothing here ships. Every page is a cheap three.js sketch with one job: let the designer see options side by side and choose.

## Setting and tone

**The growth is a taisui.** In Chinese folklore a taisui is a lump of living flesh found in the ground: neither animal nor plant, part meat and part fungus, and it grows back when it is cut. People who dig one up fear it, and some eat it. Nobody in the stories is sure what it is, and that ambiguity is the point. It can be rubbery, fungal, fleshy or slightly uncanny.

**The world around it is a grounded, dark, late-medieval fantasy** in the Central and Eastern European mould.

- A poor countryside not long after a war. Timber and thatch, mud, smoke, tools mended many times. Nothing is clean or new.
- Folk belief runs daily life. People meet what they cannot explain with omens, salt, chalk rings, iron and prayer, and most of what they try does not work.
- Monsters are part of the natural order, not demons from somewhere else. They have habits, needs and weaknesses that can be learned, and they tend to appear where people did something wrong or failed to do something.
- The stakes are small and human: one farm, one family, one boy. There is no clean answer. Every choice costs someone, and the cost shows up later.
- The player character is a travelling professional, hired for problems like this one. She reads a place before she acts: tracks, damage, what people have already tried. Her tools are a blade and a short burst of fire, and neither is a superpower.
- The look is realistic: muted colours, overcast daylight, lantern and hearth indoors. The horror is wrongness in an ordinary place, not gore.

**What that means for the growth.**

- It belongs in the room the way damp or rot does. It comes up through the floor of a working building and grows around what people left there.
- It is one body, not a set of objects. Above ground it stands in a room and divides it. The deeper you go, the more it *is* the room: walls, ceiling and the edges of the floor are all growth, and it feels like standing inside one huge living thing.
- Outside it is a mix of flesh and fungus. Inside it is plain, even meat with no organs and no structure. Stay close to the real thing. It is never the stock "flesh cave": no ribs, veins, nerves, teeth or beating organs.
- It is slow. It never visibly grows in front of the player. Between visits it has simply spread.
- People have already tried to deal with it: stakes, a chalk ring, a pitchfork, cuts. Those traces are how the player reads it.

## Who decides, and how

The designer decides by playing, not by reading.

- An open question gets an A/B: both answers built in the same room, switchable with one key from the same spot.
- Do not settle an open design question yourself, and do not build one side better than the other.
- State the trade-off in one line on screen and let the demo do the rest.
- If you think both options are wrong, build them anyway and say so in your report.

## What the designer is asking for now

He has played round 07. Round 08 answers what follows and is waiting for him. The skin and the overall form are accepted (06): keep both. The kit in 07A stands until he says otherwise.

**What a page is for.** It has to make an asset request clear: how the thing works, its rough shape, its sizes, and a direction for the artists. Find the direction and the range. Do not polish and do not spend time on decoration.

**The boy's place, the way he describes it:**

1. **She sees him at once, and cannot reach him.** There is something solid between them with gaps in it. Through the gaps she sees him chopping at something. An adult does not fit, and her blade and her fire do nothing to it.
2. **He came down from the granary through a gap.** She finds that gap upstairs, does not fit, and walks round.
3. **He is provoking it.** By now she has met the growth several times and knows that hurting it makes it grow back thicker. She works out from small signs that he is shutting himself in.
4. **It is slow.** The talk takes five to ten minutes and he strikes about twenty times. No single blow may show a change. From first sight to too late, an opening a child just fits through becomes one he does not: about 0.30 m to 0.20 m, never a metre or more.
5. **The signs are for a trained eye.** Small and cheap: trembling, damp, dust, light. Never the growth visibly unfolding in front of her.
6. **Two ways out to compare.** Back through the gap he came down, far behind him; or through an opening toward her. If changing an opening on screen turns out to be expensive, the far gap with cheap signs is the better one.

**Still true from before:**

- One or two one-off props, three at the very most. The boy's place is the first. Everything else is a small kit, and only pieces that change the structure of a room or the way through it.
- Build it from what a medieval cheese cellar already has. Two directions are closed: wooden bars or fences like a prison, and holding him with growth alone.
- One shape, one meaning. An upright gap against something hard means "burn it, it shrinks, you can pass". That shape appears nowhere else, least of all where the boy is.
- Nothing that can be taken for a part of a body. See the list below. This has gone wrong more than once.
- One continuous body to look at, human scale from `metrics.js`, a balance of look and budget, and decisions by playable comparison.

## Shapes to stay away from

The growth is wet flesh, so any shape near these will be read as a body part, whatever the intent. Check every still for them, small and squinting, and from the front.

- Folds or creases that run together to a point, a hole or a stump.
- A round or oval hole with a raised, soft or paler rim.
- An upright slit, or any slit between two matching swellings. Two lips that meet in the middle count.
- A pair of matching bulges, a bulge with a tip, a shaft with a rounded end.
- Left and right halves that mirror each other round a middle line.

What helps: hard, man-made things that cut the shape (boards, beams, iron, rope), flat faces and corners, uneven layers, cracks, shapes that lean, and openings with a corner in them.

## Working baseline

Keep these unless the designer changes them or the production review shows a cheaper way to get the same read. If you want to change one, propose it; do not do it silently.

1. The body never moves. Growth between visits is a swapped arrangement.
2. Two parts act. The **lip** is the edge of the body where it nearly touches a wall or a post: it opens the way, and always closes from one side only. The **weak spot** is the place that gets chopped at: it appears once, in the boy's chamber.
3. It behaves like a wet sponge. Fire dries the lip, it shrivels and the gap widens; it soaks back up and closes.
4. Harm is recorded as scars. A cut closes into a pale ridge. A lip that has scarred over never opens again.
5. One agitation value drives breathing, colour, weeping and sound everywhere.

## Wording

- Plain, descriptive English. A stranger should understand every label.
- The setting is our own. Use no names of existing games, companies, characters or places, and no codes or abbreviations for things, in any file, page title, search description or commit message. Say "the player character", "the boy", "the farmer", "the granary", "the cellar".

## Repo rules

- Each release lives in its own numbered folder and stays playable as it was. Never edit a finished release (01 to 08).
- Pages that come out in the same round share its number and get a letter: 07A, 07B. Folders follow: `07a-pieces`, `07b-boy`. What both pages need lives in `07-shared`. A round with one page has no letter: `08-boy`.
- Static files only. No build step, no package install, no network requests. Import three.js from `../vendor/three.module.js`.
- Sizes are in metres. Every size comes from the round's `metrics.js`: no magic numbers for rooms, doors, gaps or the character.
- Tunables go in one `CFG` object at the top of the file that uses them.
- The root `index.html` and `README.md` list releases, newest first. Only the orchestrator edits them.
- `HISTORY.md` records every round: what was built, what the designer said, what was decided and what was dropped. Read it before planning anything, and never propose again what it shows as rejected. Only the orchestrator edits it, adding one entry at the end of each round.
- Do not commit, push or switch branches unless the orchestrator's brief says so.

## Roles

Defined in `.claude/agents/`. One round is run with the `/ab-round` skill.

| Role | Job | May write |
|---|---|---|
| Orchestrator (main session) | Plans the round, briefs the others, integrates, reports to the designer | anything |
| `metrics-researcher` | Sourced numbers for third-person interiors | `<round>/notes/metrics.md`, `<round>/notes/metrics.final.js` |
| `kit-designer` | Part kits and layering rules, on paper | `<round>/notes/kit-options.md` |
| `variant-builder` | Builds the harness or one A/B test | only the files named in its task |
| `playtester` | Plays every variant headless, takes screenshots, reports defects | `<round>/notes/playtest.md`, `<round>/notes/shots/` |
| `production-reviewer` | Judges look against cost from an HD, AAA point of view | `<round>/notes/production-review.md`, `<round>/costs.js` |

The reviewer and the playtester never see a builder's reasoning, only the files. That is on purpose: they are the fresh eyes.

## Before you call anything done

- The page loads with no console errors (`node tools/shot.mjs <page>` prints them).
- You have looked at a screenshot of what you built, not only at the code.
- Every size you used traces back to `metrics.js`.
- No names of existing games, companies, characters or places anywhere in your output.
- Your final message says what you made, what you checked, and what you are unsure about.
