// The Flesh, 09F: the run. The same for all six: back along the passage, up the steps, a look over her shoulder. What differs is how the
// passage closes behind her. u is the number of seconds since she started; everything is a plain function of it.
import { clamp, lerp, smooth } from '../09-shared/stage.js';
import { P, WALL } from './world.js';
import { runs, runZ, floorAt, there } from './acts.js';

export const RUN = 6.4, OUT = 3.35;                                 // how long it takes, and when she reaches the arch
const S1 = 2.75, S2 = 4.95, S3 = 7.10, ARCH = P.end + 0.10, slide = (u, at, d = 0.28) => 1 - clamp((u - at) / d) ** 2.2, kickAt = (u, list, k = 0.045) => list.reduce((s, q) => s + (u > q ? k * Math.exp(-(u - q) * 6) : 0), 0);
// the camera goes ahead of her and looks back, then waits in the yard
const ahead = (u, far = 2.35) => { const z = runZ(u + 0.12), c = Math.min(z + far, P.out + 1.7); return { from: [0.20, 1.46 + 1.05 * floorAt(c), c], at: [-0.02, 1.16 + 0.35 * floorAt(z), z - 0.9], fov: 60 }; };
const TAIL = 1.75, behind = u => { const z = runZ(u), c = Math.max(0.95, z - TAIL); return { from: [0.42, 1.62, c], at: [-0.10, 1.36 + 0.55 * smooth(6, 9.4, z), z + 3.0], fov: 60 }; };
export const YARD = { from: [0.92, 3.72, 15.05], at: [0.02, 1.26, 10.3], fov: 50 };
// the one passage that stays open: look into it, down to the door at its far end
export const INTO = { from: [0.52, 2.34, 13.9], at: [-0.02, 1.10, 5.2], fov: 38 };
export const outCam = YARD;
const LOOKS = [{ at: 0, who: 'free', cam: u => ahead(u) }, { at: OUT, who: 'free', cam: () => YARD }, { at: 5.0, who: 'taken', cam: () => YARD }];
const legs = (a, b, c) => LOOKS.map((l, i) => ({ ...l, ...[a, b, c][i], run: true }));

