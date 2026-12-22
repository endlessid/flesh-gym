// Test: where does the growth leave its doorway?
//
// Question    Where should the one way on sit in an open room?
// Differs     where the body stands, and so which wall it closes against
// Held equal  the room, the start, the light, the lip, its depth and its timing. In every layout the
//             body reaches from wall to wall and the back door can only be reached through the slit
import { METRICS as M } from '../../06-shared/metrics.js';

export const id = 'granary';
export const title = 'Where does the growth leave its doorway?';
export const question = 'The body has sealed off the back door. One gap is left, between its edge and a wall. Where should that gap be?';
export const room = { kind: 'granary', props: ['sacks', 'barrel', 'pitchfork'] };

const E = M.granary.width / 2, N = -M.granary.depth / 2;      // the east wall and the north wall
const CFG = {
  slit: -1.25,             // where along the east wall the lip closes in A and C: between two wall posts
  lane: 1.1,               // where the long side of the body in C stands: it leaves a lane of at least METRICS.corridor.min
  porch: 1.5,              // where along the north wall it closes in B
};
const eye = M.character.eye;

export const start = { at: [0, 2.1], yaw: 0 };
const goal = ({ spot }) => spot({ at: [0, N + 0.7], prompt: 'try the back door', say: 'The back door. You got through.' });

export const variants = [
  {
    key: 'A', name: 'Across the room',
    differs: 'It runs from the west wall across the middle, over both posts, and leaves its gap at the east wall.',
    views: { gap: (room, depth) => ({ eye: [2.95, eye, CFG.slit + depth / 2 + 2], look: [3.15, 1.4, CFG.slit + depth / 2], fov: 66, alone: true }) },
    build(ctx) {
      const g = ctx.growth;
      g.panel({ run: 'east', at: 0 });
      g.bulkhead({ run: 'east', at: [-3.5, 0] });
      g.bulkhead({ run: 'east', at: [-2, 0.25] });
      g.bulkhead({ run: 'east', at: [-0.5, 0.25] });
      g.bulkhead({ run: 'east', at: [1, -0.5] });
      g.skirt({ run: 'south', at: [-1.5, 0.5] });
      g.skirt({ run: 'north', at: [0.5, -0.5] });
      g.lip({ run: 'east', closes: [E, CFG.slit] });
      g.hood({ run: 'east', closes: [E, CFG.slit] });
      goal(ctx);
    },
  },
  {
    key: 'B', name: 'Around the back door',
    differs: 'It stands round the back door like a porch and leaves most of the room free. Its gap is at the north wall.',
    views: { gap: (room, depth) => ({ eye: [3.2, eye, -2.95], look: [1.9, 1.35, -4.42], fov: 72, alone: true }) },
    build(ctx) {
      const g = ctx.growth, x = CFG.porch;
      g.panel({ run: 'south', at: -2.25 });
      g.bulkhead({ run: 'south', at: [-1.75, -4] });
      g.bulkhead({ run: 'east', at: [-1.75, -2.25] });
      g.bulkhead({ run: 'east', at: [-0.25, -2] });
      g.bulkhead({ run: 'north', at: [x, -2] });
      g.skirt({ run: 'west', at: [-2, -3] });
      g.skirt({ run: 'south', at: [0.5, -1.75] });
      g.lip({ run: 'north', closes: [x, N], front: 1 });
      g.hood({ run: 'north', closes: [x, N] });
      goal(ctx);
    },
  },
  {
    key: 'C', name: 'Along the wall',
    differs: 'It fills the middle and the west of the room. A lane is left along the east wall, and the gap is half way down it.',
    views: { gap: (room, depth) => ({ eye: [2.95, eye, CFG.slit + depth / 2 + 2], look: [3.15, 1.4, CFG.slit + depth / 2], fov: 66, alone: true }) },
    build(ctx) {
      const g = ctx.growth;
      for (const x of [-3.5, -2, -0.5]) { g.bulkhead({ run: 'east', at: [x, 0.5] }); g.bulkhead({ run: 'east', at: [x, -3] }); }
      for (const z of [0.75, -0.75, -2.25]) g.bulkhead({ run: 'north', at: [CFG.lane, z] });
      g.bulkhead({ run: 'east', at: [CFG.lane, CFG.slit] });
      g.fill({ x: [-4, CFG.lane - 0.15], z: [-2.9, 0.4] });
      g.skirt({ run: 'south', at: [-1.5, 0.75] });
      g.lip({ run: 'east', closes: [E, CFG.slit] });
      g.hood({ run: 'east', closes: [E, CFG.slit] });
      goal(ctx);
    },
  },
];
