// Test: in a passage, does it close from one side or from both?
//
// Question    Which reads and plays better where the whole space is a passage?
// Differs     which walls the lips grow from, and how many bursts the way takes
// Held equal  the cellar, the start, the light, the lip, the width of the gap, its depth and its timing
import { METRICS as M } from '../../06-shared/metrics.js';

export const id = 'passage';
export const title = 'In a passage, does it close from one side or from both?';
export const question = 'A cellar passage. The growth shuts it from one wall, from both, or twice in a row from opposite walls. Which one is right down here?';
export const room = { kind: 'cellar', length: 10, frames: 0 };

const E = M.cellar.width / 2, W = -E, eye = M.character.eye;
const CFG = { at: -1.2, step: M.corridor.min };          // where the way closes, and how much clear floor lies between two staggered lips

export const start = room => ({ at: [0, room.bounds.z1 - M.camera.distanceIndoor - 0.2], yaw: 0 });
const goal = ({ spot, room }) => spot({ at: [0, room.bounds.z0 + 0.9], prompt: 'look back', say: 'The far end of the passage. You got through.' });
const closeUp = (x, z) => (room, depth) => ({ eye: [x * 0.6, eye, z + depth / 2 + 2], look: [x * 0.72, 1.35, z + depth / 2], fov: 66, alone: true });

export const variants = [
  {
    key: 'A', name: 'One side',
    differs: 'It grows from the west wall only and nearly touches the bare brick opposite. One burst.',
    views: { gap: closeUp(E, CFG.at) },
    build(ctx) {
      const g = ctx.growth, z = CFG.at;
      g.panel({ run: 'east', at: z + 1 }); g.panel({ run: 'east', at: z - 1 });
      g.bulkhead({ run: 'east', at: [W, z] });
      g.lip({ run: 'east', closes: [E, z] }); g.hood({ run: 'east', closes: [E, z] });
      goal(ctx);
    },
  },
  {
    key: 'B', name: 'Both sides',
    differs: 'It grows from both walls and its two edges meet in the middle. One burst dries both.',
    views: { gap: closeUp(0, CFG.at) },
    build(ctx) {
      const g = ctx.growth, z = CFG.at;
      g.panel({ run: 'east', at: z }); g.panel({ run: 'west', at: z });
      g.lip({ run: 'east', closes: [0, z], shared: 'middle' }); g.lip({ run: 'west', closes: [0, z], shared: 'middle' });
      g.hood({ run: 'east', closes: [E, z] }); g.hood({ run: 'west', closes: [W, z] });
      goal(ctx);
    },
  },
  {
    key: 'C', name: 'Staggered',
    differs: `It closes from the west, and ${CFG.step} m further on from the east. The way bends and takes two bursts.`,
    views: { gap: (room, depth) => closeUp(E, CFG.at + (depth + CFG.step) / 2)(room, depth) },
    build(ctx) {
      const g = ctx.growth, d = (ctx.depth + CFG.step) / 2, near = CFG.at + d, far = CFG.at - d;
      g.panel({ run: 'east', at: near + 1 }); g.panel({ run: 'west', at: far - 1 });
      g.bulkhead({ run: 'east', at: [W, near] }); g.bulkhead({ run: 'west', at: [E, far] });
      g.lip({ run: 'east', closes: [E, near] }); g.hood({ run: 'east', closes: [E, near] });
      g.lip({ run: 'west', closes: [W, far] }); g.hood({ run: 'west', closes: [W, far] });
      goal(ctx);
    },
  },
];
