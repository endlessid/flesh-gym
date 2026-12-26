// The Flesh, 09F: six ways it shuts him in. Every scene is a list of shots and one function that says where everything is at second t.
//
//   shots    { at, len, who: 'free' | 'taken', cam, see, hear, moves }     len may be left out: it lasts until the next one
//   play(t, w)   puts the stage as it is at second t. Nothing is remembered from one picture to the next
//   cues     [second, w => dust and chips, sound => noise]                 only when the clock runs over them
//   pour(t, dt, w)   what falls all the time
//   shut     when he is shut in. rest: the picture that is left. run: when she starts to run
import { clamp, lerp, smooth } from '../09-shared/stage.js';
import { P, REST, SLAB, SLAM, CUT } from './world.js';
import { strikes, there, small, talks, flow, blend } from './acts.js';

const { slot: O, boy: BOY, her: HER, cell: C } = P, SILL = O.y0, pulse = (t, at, wide) => Math.exp(-(((t - at) / wide) ** 2)), FACE = [HER[0], 1.58, HER[2]];
// ---------------------------------------------------------------- where the camera can be. from, at, fov, and how far off its turning point lies
export const CAM = {
  hers: { from: [0.06, 1.65, 2.92], at: [0.05, 1.40, 0], fov: 50, pivot: 1.7 },
  near: { from: [0.06, 1.60, 1.98], at: [0.05, 1.42, 0], fov: 46, pivot: 1.5 },
  wide: { from: [0.16, 1.58, 3.55], at: [0.02, 1.26, 0], fov: 52, pivot: 2.0 },
  left: { from: [0.12, 1.64, 3.05], at: [0.04, 1.16, 0], fov: 54, pivot: 1.8 },
  lamp: { from: [0.18, 1.56, 3.62], at: [0.00, 1.45, 0], fov: 54, pivot: 2.0 },
};
const HOW = { from: [5.4, 4.7, 4.3], at: [-0.10, 1.10, -0.35], fov: 36, show: { 'pass right': false, 'pass top': false, 'cell right': false, 'cell top': false, rib: false, end: false, yard: false } };
const SEVEN = 'The growth by the opening does not stir.';

