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
- Outside it is a mix of flesh and fungus. Inside it is plain, even meat with no organs and no structure. Stay close to the real thing; do not build a "flesh cave".
- It is slow. It never visibly grows in front of the player. Between visits it has simply spread.
- People have already tried to deal with it: stakes, a chalk ring, a pitchfork, cuts. Those traces are how the player reads it.

## Who decides, and how

The designer decides by playing, not by reading.

- An open question gets an A/B: both answers built in the same room, switchable with one key from the same spot.
- Do not settle an open design question yourself, and do not build one side better than the other.
- State the trade-off in one line on screen and let the demo do the rest.
- If you think both options are wrong, build them anyway and say so in your report.

## What the designer is asking for now

He likes the direction of the 04 concept sheet (split the growth into a few reusable parts, some plain dressing and some functional) but not the result. Specifically:

1. **Human scale.** Rooms, doors and props must follow the interior metrics of a typical third-person game. The numbers live in the current round's `metrics.js`. No giant one-off props: a mass is built by stacking prop-sized pieces.
2. **Fewer parts.** Five part types may be too many. Find out what three would cost in readability.
3. **Clear layers.** For every part, say which it is: dressing (look only), terrain (static, shapes movement), function (the player acts on it and the route changes) or record (shows what happened).
4. **Budget-aware.** Each solution must balance how it will look at HD quality against what it costs to build. The low-poly sketch is only a stand-in.
5. **Decide by A/B.** Anything not settled is shown as a playable comparison.

## Working baseline (from the 04 concept sheet)

Keep these unless the designer changes them or the production review shows a cheaper way to get the same read. If you want to change one, propose it; do not do it silently.

1. The body never moves. Growth between visits is a swapped arrangement.
2. One part moves: the fold, the seam where growth meets a post, a door frame or an arch.
3. It behaves like a wet sponge. Fire shrivels the lips and the gap widens; it soaks back up and closes.
4. Harm is recorded as scars. A cut closes into a pale ridge. A fold that has scarred over never opens again.
5. One agitation value drives breathing, colour, weeping and sound everywhere.

## Wording

- Plain, descriptive English. A stranger should understand every label.
- The setting is our own. Use no names of existing games, companies, characters or places, and no codes or abbreviations for things, in any file, page title, search description or commit message. Say "the player character", "the boy", "the farmer", "the granary", "the cellar".

## Repo rules

- Each release lives in its own numbered folder and stays playable as it was. Never edit a finished release (01 to 04).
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
