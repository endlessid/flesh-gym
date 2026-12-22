# Building with the pieces, 07A

The page is an asset request: it shows which models are needed, how big they are, how the one working part
works, and how a room is put together from them. Shapes are a direction, not a final sculpt.

## The models

| Model | Kind | What it is for |
|---|---|---|
| Divider | general | blocks the way, floor to ceiling. Half inside a wall it narrows a passage |
| Lip | general, works | closes a gap against a bare, straight wall, from one side. Fire dries it and it shrinks. It reaches the wall above the gap |
| Breakthrough | one-off | where the growth came up through the granary floor. Takes the place of one Divider |
| Boy's place | one-off | only an outlined space here. Designed on 07B |

Thin growth on the walls of the cellar's far end is dressing. It is grey in "By piece" and is not counted.

## Moving or adding a piece

Open `layout.js`. One line is one placed model: `[model, x, z, turn, options]`.

```js
['divider', 0.9, -0.5, 27],                          // metres from the middle of the room, degrees about the upright axis
['lip', -C, -0.3, 180, { mirror: true }],            // a lip's own origin is the wall it closes against, at the middle of the gap
```

- With turn 0 a Divider runs west to east, heavy end west, and a Lip closes against a wall on its east side.
- `mirror` swaps front and back. `scale` is only needed where a model should not be fitted to the ceiling; it has
  to stay inside `METRICS.pieces.scale`.
- Let ends overlap: about 0.4 m between two Dividers, and the root of a Lip inside a Divider.
- Never close a gap from both sides, and keep `METRICS.corridor.min` of clear floor before and behind a Lip.
- Look at the result from the front in "Finished". A long upright crease where two pieces meet competes with the
  real gap: overlap them more, or put a post in front of the join.
- Keep the last 3 m of the cellar free, 4 m for the sunken bay. That is the boy's place.

Counts, sizes and totals on the page are read from the layouts and the meshes. Nothing has to be typed again.

## Changing a model

`pieces.js` describes each model once, as a distance to its skin in its own coordinates, and meshes it once.
Folds belong to the model, so every copy is the same mesh. The words on the cards are in `MODELS` in the same file.

| File | Job |
|---|---|
| `pieces.js` | the models, their folds, how the lip shrinks, the words on the cards |
| `layout.js` | the two rooms' layouts, the count, and the melt into one body |
| `room.js` | walls, floors, light and figures |
| `main.js` | views, labels, dimension lines, burning, panel |

## Checking it

`node tools/shot.mjs "07a-pieces/index.html?auto=1&place=cellar&show=pieces&view=above" --eval "await __pieces.ready" --out /tmp/x.png`

Address: `place` granary or cellar, `show` finished, pieces or laid, `oneoffs` 1 or 2, `view`, `burn=1`, `auto=1` to
stop the clock. `window.__pieces` has the same: `place`, `show`, `oneoffs`, `view`, `card`, `burn`, `step(seconds)`, `state()`.
`state().lips` gives the narrowest gap of every lip, measured on the mesh.