// for the cutaway: a whole wall's outline with its front at z
const wallAt = (w, z, ink) => w.box([-P.w + 0.02, 0.02, z - WALL.deep], [P.w - 0.02, P.h - 0.02, z + 0.06], ink);
// the run nobody sees: when it slaps, and where the front of the wall stands then, always well behind the camera. IN_YARD: from here on the camera looks back
const SLAPS = [1.15, 1.95, 2.70, 3.90], CLOSER = SLAPS.map(q => Math.max(0.62, runZ(q) - TAIL - 0.75)), IN_YARD = 4.6;
export const RUNS = {
  // the slab was one of many: a whole wall of it comes out of the side, four times
  snap: {
    title: 'The passage slams shut behind her, piece by piece.',
    shots: legs({ see: 'She runs. Behind her a flat wall comes out of the side, and another, each one a step too late.', hear: 'A slam at every one, nearer and nearer.', moves: 'The same stiff wall, sliding in from the left and the right in turn.' }, { see: 'She is on the steps when the last one shuts the arch.', hear: 'The last slam, under the open sky.', moves: 'The same wall.' }, { see: 'She turns round. The arch is a flat wall of it.', hear: 'Wind.', moves: 'Nothing.' }),
    at: [1.42, 2.22, 2.92, 4.05], z: [S1, S2, S3, ARCH],
    play(u, w) { const last = this.at.filter(q => u > q - 0.02).length - 1; this.at.forEach((q, i) => { if (u > q - 0.02 && (i >= last - 1 || w.view === 'how')) w.put('wall', (i % 2 ? 3.05 : -3.05) * slide(u, q), 0, this.z[i], 'wall' + (i || '')); }); w.L.hang = w.L.near = u > this.at[0] + 0.1 ? 0 : 0.6; w.L.lamp0 = u > this.at[1] + 0.2 ? 0 : 1; w.L.lamp1 = u > this.at[2] + 0.75 ? 0 : 1; w.kick = kickAt(u, this.at.map(q => q + 0.28)); },
    cues: () => RUNS.snap.at.map((q, i) => [q + 0.27, w => { const z = RUNS.snap.z[i]; w.dust([i % 2 ? -1 : 1, 1.2, z + 0.15], [0.3, 0.9, 0.05], 16, { v: [i % 2 ? 0.6 : -0.6, 0, 1.6], strong: i > 2 ? 0.55 : 0.32, colour: i > 2 ? [0.55, 0.50, 0.44] : undefined }); w.chips([i % 2 ? -1.3 : 1.3, 1.2, z + 0.1], [0.05, 0.9, 0.1], 24, { v: [0, 0.6, 1.4] }); }, s => { s.slam(i > 2 ? 1 : 0.8); s.squelch(0.8); }]),
    marks(u, w) { this.at.forEach((q, i) => wallAt(w, this.z[i], u > q ? 'now' : 'was')); }, words: [[[0, 3.05, S2 + 0.2], 'One stiff wall, used four times']],
  },
  // lamp by lamp the light goes, and every time it comes back the wall stands nearer
  swing: {
    title: 'The lamps go out one after the other. In every dark it has come nearer.',
    shots: legs({ see: 'She runs. The lamps behind her go out, flare up once, and there it stands, nearer. Then they are out.', hear: 'Her steps. A drag in every dark.', moves: 'Nothing one could see: the same wall is put in a new place while it is dark.' }, { see: 'She comes out into the daylight.', hear: 'Her breath.', moves: 'Nothing.' }, { see: 'She turns round. The passage is dark. Just as far in as the daylight reaches, it stands.', hear: 'One last drag, then nothing.', moves: 'Nothing.' }),
    play(u, w) {
      const dead = (q, back) => (u < q ? 1 : u < q + 0.30 ? 0 : u < q + 0.30 + back ? 1.5 : 0); w.L.swing = 0.62 * Math.sin(2 * Math.PI * (11.55 - 2.4 + u) / 2.1); w.L.hang = w.L.near = dead(0.75, 0.34); w.L.lamp0 = dead(1.75, 0.34); w.L.lamp1 = dead(2.75, 0.34); w.L.air = 0.42 + 0.3 * smooth(OUT, OUT + 0.3, u); w.L.day = lerp(1, 0.30, smooth(2.6, 3.2, u)); w.haze = 0.3;
      const z = u < 0.9 ? null : u < 1.95 ? 1.35 : u < 2.95 ? 4.35 : u < 4.4 ? 7.0 : 8.35; if (z !== null) { w.put('wall', 0, 0, z); const b = w.use('timber'); b.position.set(0, 1.72, z + 0.02); b.rotation.set(0.06, 0.02, 0.11); }
      w.place.lamps.lamp1.rotation.z = 0.2 * Math.sin(u * 4) * smooth(2.6, 3, u);
    },
    cues: () => [[0.80, null, s => s.drag(0.8)], [1.80, null, s => s.drag(0.95)], [2.80, null, s => s.drag(1)], [4.35, null, s => s.drag(0.7)]],
    marks(u, w) { const z = u < 0.9 ? 0 : u < 1.95 ? 1 : u < 2.95 ? 2 : u < 4.4 ? 3 : 4; [1.35, 4.35, 7.0, 8.35].forEach((q, i) => wallAt(w, q, i + 1 === z ? 'now' : 'was')); }, words: [[[0, 3.05, 4.6], 'One wall, put nearer in every dark']],
  },
  // the grain runs after her
  'lets-go': {
    title: 'The grain finds every crack in the vault and runs after her.',
    shots: legs({ see: 'She runs. Grain breaks through the vault behind her, and a slope of it follows at her heels.', hear: 'A roar, close behind.', moves: 'One long flat wedge slides along the floor. The rest is points and dust.' }, { see: 'She is on the steps when it runs out of the arch after her.', hear: 'The roar turns into a hiss.', moves: 'The wedge, then a slope that is put in its place under the dust.' }, { see: 'She turns round. The arch is full to the height of her chest, and the first steps are gone.', hear: 'A hiss that thins out.', moves: 'A last trickle.' }),
    play(u, w) { const g = w.use('grain'), z = Math.min(runZ(u) - 0.72, P.end - 0.2); g.flood.visible = u > 0.35 && u < 5.2; g.flood.position.set(0, -0.55 * (1 - smooth(0.35, 1.0, u)), Math.max(1.3, z)); g.mouth.visible = u > 3.5; const m = smooth(3.55, 4.75, u); g.mouth.position.set(0, -1.05 * (1 - m), P.out); g.set({ level: 1.62, out: 1, sink: 1, open: 1, time: u }); w.L.hang = w.L.near = 1 - smooth(0.7, 0.9, u); w.L.lamp0 = 1 - smooth(2.2, 2.45, u); w.L.lamp1 = 1 - smooth(3.3, 3.6, u); w.kick = 0.014 * smooth(0.3, 0.6, u) * (1 - smooth(3.4, 4.8, u)); },
    pour(u, dt, w) { const n = r => { const x = r * dt; return Math.floor(x) + (w.r() < x % 1 ? 1 : 0); }, z = runZ(u); if (u > 0.3 && u < 3.4) { w.seeds([0, 2.45, z - 1.35], [0.9, 0.15, 0.35], n(1100), { v: [0, -1.8, 0.6], any: 0.3, life: 0.75 }); if (w.r() < 22 * dt) w.dust([0, 0.9, z - 1.0], [0.9, 0.6, 0.2], 1, { v: [0, 0.1, 1.3], strong: 0.26, colour: [0.42, 0.33, 0.20], life: 1.6 }); } if (u > 3.5 && u < 5.3) { const k = 1 - smooth(4.4, 5.3, u); if (w.r() < 20 * dt * k) w.dust([0, 0.8, P.out + 0.1], [0.5, 0.5, 0.1], 1, { v: [0, 0.2, 1.1], strong: 0.34, colour: [0.62, 0.52, 0.36], life: 1.9 }); w.seeds([0, 0.85, P.out + 0.35], [0.6, 0.1, 0.4], n(420 * k), { v: [0, 0.1, 1.0], any: 0.3, life: 0.8 }); } },
    cues: () => [[0.1, null, s => { s.crack(0.8); s.pour(3.9, 0.7); s.rumble(0.8, 0.15); }], [3.9, null, s => { s.rumble(0, 0.5); s.pour(2.2, 0.16); }]],
    marks(u, w) { const z = w.parts.grain().flood.position.z; if (u > 0.4 && u < 5) w.box([-P.w + 0.02, 0.01, Math.max(0.05, z - 7.5)], [P.w - 0.02, 1.45, z], 'now'); }, words: [[[0, 1.9, 5.0], 'One wedge of grain, 7 m long, slides after her']],
  },
  // the vault goes, stone after stone
  fells: {
    title: 'The crack runs along the vault, and the vault comes down behind her.',
    shots: legs({ see: 'She runs. The crack overtakes her along the vault, and behind her it comes down in heaps.', hear: 'Stone, nearer and nearer.', moves: 'Loose stones, and three heaps that are there when the dust thins.' }, { see: 'She is on the steps when the arch goes.', hear: 'A last, long fall of stone.', moves: 'Loose stones, and one more heap in the dust.' }, { see: 'She turns round. The arch is blocked with broken stone.', hear: 'Pebbles, settling.', moves: 'Nothing.' }),
    at: [1.25, 2.02, 2.72, 3.85],
    play(u, w) { w.use('cracks').reach(2.2 + 8.2 * smooth(0, 2.2, u)); w.use('fall').set(9); this.at.forEach((q, i) => { if (u > q + 0.34) w.use('rubble', i); }); for (let i = 0; i < 4; i++) { const o = w.use('drop' + i); o.set(u - this.at[i]); } w.L.hang = w.L.near = 1 - smooth(1.2, 1.4, u); w.L.lamp0 = 1 - smooth(2.1, 2.3, u); w.L.lamp1 = 1 - smooth(3.0, 3.2, u); w.kick = kickAt(u, this.at.map(q => q + 0.55), 0.05); },
    cues: () => RUNS.fells.at.map((q, i) => [q + 0.42, w => { const z = [2.9, 5.4, 7.7, P.end + 0.5][i], y = i > 2; w.dust([0, 0.8, z + 0.3], [1.0, 0.7, 0.2], 26, { v: [0, 0.1, 1.5], any: 0.5, strong: y ? 0.60 : 0.42, colour: y ? [0.58, 0.55, 0.50] : undefined, life: 2.6 }); w.chips([0, 0.6, z], [0.9, 0.5, 0.2], 40, { v: [0, 1.0, 1.6], any: 1.2 }); }, s => { s.slam(0.9); s.crack(0.9); s.rattle(1); }]),
    words: [[[0, 1.6, 5.4], 'Heaps that are swapped in under the dust']],
  },
  // she never sees it: the camera stays at her back, and only the light behind her goes
  back: {
    title: 'She never sees it. What is behind her goes dark, slap after slap.',
    shots: LOOKS.map((l, i) => ({ ...l, run: true, ...[{ cam: u => behind(u), see: 'She runs, and this time the camera stays behind her: nobody sees what follows. The light at her back goes out, slap after slap.', hear: 'A wet slap, nearer each time.', moves: 'Nothing. Lamps go out.' }, { cam: u => u < IN_YARD ? { from: [0.40, 1.95 + floorAt(runZ(u) - 1.5), runZ(u) - 1.75], at: [-0.1, 1.7 + floorAt(runZ(u) + 1), runZ(u) + 2.4], fov: 60 } : YARD, see: 'Up the steps, into the daylight.', hear: 'One more, right behind her.', moves: 'Nothing.' }, { see: 'She turns round. It has filled the stairs, up to the step behind her heels.', hear: 'Wind.', moves: 'Nothing. It was put there while she had her back to it.' }][i] })),
    play(u, w) { w.wall = false; w.hide('front'); const at = SLAPS, n = at.filter(q => u >= q).length, yard = u >= IN_YARD; w.put('wall', 0, 0, yard ? P.end + 0.05 : n ? CLOSER[n - 1] : 0.60); if (yard) w.show('stair'); w.L.hang = w.L.near = u > at[0] ? 0 : 0.6; w.L.lamp0 = u > at[1] ? 0 : 1; w.L.lamp1 = u > at[2] + 0.35 ? 0 : 1; w.kick = kickAt(u, at, 0.028); w.L.air = 1 + 1.2 * smooth(2.6, 3.4, u) * (1 - smooth(4.5, 4.7, u)); w.boy.group.visible = false; w.place.his.visible = false; w.L.his = w.L.ray = 0; },
    cues: () => SLAPS.map((q, i) => [q, null, s => { s.slam(0.5 + 0.14 * i); s.squelch(0.8 + 0.1 * i); }]),
    marks(u, w) { const n = u >= IN_YARD ? 5 : SLAPS.filter(q => u >= q).length; [...CLOSER, P.end + 0.05].forEach((q, i) => wallAt(w, q, i + 1 === n ? 'now' : 'was')); }, words: [[[0, 3.05, 5.0], 'The same wall, a step nearer at every slap']],
  },
  // nothing comes. The door holds
  door: {
    title: 'Nothing follows her. The door holds, and it is quiet.',
    shots: LOOKS.map((l, i) => ({ ...l, run: true, ...[{ cam: u => ahead(u, 2.5), see: 'She backs away, then runs. Nothing comes: the door stands at the far end, barred, in the light of her lantern.', hear: 'He knocks. Each time weaker. She hears it less with every step.', moves: 'Nothing.' }, { see: 'She comes out into the daylight.', hear: 'One more knock, hardly to be heard.', moves: 'Nothing.' }, { cam: () => INTO, blend: 0.9, see: 'She turns round. The passage is as it was: lamps, stone, a barred door.', hear: 'She listens. Nothing.', moves: 'Nothing.' }][i] })),
    play(u, w) { w.use('door').set({ open: 0, down: 1, damp: 0.35 + 0.5 * smooth(0, 6, u), push: 0.085 }); w.put('fill', 0, 0, 0.085); w.put('push', 0, 0, -0.225); w.L.his = w.L.ray = 0; w.boy.group.visible = w.view === 'how'; w.L.hang = w.L.near = 0.95; w.kick = 0; },
    cues: () => [[0.7, null, s => s.wood(0.5)], [1.9, null, s => s.wood(0.32)], [3.3, null, s => s.wood(0.18)], [4.6, null, s => s.wood(0.08)]],
    words: [[[0, 1.6, 0.4], 'The door holds. Nothing moves']],
  },
};
// what is the same for everybody: she runs, the yard is lit, he is where he was left
export function playRun(id, u, w) { const R = RUNS[id]; w.L.yard = smooth(OUT - 0.1, OUT + 0.1, u); w.L.day = 1; w.pose('her', runs(u)); if (id !== 'back' && id !== 'door') { w.L.ray = 0; w.L.his = 0.4; } R.play(u, w); if (u > OUT) w.drip = 0; if (u > OUT + 0.4 && w.view !== 'how' && id !== 'door') w.hide('front', 'cell', 'stump', 'slam', 'slab', 'slab1', 'slab2'); }
export { WALL };
