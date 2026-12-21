// Test: how much of the passage should be growth?
//
// Question    How much of the cellar should already be the growth, and should that change on the way in?
// Differs     how much of the walls and the vault is lined between the obstacles
// Held equal  the cellar, its door frames, the four obstacles and where they stand, the lip, its depth and
//             its timing, the light, the start and the end
import { METRICS as M } from '../../06-shared/metrics.js';

export const id = 'run';
export const title = 'How much of the passage should be growth?';
export const question = 'The whole cellar, with the same four obstacles each time. Should the growth be only where it blocks, close in on the way, or be all round from the first step?';

const E = M.cellar.width / 2, W = -E, eye = M.character.eye, S = -M.cellar.length / 2;
const CFG = {
  one: 4.6,                  // it closes from the west wall
  hang: 1.1,                 // it hangs from the vault: burn it, then crouch
  frame: -1.5,               // it closes from both sides inside a door frame
  bend: [-4.2, -6.9],      // staggered: from the east wall, then from the west
  frames: [2.5, -1.5],       // door frames along the way; the second holds an obstacle
  arch: 0.45,              // how thick the last arch is
};
export const room = { kind: 'cellar', frames: CFG.frames, lamp: false };
export const start = room => ({ at: [0, room.bounds.z1 - M.camera.distanceIndoor - 0.2], yaw: 0 });
export const views = {
  gap: (room, depth) => ({ eye: [E * 0.6, eye, CFG.one + depth / 2 + 2], look: [E * 0.72, 1.35, CFG.one + depth / 2], fov: 66, alone: true }),
  hanging: (room, depth) => ({ eye: [0, eye, CFG.hang + depth / 2 + 1.7], look: [0, 1.1, CFG.hang], fov: 66, alone: true }),
  frame: (room, depth) => ({ eye: [0.3, eye, CFG.frame + depth / 2 + 1.6], look: [0, 1.3, CFG.frame], fov: 66, alone: true }),
  bend: (room, depth) => ({ eye: [-0.5, eye, CFG.bend[0] + depth / 2 + 1.5], look: [-0.7, 1.3, CFG.bend[0]], fov: 66, alone: true }),
  end: { eye: [0, eye, S + 1.75], look: [0, 0.75, S], fov: 66, alone: true },
};

// What every variant shares: four obstacles from the one lip, and the last arch.
function obstacles(ctx) {
  const g = ctx.growth, c = CFG;
  g.bulkhead({ run: 'east', at: [W, c.one] }); g.lip({ run: 'east', closes: [E, c.one] }); g.hood({ run: 'east', closes: [E, c.one] });
  g.bulkhead({ run: 'down', at: [0, c.hang] }); g.lip({ run: 'down', closes: [0, c.hang] });
  g.lip({ run: 'east', closes: [0, c.frame], shared: 'frame' }); g.lip({ run: 'west', closes: [0, c.frame], shared: 'frame' });
  g.bulkhead({ run: 'west', at: [E, c.bend[0]] }); g.lip({ run: 'west', closes: [W, c.bend[0]] }); g.hood({ run: 'west', closes: [W, c.bend[0]] });
  g.bulkhead({ run: 'east', at: [W, c.bend[1]] }); g.lip({ run: 'east', closes: [E, c.bend[1]] }); g.hood({ run: 'east', closes: [E, c.bend[1]] });
  lastArch(ctx);
}
// The last arch: a stone wall with a hole the boy can crawl through and she cannot, and a lantern behind it.
function lastArch({ props, room, spot }) {
  const z0 = S + 0.35, z1 = z0 + CFG.arch, w = M.gap.childCrawlWidth / 2, h = M.gap.childCrawl;
  const wall = (x, y) => props.block({ x, y, z: [z0, z1], material: 'stone', name: 'last arch' });
  wall([W, -w], [0, room.height]); wall([w, E], [0, room.height]); wall([-w, w], [h, room.height]);
  spot({ at: [0, z1 + 0.5], radius: 1, prompt: 'look through the hole', say: 'Lantern light on the other side. The boy could crawl through. She could not.' });
}
export const lamp = [0, 0.3, S + 0.02];          // on the floor behind the arch

// panels on one wall, by the middle of each
const line = (g, run, at) => at.forEach(z => g.panel({ run, at: z }));

export const variants = [
  {
    key: 'A', name: 'Only at the obstacles',
    differs: 'Bare brick between the four obstacles. The growth is something that stands in the passage.',
    build(ctx) { obstacles(ctx); },
  },
  {
    key: 'B', name: 'Thickening',
    differs: 'It begins with bare brick and ends with walls, vault and floor edges all growth. The further in, the more it closes round.',
    build(ctx) {
      obstacles(ctx);
      line(ctx.growth, 'east', [1.25, -1.25, -7.5]);
      line(ctx.growth, 'west', [-1.5, -3.75]);
    },
  },
  {
    key: 'C', name: 'Lined throughout',
    differs: 'Walls, vault and floor edges are growth from the first step. The passage itself is the body.',
    build(ctx) {
      obstacles(ctx);
      line(ctx.growth, 'east', [7.5, 4.5, 1.5, -1.25, -7.5]);
      line(ctx.growth, 'west', [7.75, 1.5, -1.25, -3.75]);
    },
  },
];
