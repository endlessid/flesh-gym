# The Flesh

Prototypes for one obstacle: a growth of living flesh and fungus that has taken over a small medieval farm,
and how fire and blade make it give way. The growth is a taisui, the lump of living flesh from Chinese
folklore, set in a grounded, dark, late-medieval fantasy. Everything here is a sketch. Each release exists
to compare options before anything is built for real.

## Releases

Each release is kept in its own folder and stays playable as it was; `index.html` at the root lists them.

- `08-boy/` — 08, The boy: she sees him through a piece of stone building and cannot get to him. Three structures (stone shelves, a wall with vents, a fallen stair) and two ways out for him (back up the gap he came down, or through to her), all in the same room. In twenty blows the opening goes from 0.30 to 0.20 m. Six small signs that can be switched on and off, sizes, a cutaway, and what each version costs. Works by touch. `place.js` is his room and the granary over it, `between.js` the three structures.
- `07b-boy/` — 07B, The boy: three ways to shut him in at the end of a cheese cellar, each made of ordinary stone and timber with the growth working in it, and each with its own place he strikes. Five blows, sizes on demand. Works by touch. `ideas.js` holds the three designs, `cellar.js` the building.
- `07a-pieces/` — 07A, Pieces: the growth as an asset request. Two general models and one or two one-offs, shown finished, by piece, or laid out with sizes. Works by touch. `07a-pieces/BUILDING.md` says how to move or add a piece.
- `07-shared/` — what both pages need: sizes, the skin, the field tools.
- `06a-looks/` — 06A, Looks: the growth as one unbroken body lining the end of a cellar passage. Four ways it can show danger, three weak spots to strike, sliders for wet, sponge and fungus. Works by touch.
- `06b-space/` — 06B, Space: third person. The same few parts laid out in a granary and a cellar, with one working part: the edge of the growth, which fire opens. Depth can be changed while playing. `06b-space/BUILDING.md` says how to add a layout; notes are in `06b-space/notes/`.
- `06-shared/` — what both pages need: sizes and the skin.
- `05-ab/` — 05A, A/B room: third person, built to sourced interior metrics. Each test asks one question and builds two or three answers in the same room, switchable from where you stand, each with a production cost note. `look-view.html` is 05B, Looks: three looks for the growth, works by touch. The round's notes (metrics, kit options, production review, playtest) are in `05-ab/notes/`; `05-ab/BUILDING.md` says how to add a test.
- `04-concept/` — concept sheet: nine sketches that define the growth as a kit of parts.
- `03-traversal/` — traversal course: one tunnel, six stations. Fire makes the flesh shrink back for a few seconds (recoil, shrink, shrivel, tighten, swell); the player squeezes, crouches, climbs or jumps past before it closes. Blades only thicken it.
- `02-gym/` — reaction gym: eight gates, eight flesh techniques, no regrowth.
- `01-cellar/` — first level: five rooms and a hallway, find the boy, flesh regrows.

A new iteration that differs a lot gets a new numbered folder; small fixes go into the current one. Pages of one round share its number and get a letter.

`HISTORY.md` tells how the project got here, round by round: what was tried, what the designer said, what was decided.

## How a round is run

From round 05 on, a round is run by several agents with separate jobs: a metrics researcher, a kit designer,
builders that each own one test, a playtester and a production reviewer who only ever see the files, and an
orchestrator that briefs them. `CLAUDE.md` is the brief they all read, the roles are in `.claude/agents/`, and
`/ab-round <what to compare>` runs a round in Claude Code. `node tools/shot.mjs <page>` opens any page
headless, prints what it logged and saves screenshots.

## Run

Any static server from the repo root, e.g. `python3 -m http.server`, then open `http://localhost:8000`.

WASD move · mouse look · left click / Space sword · right click / F fireball · T torch (releases 01 to 03; 05A and 06B list their own keys on screen)

## The gym

Eight gates off one hall, each blocked by flesh built a different way. Nothing regrows; R resets, L turns the lights on.
Walk up to a gate to read how it works, what the HD build would be and what to watch for.

| Gate | State it keeps | Hit response |
|---|---|---|
| 1 Valve | one float | every hit adds to "open" |
| 2 Tendrils | cut height per strand | severed strands retract up and down |
| 3 / 4 Lobes | alive/dead per chunk | dead chunks shrink back to the wall |
| 5 / 6 / 7 Mask (thin, wall, deep) | small painted texture | shader opens where painted |
| 8 Blob | list of carve spheres | mound is dug down hit by hit |

Every gate answers the same three calls — `solid(x, y, z)`, `cut(point, slash, rayDir)`, `burn(point)` — and the
sword, the fireball and the player's body all go through `solid`, so collision always matches the picture.

All tunables are in `CFG` at the top of each release's `main.js`.
