# Building a page of round 09

Read `CLAUDE.md` first, above all "What the designer is asking for now" and "Shapes to stay away from". Every page answers one question with **versions that differ in principle**. The designer looks at it on his phone, picks a direction, and asks the asset teams for it. Clear beats pretty.

## The files you build with

All in `09-shared/`. Do not edit them; if you need a change, work round it in your own files and say so in your report.

| File | What it gives you |
|---|---|
| `stage.js` | The whole page frame: canvas, camera views, orbit and pinch, list of options, stages, play, details, labels, fades, loop, test hooks. `createStage({ key, ... })` |
| `options.js` | Every name, line, reason and budget (1 to 5) of all 50 options. The only place where they stand |
| `picks.js` | "Your picks": the button and the sheet, the same on every page |
| `marks.js` | What he keeps and drops, and where it is saved: the browser, then Claude or GitHub |
| `github.js` | His picks in 1 issue of the project on GitHub, with his own key |
| `words.js` | His picks as text, and back again |
| `tools.js` | An element, an icon, the budget in dollar signs |
| `shell.js` | The column on the left and the line at the top of a phone, icons, the cost bar |
| `ui.css` | The look. Your `index.html` links it and holds nothing else but head, meta and your script (copy `09a-granary/index.html`) |
| `metrics.js` | Every size: `METRICS.character` (her, 1.70), `child` (boy, 1.35), `hole`, `lane`, `house`, `boy`, `gap` ... |
| `house.js` | The log granary: `createHouse({ holes, bins, posts, loft, cellar })`, `floor()`, `bin()`, `notchedLog()`, `grain()`, `sack()`, `stoneBox()`, `layStone()`, `bag()` for many timbers in one mesh, `woods()`, `HOUSE`, `dayInside()` |
| `cellar.js` | Heavy stone: `stoneRoom()`, `stoneWall({ holes })`, `rect()`, `arch()`, `logRow()`, `post()`, `boulder()`, `millstone()`, `cellarLight()` |
| `props.js` | Barrel (with hoops, with or without ends), chest, cart, plough, quern, door leaf, ladder, hen ladder, bucket, crate, cheese, candle, spike, shoe, rag, footprints, handprint, rope |
| `people.js` | `figure('her')`, `figure('boy')`, and poses: `stand walk kneel crawl climb chop blend`. A pose is plain data: hips, yaw, lean, head, hands, feet. Write your own where these do not do |
| `body.js` | The growth. Write a field `f(x, y, z)`, negative inside, from `ball block wall trunk cover smin smax ramp sin relief steps`, then `grow({ f, box, cell, planes })` and `bodyMesh(geometry, skin.material)`. `cutFace()` for a flat cut |
| `skin.js` | Its material. `createSkin()`, then `skin.update(time)` every frame, `skin.setAgitation(0..1)`, `skin.danger({ red, sweat, bruise, bristle })`, a wave through the skin with `uniforms.uWave` (metres from `uWound`) and `uWaveAmt`, a light shut in behind it with `uLampAt`, `uLamp`, `uLampR` |
| `fx.js` | `createBits`, `createPuffs`, `createDrips`, `random` |
| `sound.js` | `sound.wake()` in every button, then `chop knock groan creak rattle trickle drip squelch crack slam rumble quiet` ... |

`09a-granary/` is a finished page to copy habits from: `plans.js` holds the versions as data, `main.js` the page.

## Growing a body

- `f` is a signed distance in metres, roughly. Start from `skinned`-like code in `09a-granary/plans.js`: a shape, pushed about a little by `drift`, minus `relief(...) * 0.5 to 0.8`, so that it keeps the accepted surface.
- Clip it to the room (`Math.max(f, outsideTheRoom)`) and pass the same walls and floor as `planes` (`roomPlanes({ x0, x1, z0, z1, h, floor })`): that gives the thin, pale margin where it lies on them.
- `cell` 0.05 to 0.08. A body of 3 by 3 by 3 m takes well under 0.1 s. Build one when its version is first shown and keep it.
- If holes or shreds appear, the field is too steep somewhere: raise `steep`.
- Two thirds growth, one third building, and the building gives the hard edges. No round holes with rims, no upright slits between two swellings, nothing that closes like a ring. Growth ends flat against stone and timber.

## The page

- Read "How a page looks" in `CLAUDE.md` and `.claude/skills/page-design/`. `st.ui` gives a place to everything: `list` for the options, `when` for the stages, `play`, `act` and `track` below the picture, the views above it, and `tools` for switches at the right end of that line. There is nowhere else to put a control.
- Views come first in `st.setViews({ id: { label, from, at, fov, wide, off, show } })`. `off: true` marks a view she can never have. `wide` is how many metres must fit across on a narrow phone. Always give one view from where she really stands, one cutaway that explains, and no more than five in all.
- The words under the picture come from `options.js`. The full texts go into `notes/options.md`. Be honest: you do not know a winner.
- Everything has to work with `?auto=1` (no loop: `__page.step(seconds)` advances and draws), and every control must be reachable through `__page.pick(name, id)`, `__page.click(name)`, `__page.slide(name, value)`, `__page.view(id)`. The query may also set the version, as in 09A.
- On a phone the picture is about 390 by 400. Text and the important thing in the scene must be readable there.
- Keep it light: under about 250,000 triangles in view, shadows from one or two lights at the most, `st.fresh()` when a shadow caster has moved.

## Checking your own work

- `python3 tools/sheet.py <page> <out.png> <columns> <WxH> <cropWidth> "js" "js" ...` makes a contact sheet of a page in about ten seconds. Use 1100x700 with crop 752 for the picture without the panel, and 390x780 with crop 390 for the phone. Look at the sheet with the Read tool. Every version, every view, more than once.
- `node tools/shot.mjs <page>` prints errors.
- Look at every picture small and squinting for shapes that could be a part of a body, for prison bars, for things that float or poke through each other, for a boy or a hole nobody would find.
- Do not open web pages. Do not commit or push.