export const SCENES = [
  // ================================================================ 1
  {
    id: 'snap', name: 'It snaps shut', hush: 4.4, shut: 6.02, rest: 7.6, run: 11.4,
    idea: 'After the last blow everything stops for a second. Then the growth beside the opening slams across it, from one side.',
    moves: 'One stiff slab, 1.9 by 1.1 m. It slides 1.6 m in a third of a second, and gives a little when it hits the cut stone.',
    left: 'A flat wall of it from the shelf up to the vault; the timber is buried in it. His lantern glows through, dull red, then goes out.',
    good: 'The plainest answer, and the one everybody understands at once. The silence before it does half the work.',
    bad: 'The slowest creature in the story springs like a trap, once. Something earlier has to show that it can.',
    cost: 'Small: one static piece pushed along a line for ten frames in the sequence editor, dust, one camera. The most expensive part is her being thrown back.',
    make: 'A slab, 1.9 × 1.1 × 0.45 m, with one flat end. For the run a whole wall, 2.95 × 2.8 × 0.55 m, used four times.',
    blows: [0.9, 2.6, 4.2],
    shots: [
      { at: 0, who: 'free', cam: CAM.hers, see: `He chops, she talks. ${SEVEN}`, hear: 'The blade, a low groan after each blow, drops falling.', moves: 'The boy and his hatchet.' },
      { at: 3.1, who: 'taken', cam: CAM.near, blend: 0.9, see: 'The camera goes in close. The last blow lands.', hear: 'A blow like all the others. No groan this time.', moves: 'The boy and his hatchet.' },
      { at: 4.55, who: 'taken', cam: CAM.near, see: 'Everything has stopped: its breath, the drops, the sound. He looks up.', hear: 'Nothing at all, for a second.', moves: 'Nothing.' },
      { at: 5.7, who: 'taken', cam: CAM.near, see: 'A flat front of growth slams across the opening from the left, against the cut stone.', hear: 'One heavy, wet slam.', moves: 'One stiff slab slides 1.6 m in a third of a second.' },
      { at: 6.02, who: 'taken', cam: CAM.wide, blend: 0.35, see: 'She is thrown back. Dust. Where the opening was, his light glows dull red through a flat wall.', hear: 'He knocks from inside, three times.', moves: 'Dust, and the light behind it.' },
      { at: 8.6, who: 'free', cam: CAM.hers, blend: 1.0, see: 'She can go up to it. The red glow gets weaker and goes out.', hear: 'One more knock. Then a wet drag in the wall beside her.', moves: 'Only the light.' },
    ],
    lines: [[0.5, 2.4, 'She: “Leave it now. Come out to me.”'], [2.9, 4.1, 'He: “It is nearly through.”'], [8.7, 10.2, 'She: “Can you hear me?”']],
    play(t, w) {
      const S0 = 5.7, D = 0.30, k = clamp((t - S0) / D), hit = S0 + D, a = t - hit; w.still = smooth(4.50, 4.62, t) * (1 - smooth(S0, S0 + 0.08, t)); w.mood = 0.25;
      if (t >= S0 - 0.03) w.slab(REST * (1 - k ** 2.3), a > 0 ? 0.075 * Math.exp(-a * 8) * Math.cos(a * 24) : 0);
      if (a > 0) { w.L.ray = 0; w.L.his = 0.8; const knock = [7.0, 7.6, 8.3, 9.4].reduce((s, q) => s + pulse(t, q, 0.07), 0), low = 1 - smooth(9.2, 10.6, t); w.glow = { at: [0.30, 1.46, SLAM.z1 - 0.04], k: Math.max(0, 0.42 * smooth(0.1, 0.9, a) * low * (1 - 0.45 * knock) * (1 + 0.10 * Math.sin(t * 13) * (1 + 2 * smooth(8.8, 9.8, t)))), r: 0.62 }; w.L.hang = w.L.near = 0.50; }
      w.kick = a > 0 ? 0.055 * Math.exp(-a * 5.5) : 0;
      w.pose('boy', blend(strikes(t, this.blows, { stuck: t > 4.1 ? 0.5 : 0 }), there(BOY, -0.62, FACE), smooth(4.75, 5.15, t)));
      w.pose('her', talks(t, { hand: 0.9 * smooth(0.4, 0.9, t) * (1 - smooth(2.4, 3.0, t)) + 0.8 * smooth(8.9, 9.6, t) * (1 - smooth(10.6, 11.0, t)), back: 0.62 * smooth(0.02, 0.45, a) - 0.50 * smooth(8.7, 9.6, t), guard: smooth(0.0, 0.16, a) * (1 - smooth(1.0, 1.9, a)) }));
    },
    cues: [
      [0.9, w => w.bite(), s => { s.chop(); s.groan(0.1); }], [2.6, w => w.bite(), s => { s.chop(); s.groan(0.3); }], [4.2, w => w.bite(), s => s.chop()], [4.5, null, s => s.quiet(0.04)],
      [5.72, w => w.dust([0.1, 1.55, 0.42], [0.6, 0.35, 0.05], 10, { v: [0.9, 0, 0.8], strong: 0.26 }), s => s.tone({ f: 300, to: 900, d: 0.28, g: 0.16, q: 1.2, rise: 0.2 })],
      [6.00, w => { w.dust([0.55, 1.55, 0.45], [0.35, 0.4, 0.10], 26, { v: [-0.5, 0.05, 1.5], any: 0.6, strong: 0.42, life: 2.8 }); w.dust([0.0, 2.25, 0.40], [1.0, 0.05, 0.1], 10, { v: [0, -0.8, 0.4], strong: 0.30 }); w.chips([0.84, 1.55, 0.42], [0.05, 0.3, 0.1], 46, { v: [-1.0, 0.9, 1.2], any: 1.0 }); }, s => { s.slam(1); s.squelch(1); s.rattle(0.8); }],
      [6.9, null, s => s.air(0.35)], [7.0, null, s => s.thud(0.8)], [7.6, null, s => s.thud(0.8)], [8.3, null, s => s.thud(0.6)], [9.4, null, s => s.thud(0.35)], [10.7, w => w.dust([-1.0, 1.4, 1.6], [0.2, 0.6, 0.3], 6, { v: [0.3, 0, 0] }), s => { s.squelch(0.8); s.groan(0.8); }],
    ],
    how: { ...HOW, marks(t, w) { const o = w.gr.get('slam'), a = [SLAM.x0, SLAM.y0, 0], b = [SLAM.x1, SLAM.y1, SLAM.z1 + 0.05]; w.box(a.map((v, i) => v + (i ? 0 : REST)), b.map((v, i) => v + (i ? 0 : REST)), t < 5.7 ? 'now' : 'was'); if (t >= 5.7) w.box(a, b, 'now', o); else w.box(a, b, 'was'); return { sizes: [], words: [[[t < 5.7 ? -1.7 : 0, 2.62, 0.2], t < 5.7 ? 'It waits here, inside the growth and the side wall' : 'One stiff slab: 1.9 × 1.1 × 0.45 m'], ...(t < 5.7 ? [] : [[[-1.5, 1.05, 0.55], '1.6 m in 0.3 s']])] }; } },
  },
  // ================================================================ 2
  {
    id: 'swing', name: 'Between two swings', hush: 2.3, shut: 8.2, rest: 8.75, run: 11.55,
    idea: 'The last blow sets her lantern swinging, in and out behind a stone pier: a second of light, a second of dark. In the light nothing ever moves; after every dark it has come further.',
    moves: 'Only the lantern. Three copies of one stiff slab are put in place, one in every dark.',
    left: 'A wall in three flat layers under the timber. Whenever her light swings away, his shows through.',
    good: 'She keeps control all the time, and the growth keeps its rule: nobody ever sees it move.',
    bad: 'The player may look away, or light the place with her own fire, and miss it. The lantern has to be the only light she has.',
    cost: 'Small to medium. The pieces are cheap, the dark is not: no light of hers may spoil it, and she must be kept a step back.',
    make: 'A slab, 1.9 × 0.65 × 0.35 m, used three times, and a lantern on a chain of 0.8 m beside a pier. For the run a whole wall, 2.95 × 2.8 × 0.55 m, with a timber across.',
    blows: [0.8, 2.4], start: 2.4, T: 2.1,
    shots: [
      { at: 0, who: 'free', cam: CAM.lamp, see: `He chops, she talks. Her lantern hangs still beside the pier.`, hear: 'The blade, a low groan after each blow.', moves: 'The boy and his hatchet.' },
      { at: 2.4, who: 'free', cam: CAM.lamp, see: 'The last blow goes through the whole wall. Her lantern starts to swing.', hear: 'A thud that shakes the vault, then the chain, squeaking.', moves: 'The lantern.' },
      { at: 3.62, who: 'free', cam: CAM.lamp, see: 'Dark. His flame ducks as well.', hear: 'Something wet and heavy is dragged a little way.', moves: 'Nothing one could see: the first slab is put there.' },
      { at: 4.53, who: 'free', cam: CAM.lamp, see: 'Light. Flat growth stands across a third of the opening, as if it had always been there.', hear: 'The chain. Nothing else.', moves: 'The lantern.' },
      { at: 5.72, who: 'free', cam: CAM.lamp, see: 'Dark.', hear: 'The drag again.', moves: 'The second slab, behind the first.' },
      { at: 6.63, who: 'free', cam: CAM.lamp, see: 'Light. Two thirds. His face is in what is left.', hear: 'He calls her.', moves: 'The lantern.' },
      { at: 7.82, who: 'free', cam: CAM.lamp, see: 'Dark.', hear: 'The drag, and his voice stops.', moves: 'The third slab.' },
      { at: 8.73, who: 'free', cam: CAM.lamp, see: 'Light. A wall with a timber across it.', hear: 'The chain.', moves: 'The lantern.' },
      { at: 9.92, who: 'free', cam: CAM.lamp, see: 'Dark, and now his light shows through the wall, dull red.', hear: 'He knocks, far away.', moves: 'The lantern.' },
    ],
    lines: [[0.3, 2.0, 'She: “Leave it now. Come out to me.”'], [4.7, 5.6, 'She: “…did you see that?”'], [6.75, 7.75, 'He: “It is coming acr—”']],
    leftCam: { from: [0.20, 1.56, 3.62], at: [-0.06, 1.42, 0], fov: 56, pivot: 2.0 },
    lamp(t) { const u = t - this.start; return u <= 0 ? 0 : 0.62 * Math.sin(2 * Math.PI * u / this.T) * smooth(0, 0.12, u); },
    dark(t) { const x = P.hook[0] + (P.drop + 0.145) * Math.sin(this.lamp(t)); return smooth(P.rib.x0 - 0.02, P.rib.x0 - 0.19, x); },
    swaps: [3.975, 6.075, 8.175],
    play(t, w) {
      const n = this.swaps.filter(s => t >= s).length, dark = this.dark(t); w.L.swing = this.lamp(t); w.L.hang = 1.05; w.L.near = 0.8; w.L.air = lerp(0.8, 0.55, dark * smooth(3, 3.5, t));
      const duck = this.swaps.reduce((s, q) => Math.max(s, smooth(q - 0.42, q - 0.18, t) * (1 - smooth(q + 0.30, q + 0.52, t))), 0); w.L.his = w.L.ray = (1 - 0.96 * duck) * 0.85;
      for (let i = 0; i < n; i++) w.put('slab', [-1.06, -0.53, 0][i], 0, [0.055, 0, -0.055][i], 'slab' + (i || ''));
      if (n === 3) { w.L.ray = 0; w.glow = { at: [0.36, 1.44, SLAB.z1 - 0.04], k: 0.40 * smooth(0.25, 0.9, dark) * smooth(9.5, 10, t) * (1 + 0.10 * Math.sin(t * 13)), r: 0.62 }; } w.haze = 1 - 0.92 * dark;
      w.mood = 0.2; w.kick = t > 2.4 ? 0.018 * Math.exp(-(t - 2.4) * 6) : 0;
      // he, too, only changes his place in the dark
      const face = [0.50, C.floor, -0.92]; w.pose('boy', t < 3.975 ? blend(strikes(t, this.blows, { stuck: t > 2.3 ? 0.6 : 0 }), there(BOY, -1.0, [-0.4, 1.6, -0.6]), smooth(3.0, 3.4, t)) : t < 6.075 ? there([0.42, C.floor, -1.30], -0.75, [-0.6, 1.45, 0]) : there(face, 0.10, [0.5, 1.6, 2.5], { lean: 0.22, hands: [[0.40, SILL + 0.035, -0.36], [0.64, SILL + 0.035, -0.34]], empty: true, low: 0.02 }));
      w.pose('her', talks(t, { hand: 0.9 * smooth(0.3, 0.8, t) * (1 - smooth(1.8, 2.3, t)) + 0.9 * smooth(6.9, 7.3, t) * (1 - smooth(8.2, 8.7, t)), back: 0.10 * smooth(4.6, 5.0, t) + 0.25 * smooth(8.8, 9.3, t), guard: 0 }));
    },
    cues: [[0.8, w => w.bite(), s => { s.chop(); s.groan(0.2); }], [2.4, w => { w.bite(); w.dust([0, 2.4, 1.0], [0.9, 0.1, 0.6], 8, { v: [0, -0.4, 0] }); w.chips([0, 2.5, 1.2], [0.8, 0.05, 0.6], 24, { v: [0, -0.3, 0], any: 0.2 }); }, s => { s.chop(); s.slam(0.45); s.rattle(0.5); }],
      ...[3.15, 4.2, 5.25, 6.3, 7.35, 8.4, 9.45, 10.5, 11.5].map((q, i) => [q, null, s => s.creak(i % 2 ? 0.10 : 0.25)]),
      ...[3.975, 6.075, 8.175].map((q, i) => [q - 0.30, w => w.dust([0, 1.5, 0.42], [0.6, 0.25, 0.05], 4, { strong: 0.12 }), s => s.drag(0.8 + 0.2 * i)]), [6.8, null, s => s.voice(5, 1)], [8.45, null, s => s.thud(0.5)], [10.05, null, s => s.thud(0.5)], [10.5, null, s => s.thud(0.35)]],
    how: { ...HOW, from: [4.6, 5.0, 5.2], at: [-0.25, 1.15, 0.6], show: { ...HOW.show, rib: true }, marks(t, w) { const n = SCENES[1].swaps.filter(s => t >= s).length, a = [SLAB.x0, SLAB.y0, 0], b = [SLAB.x1, SLAB.y1, SLAB.z1 + 0.05]; for (const [i, x] of [-1.06, -0.53, 0].entries()) w.box([a[0] + x, a[1], a[2]], [b[0] + x, b[1], b[2]], n === i + 1 ? 'now' : 'was'); w.box([-0.08, -0.86, -0.08], [0.08, 0.02, 0.08], 'now', w.place.lamps.hang); const d = SCENES[1].dark(t) > 0.5 && t > 2.5; return { sizes: [], words: [[[-0.85, 2.55, 2.6], d ? 'The pier is in the way: dark' : 'Only the lantern moves'], [[0.2, 1.0, 0.7], n ? `Put here in the dark: ${n} of 3 copies of one slab` : 'Three places for one slab']] }; } },
  },
  // ================================================================ 3
  {
    id: 'lets-go', name: 'It lets go', hush: 4.0, shut: 9.2, rest: 10.6, run: 12.0,
    idea: 'All this time it has been carrying something: the floor of a grain bin over his head. It stops carrying, and the grain comes down.',
    moves: 'The trunk leans back by a hand’s width. Then a flat heap rises by 1.4 m behind the falling grain, and a slope of it spreads over the shelf; the rest is points and dust.',
    left: 'The opening packed flush with grain, and a heap on her side, under the shelf. Weeks later it sprouts.',
    good: 'The growth does nothing at all, it only stops helping, and the house does the rest. Gold where all the others are red.',
    bad: 'Grain can be dug away, and players will try. It has to be plain that more keeps running down. And the bin it ran out of is now an open hole over his head.',
    cost: 'Medium: a particle effect that has to look like a ton of grain for three seconds; the heap itself is a flat piece that slides up behind it.',
    make: 'A flat heap, 2.95 × 2.2 m, that rises by 1.4 m, a slope for the shelf, 1.5 m wide, and a heap for the floor, 2.3 m wide and 0.6 m high. For the run a wedge of grain, 2.9 m wide and 7.5 m long.',
    blows: [0.8, 2.5],
    shots: [
      { at: 0, who: 'free', cam: CAM.hers, see: 'He chops, she talks.', hear: 'The blade, a low groan after each blow.', moves: 'The boy and his hatchet.' },
      { at: 2.9, who: 'free', cam: { from: [0.06, 1.62, 2.30], at: [0.08, 1.41, 0], fov: 47, pivot: 1.6 }, blend: 1.0, see: 'A thin thread of grain runs down on his shoulder. He brushes it off and looks up.', hear: 'A hiss, hardly louder than breath.', moves: 'A few points.' },
      { at: 5.0, who: 'taken', cam: CAM.near, blend: 0.8, see: 'The thread stops. He looks at her. Behind him the trunk draws back a little.', hear: 'Nothing. Then one board cracks.', moves: 'The stiff trunk leans back by a hand’s width.' },
      { at: 6.3, who: 'taken', cam: CAM.near, see: 'The grain comes down on his side and fills the opening from the bottom. His light turns gold, then goes under.', hear: 'A crack, then a roar.', moves: 'A flat heap rises behind the falling grain; a slope spreads over the shelf.' },
      { at: 9.3, who: 'free', cam: CAM.left, blend: 0.9, see: 'The opening is packed flush. Grain still runs off the shelf.', hear: 'The roar thins out to a hiss.', moves: 'A last trickle.' },
    ],
    lines: [[0.3, 2.0, 'She: “Leave it now. Come out to me.”'], [3.7, 4.9, 'He: “…grain?”'], [5.2, 6.1, 'She: “Get away from there.”'], [10.0, 11.4, 'It has stopped holding up the bin.']],
    level: flow([6.45, C.floor], [6.9, 0.55], [7.7, 1.22], [8.3, 1.42], [9.2, 1.62]), out: flow([7.75, 0], [8.3, 0.35], [9.4, 0.95], [10.6, 1.0]),
    play(t, w) {
      const g = w.use('grain'), lv = this.level(t), pour = smooth(6.32, 6.60, t) * (1 - smooth(8.9, 9.5, t)); g.flood.visible = g.mouth.visible = false; g.set({ level: t > 6.4 ? lv : 0, out: this.out(t), pour, sink: smooth(6.4, 9.6, t), open: smooth(6.25, 6.55, t), time: t, sprout: w.sprout && w.view === 'left' });
      if (t > 2.95 && t < 5.02) { const y0 = 1.30 - 0.03 * Math.sin(t * 9), top = 2.45, fall = smooth(2.95, 3.12, t), end = smooth(4.86, 5.02, t); g.thread.visible = true; g.thread.position.set(BOY[0] + 0.17, lerp(top, y0, fall), BOY[2] + 0.09); g.thread.scale.set(1 - 0.5 * end, Math.max(0.01, (top - y0) * fall * (1 - end)), 1 - 0.5 * end); }
      w.still = 0.8 * smooth(4.9, 5.1, t) * (1 - smooth(6.2, 6.3, t)); w.kick = t > 6.3 ? 0.022 * smooth(6.3, 6.5, t) * (1 - smooth(8.4, 9.6, t)) + 0.03 * Math.exp(-(t - 6.3) * 6) : 0;
      const under = smooth(7.7, 9.0, t); w.L.his = 1 - 0.98 * under; w.L.ray = (1 - under) * (1 - 0.55 * pour); if (t > 7) w.L.hang = w.L.near = lerp(0.62, 0.85, smooth(7.6, 9.4, t));
      if (w.sprout && w.view === 'left') { w.L.air = 1.7; w.L.hang = 0.75; }
      const lets = smooth(6.12, 6.42, t); { const g = w.use('trunk'); g.rotation.x = -0.20 * lets; g.position.y = CUT.hinge[1] - 0.05 * lets; }
      const up = [0.92, Math.max(C.floor, lv - 0.05), -2.42]; w.pose('boy', t < 6.75 ? blend(blend(strikes(t, this.blows), there(BOY, -1.15, t < 5 ? [BOY[0] - 0.1, 2.4, BOY[2]] : FACE, { hands: [null, [BOY[0] + 0.12, 1.32 + 0.03 * Math.sin(t * 11) * (1 - smooth(4.6, 4.9, t)), BOY[2] + 0.16]], lean: 0 }), smooth(3.3, 3.7, t)), small(BOY, -0.6), smooth(6.33, 6.65, t)) : small([lerp(BOY[0], up[0], smooth(6.75, 7.4, t)), up[1], lerp(BOY[2], up[2], smooth(6.75, 7.4, t))], -0.6, 0.75));
      w.pose('her', talks(t, { hand: 0.9 * smooth(0.3, 0.8, t) * (1 - smooth(1.8, 2.3, t)) + 0.9 * smooth(5.1, 5.5, t) * (1 - smooth(6.4, 6.8, t)), back: 0.40 * smooth(6.5, 7.2, t), guard: 0.8 * smooth(6.6, 6.9, t) * (1 - smooth(8.8, 9.6, t)) }));
    },
    pour(t, dt, w) {
      const n = r => { const x = r * dt; return Math.floor(x) + (w.r() < x % 1 ? 1 : 0); };
      if (t > 2.95 && t < 5.0) { w.seeds([BOY[0] + 0.17, 2.30, BOY[2] + 0.09], [0.014, 0.02, 0.014], n(160), { v: [0, -0.6, 0], any: 0.04, life: 0.46 }); w.seeds([BOY[0] + 0.17, 1.31, BOY[2] + 0.10], [0.02, 0.01, 0.02], n(110), { v: [0.12, 0.5, 0.15], any: 0.4, life: 0.5 }); }
      if (t > 6.32 && t < 9.4) { const k = smooth(6.32, 6.6, t) * (1 - smooth(8.7, 9.4, t)); w.seeds([0.10, 2.35, -1.25], [0.85, 0.15, 0.42], n(1500 * k), { v: [0, -2.2, 0.1], any: 0.25, life: 0.75 }); if (w.r() < 16 * dt * k) w.dust([0.05, 1.45, 0.02], [0.6, 0.12, 0.03], 1, { v: [0, 0.10, 0.9], strong: 0.30, colour: [0.42, 0.33, 0.20], life: 2.0 }); }
      const o = SCENES[2].out(t), run = smooth(0.12, 0.35, o) * (1 - 0.93 * smooth(9.3, 10.6, t)) * (1 - 0.8 * smooth(12, 13, t)); if (run > 0.01) w.seeds([0.10, SILL + 0.03, 0.385], [0.68, 0.02, 0.012], n(620 * run), { v: [0, -0.1, 0.22], any: 0.08, life: 0.65 });
    },
    cues: [[0.8, w => w.bite(), s => { s.chop(); s.groan(0.2); }], [2.5, w => w.bite(), s => { s.chop(); s.creak(0.3); }], [2.95, null, s => s.pour(2.0, 0.10)], [4.95, null, s => s.quiet(0.08)], [5.95, null, s => s.creak(0.7)],
      [6.28, w => { w.dust([0.1, 1.5, 0.05], [0.6, 0.12, 0.05], 12, { v: [0, 0, 1.3], strong: 0.34, colour: [0.42, 0.33, 0.20] }); }, s => { s.crack(1); s.slam(0.55); s.rumble(0.9, 0.1); }], [6.40, null, s => s.pour(3.3, 0.62)], [9.1, null, s => { s.rumble(0, 0.5); s.pour(2.6, 0.12); }]],
    leftCam: { from: [0.14, 1.70, 3.35], at: [0.05, 1.02, 0.05], fov: 54, pivot: 1.9 },
    how: { ...HOW, from: [6.6, 3.1, 1.9], at: [0, 1.95, -0.80], fov: 42, marks(t, w) { const g = w.parts.grain(), lv = t > 6.4 ? SCENES[2].level(t) : C.floor, s = P.w - 0.02; if (t > 6.4) w.box([-s, C.floor, C.z0 + 0.03], [s, Math.max(lv, C.floor + 0.02), -0.02], 'now'); w.box([-s, C.floor, C.z0 + 0.03], [s, 1.62, -0.02], 'was'); return { sizes: [], words: [[[0, 3.62, -1.0], t < 6.3 ? 'A grain bin, on what the trunk carries' : 'The bin runs empty'], [[-0.6, 0.55, -0.9], t < 6.4 ? 'The heap will rise to here' : `This flat heap rises: ${(lv - C.floor).toFixed(1)} m of 1.4 m`], ...(t > 7 ? [[[1.0, lv + 0.75, -2.4], 'He rides up on it']] : [])] }; } },
  },
];
export { pulse, HOW, SEVEN, FACE, SILL };
