# Building layouts for 06B

A test asks one question about space and answers it two or three ways in the same room. Everything is built
from five parts, and only one of them, the lip, ever moves.

## The parts

| Part | Works? | What it is for |
|---|---|---|
| `panel` | no | lines about 3 m of a wall, curling onto the ceiling and the edge of the floor |
| `bulkhead` | no | runs out into the room, floor to ceiling, about 1.5 m at a time |
| `hood` | no | carries the body over the top of a gap and onto the wall behind it |
| `skirt` | no | runs out over the floor |
| `lip` | yes | the edge that nearly touches something. Fire dries it and it shrinks back, then it soaks up and shuts. Cuts scar it, and the third cut shuts it for good |

Parts are melted into one field and meshed once, so there are no joins to hide in the sketch. In a real build
there are. `notes/production-review.md` says how they could be hidden.

## Adding a layout

Open a file in `tests/` and add a variant:

```js
{
  key: 'D', name: 'Short name', differs: 'One line: what is different here.',
  build(ctx) {
    const g = ctx.growth;
    g.panel({ run: 'east', at: 0 });                      // on the west wall, growing east. at: its middle along the wall
    g.bulkhead({ run: 'east', at: [-2, 0] });             // from this place on the floor, 1.5 m to the east
    g.lip({ run: 'east', closes: [E, 0] });               // its edge ends just short of the wall at E
    g.hood({ run: 'east', closes: [E, 0] });              // one hood over every lip that is not inside a door frame
  },
}
```

- `run` is the way a part grows, away from its root: `east`, `west`, `north`, `south`, and `down` for a lip or
  bulkhead that hangs from the vault.
- A lip beside a wall lets a little light through on the side she comes from, so that the slit reads as a way on. If that
  is not the side nearer the start, say so: `front: 1` or `front: -1`.
- Two lips that meet in the middle share a name: `shared: 'middle'`.
- Leave at least `METRICS.corridor.min` of clear floor wherever she turns or the camera has to follow.
- A new test is a new file listed in `tests/index.js`. It exports `id`, `title`, `question`, `room`, `start` and
  `variants`. Add a card for each variant in `costs.js`.

## Which file does what

| File | Job |
|---|---|
| `growth.js` | the parts, the lip, collision, fire and blade. Tunables in `CFG` |
| `field.js` | shapes, folds and the mesher |
| `room.js`, `world.js` | the granary, the cellar, props, and what is solid |
| `main.js` | camera, figure, keys, panel, automation |
| `clay.js` | the plain material. `L` swaps in the finished skin from `../06-shared/skin.js` |
| `fx.js` | fire, steam, sound |

Sizes come from `../06-shared/metrics.js`. The lip's own sizes, including the depths `T` steps through, are in
`METRICS.lip`.

## Checking it

`node tools/shot.mjs "06b-space/index.html?test=granary&variant=A&auto=1&hud=0" --eval "..."` opens a layout
with the clock stopped. `window.__flesh` drives it: `teleport(x, z, yaw)`, `move(dx, dz, seconds)`, `fire()`,
`cut()`, `step(seconds)`, `depth(metres)`, `view(name)`, `state()`.

A layout is sound when, at every depth: she cannot pass before fire, she can after one burst (two if the slit is
deeper than a burst reaches), she cannot once it has shut, she still can after two cuts, and never after three.
