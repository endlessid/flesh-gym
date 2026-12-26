// The Flesh, 09F: the other three scenes. The trunk comes down, it happens behind her back, she shuts the door herself.
import { clamp, lerp, smooth } from '../09-shared/stage.js';
import { P, CUT } from './world.js';
import { strikes, there, small, onAllFours, talks, pushes, track, blend } from './acts.js';
import { CAM, HOW, FACE } from './scenes.js';
import { FILL } from './growth.js';

const { slot: O, boy: BOY, her: HER, cell: C, door: D } = P;
export const MORE = [
  // ================================================================ 4
  {
    id: 'fells', name: 'He fells it', hush: 3.6, shut: 7.72, rest: 10.2, run: 12.0,
    idea: 'He gets what he wanted. The trunk he has been cutting comes down over his head, against the inside of the opening, and the vault it carried cracks.',
    moves: 'One stiff trunk on a hinge. Nine loose stones fall on her side.',
    left: 'The trunk shuts the opening from behind, his hatchet pinned in the last crack, edge out. A gap in the vault, stones on the floor.',
    good: 'It is his own doing, and the player sees it coming before he does. Everybody knows how a tree falls.',
    bad: 'Nobody strikes back here, so it says less about what the growth is. It is also the loudest of the six.',
    cost: 'Medium: one hinge in the sequence editor, a second, broken version of the vault, and the hardest piece of acting for the boy. The loose stones can be left to the physics.',
    make: 'A trunk, 1.6 m high above the cut, 0.8 m broad there and 1.4 m at the top. A gap of about 1 m in the vault, nine stones of 0.2 to 0.4 m, and four heaps of broken stone for the run.',
    blows: [0.8, 2.2, 3.7],
    shots: [
      { at: 0, who: 'free', cam: CAM.hers, see: 'He chops, she talks. The trunk he cuts is thin at the cut and broad above him.', hear: 'The blade, a low groan after each blow.', moves: 'The boy and his hatchet.' },
      { at: 2.9, who: 'taken', cam: CAM.near, blend: 0.8, see: 'The last blow goes through. He turns to her: he has done it.', hear: 'A dry crack in place of the wet blow.', moves: 'The boy.' },
      { at: 4.7, who: 'taken', cam: { from: [0.40, 1.61, 1.80], at: [-0.10, 1.43, -0.40], fov: 46, pivot: 1.5 }, blend: 1.5, see: 'Behind him the trunk leans over, slowly. He has not noticed.', hear: 'It creaks like a tree.', moves: 'The trunk turns on its hinge by thirteen degrees.' },
      { at: 6.2, who: 'taken', cam: { from: [0.40, 1.61, 1.80], at: [-0.10, 1.43, -0.40], fov: 46, pivot: 1.5 }, see: 'It stops, leaning. Grit falls on his shoulders, and he looks round.', hear: 'Nothing. Then grit.', moves: 'Nothing.' },
      { at: 7.0, who: 'taken', cam: { from: [0.40, 1.61, 1.80], at: [-0.10, 1.43, -0.40], fov: 46, pivot: 1.5 }, see: 'It comes down over his head, against the inside of the stones. His light goes.', hear: 'One long crack, then a blow that shakes the floor.', moves: 'The trunk falls: sixty degrees in seven tenths of a second.' },
      { at: 7.74, who: 'taken', cam: { from: [0.10, 1.36, 3.40], at: [0.05, 1.66, 0.55], fov: 60, pivot: 2 }, blend: 0.3, see: 'The vault over her cracks, and stones come down between her and the wall.', hear: 'Stone on stone, one after the other.', moves: 'Nine loose stones, dust.' },
      { at: 9.8, who: 'free', cam: CAM.left, blend: 1.0, see: 'The opening is shut from behind. His hatchet sticks in the last crack, edge out, with a little light behind it.', hear: 'He moves about under it. A pebble rolls.', moves: 'Nothing.' },
    ],
    leftCam: { from: [0.16, 1.60, 3.40], at: [0.05, 1.18, 0.2], fov: 62, pivot: 1.9 },
    lines: [[0.3, 1.9, 'She: “Leave it now. Come out to me.”'], [4.1, 5.5, 'He: “There! It is done.”'], [6.3, 7.0, 'She: “Behind you!”']],
    lean(t) { const a = track([4.4, 0], [5.0, 0.085], [5.35, 0.095], [6.15, 0.23])(t); if (t < 7.0) return a; const f = 0.23 * Math.cosh(3.42 * (t - 7.0)), end = 1.335, h = 7.72; return t < h ? Math.min(f, end) : end - 0.035 * Math.abs(Math.sin((t - h) * 15)) * Math.exp(-(t - h) * 9); },
    play(t, w) {
      const hit = 7.72, a = t - hit, th = this.lean(t), k = smooth(0.3, 1.3, th), g = w.use('trunk'); g.rotation.set(th, 0, 0.03 * k); g.position.set(CUT.hinge[0] - 0.04 * k, CUT.hinge[1], CUT.hinge[2] + 0.12 * k);
      w.still = 0.6 * smooth(6.2, 6.3, t) * (1 - smooth(6.95, 7.0, t)); w.kick = (a > 0 ? 0.075 * Math.exp(-a * 5) : 0) + [7.95, 8.2, 8.5, 8.75].reduce((s, q) => s + (t > q ? 0.020 * Math.exp(-(t - q) * 9) : 0), 0);
      const over = smooth(6.9, 7.68, t); w.L.his = 1 - 0.55 * smooth(7.5, 7.75, t); w.L.ray = a > 0 ? 0 : 1; w.L.hang = lerp(0.62, 0.80, smooth(0.4, 2, a)); if (a > 0) { w.L.swing = 0.16 * Math.sin(a * 4.2) * Math.exp(-a * 0.35); w.place.his.position.set(0.62, 0.72, -0.60); w.place.his.visible = false; w.place.L.his.position.set(0.86, 1.42, -0.46); w.L.his = 0.55 * (1 + 0.15 * Math.sin(t * 11)); } else w.place.L.his.position.set(P.light[0] - 0.05, P.light[1] - 0.06, P.light[2] - 0.22);
      if (a > 0) { w.jam([0.605, 1.465, 0.085], [-0.60, 0.62, 0.50], [-0.62, -0.60, 0.50]); w.use('cracks').reach(2.6); w.use('fall').set(a); }
      const walkTo = smooth(4.0, 4.7, t), spot = [lerp(BOY[0], 0.32, walkTo), C.floor, lerp(BOY[2], -1.12, walkTo)], turned = there(spot, -0.10, FACE, { lean: 0.02, hands: [[0.02, 1.16, -0.86], [0.62, 1.10, -0.86]] }), looks = there(spot, -0.75, [-0.6, 2.2, -2.6], { lean: -0.04 }), under = [0.30, C.floor, -1.28];
      w.pose('boy', t < 6.95 ? blend(blend(strikes(t, this.blows, { stuck: 0 }), turned, smooth(4.05, 4.55, t)), looks, smooth(6.45, 6.8, t)) : t < 7.7 ? blend(looks, small(under, -0.3), smooth(6.95, 7.35, t)) : { ...onAllFours(under, 0.9), empty: true });
      w.pose('her', talks(t, { hand: 0.9 * smooth(0.3, 0.8, t) * (1 - smooth(1.7, 2.2, t)) + 1.0 * smooth(6.2, 6.5, t) * (1 - smooth(7.6, 7.8, t)), back: 0.95 * smooth(0.0, 0.7, a), guard: smooth(0, 0.2, a) * (1 - smooth(1.8, 2.6, a)) }));
    },
    pour(t, dt, w) { if ((t > 4.5 && t < 7.7) && w.r() < (t > 6.2 ? 60 : 24) * dt) w.chips([0.15, 1.95, -1.55], [0.5, 0.05, 0.25], 1, { v: [0, -0.3, 0], any: 0.06, life: 1.0, colours: [0x8a7a5c, 0x9c8a66] }); if (t > 7.8 && t < 10.5 && w.r() < 14 * dt) w.chips([0.1, 2.55, 1.0], [0.5, 0.05, 0.4], 1, { v: [0, -0.2, 0], any: 0.1, life: 1.4 }); },
    cues: [[0.8, w => w.bite(), s => { s.chop(); s.groan(0.2); }], [2.2, w => w.bite(), s => { s.chop(); s.groan(0.3); }], [3.7, w => w.bite(2), s => { s.crack(0.9); s.chop(0.4); }], [4.4, null, s => s.creak(0.6)], [5.35, null, s => s.creak(1)], [5.8, null, s => s.creak(0.8)], [6.35, null, s => s.trickle(0.5)], [6.95, null, s => { s.creak(1); s.crack(0.8); }],
      [7.70, w => { w.dust([0.05, 1.45, 0.10], [0.65, 0.12, 0.05], 22, { v: [0, 0, 1.9], any: 0.4, strong: 0.40 }); w.chips([0.05, 1.45, 0.05], [0.7, 0.12, 0.05], 40, { v: [0, 0.4, 2.0], any: 0.7 }); }, s => { s.slam(1); s.crack(1); s.rumble(0.5, 0.05); }], [7.80, w => w.dust([0.1, 2.35, 1.0], [0.6, 0.1, 0.5], 14, { v: [0, -0.9, 0.2], strong: 0.34 }), s => s.crack(0.9)],
      ...[8.45, 8.58, 8.72, 8.92, 9.06, 9.40].map((q, i) => [q - 0.02, w => w.dust([[-0.2, 0.52, -0.62, 0.14, 0.66, 0.3][i], 0.12, [0.98, 1.02, 1.34, 1.62, 0.66, 1.28][i]], [0.15, 0.05, 0.15], 4, { v: [0, 0.25, 0.3], strong: 0.30 }), s => { s.knock(0.8); s.slam(0.28); }]), [9.3, null, s => s.rumble(0, 0.6)], [10.9, null, s => s.thud(0.35)], [11.6, null, s => { s.creak(0.7); s.rattle(0.5); }]],
    how: { ...HOW, from: [6.6, 2.6, 0.6], at: [0, 1.35, -0.75], fov: 38, marks(t, w) { const g = w.parts.trunk(), h = CUT.hinge, b0 = [-0.95 - h[0], 0, -0.42], b1 = [0.98 - h[0], P.h - 0.14 - h[1], 0.46]; w.box(b0, b1, 'now', g); if (t < 7) w.box([-0.95, 1.0, -0.95], [0.85, 1.80, -0.22], 'was'); return { sizes: [], words: [[[-1.0, 1.02, -2.0], 'Hinge'], [[0, t < 6.9 ? 2.95 : 2.05, t < 6.9 ? -1.95 : -0.9], t < 6.9 ? 'One stiff trunk, 1.6 m above the cut' : 'It stays as stiff as it was: only the hinge turned'], ...(t > 7.7 ? [[[0.55, 0.30, -1.25], 'He is under it, not hurt']] : [[[0.4, 0.98, -0.45], 'It will land here']])] }; } },
  },
  // ================================================================ 5
  {
    id: 'back', name: 'Behind her back', hush: 3.8, shut: 7.35, rest: 9.0, run: 11.8,
    idea: 'The answer to the last blow comes from behind her. She turns round, the passage is empty, and at her back his voice stops in the middle of a word.',
    moves: 'Nothing. The end of the passage is swapped for another one while the camera looks the other way.',
    left: 'A whole wall of it with a timber across, and no opening. The strap of the water skin she had passed him runs into it, taut.',
    good: 'The cheapest and the quietest. The player fills in the rest, and the strap says that somebody is still there.',
    bad: 'The camera is taken away for three seconds, and some players will feel tricked. What makes her turn has to be worth turning for.',
    cost: 'Smallest: two versions of the end of the passage, switched while the camera looks away, one strap, and very good sound.',
    make: 'An end wall, 2.95 × 2.8 × 0.55 m, with a timber across, a ring and a strap. For the end of the run a block that fills the stairwell, 1.6 × 1.3 × 1.6 m.',
    blows: [0.8, 2.3, 3.6],
    shots: [
      { at: 0, who: 'free', cam: CAM.hers, see: 'He chops, she talks. She has passed him her water skin; its strap still hangs on a ring in the pier, on her side.', hear: 'The blade, a low groan after each blow.', moves: 'The boy and his hatchet.' },
      { at: 3.2, who: 'taken', cam: CAM.near, blend: 0.9, see: 'The last blow lands. Nothing answers. He shrugs.', hear: 'No groan. Then, far behind her, one crack.', moves: 'The boy.' },
      { at: 4.75, who: 'taken', cam: { turn: true }, see: 'She spins round, and the camera with her.', hear: 'Her own steps.', moves: 'The camera.' },
      { at: 5.35, who: 'taken', cam: { from: [0.16, 1.62, 0.66], at: [0.06, 1.16, 6.0], fov: 58 }, see: 'The passage is empty. His light falls past her, along the walls and as far as the steps.', hear: 'He goes on talking behind her.', moves: 'Nothing. The far lantern swings a little.' },
      { at: 7.35, who: 'taken', cam: { from: [0.16, 1.62, 0.66], at: [0.06, 1.16, 6.0], fov: 58 }, see: 'His light is gone from the walls and from the steps.', hear: 'A heavy, wet slap at her back. His voice stops inside a word.', moves: 'Nothing. The end of the passage is swapped behind the camera.' },
      { at: 8.0, who: 'taken', cam: { turn: true, back: true }, see: 'She turns back.', hear: 'Nothing.', moves: 'The camera.' },
      { at: 8.6, who: 'free', cam: { from: [0.24, 1.61, 3.34], at: [0.02, 1.36, 0.5], fov: 60, pivot: 1.7 }, blend: 0.35, see: 'A wall with a timber across it. No opening. The strap runs into it, taut.', hear: 'Drops, and her breath.', moves: 'Nothing. Touch the strap, and something pulls back, once.' },
    ],
    lines: [[0.3, 1.9, 'She: “Leave it now. Come out to me.”'], [4.05, 4.8, 'He: “See? Nothing.”'], [5.5, 7.33, 'He: “What is it? Is there somebody th—”']],
    play(t, w) {
      const done = t >= 7.35, tug = w.tug, strap = w.use('strap'), far = smooth(4.75, 5.2, t) * (1 - smooth(8.0, 8.3, t)); w.still = 0.7 * smooth(3.9, 4.0, t) * (1 - smooth(4.6, 4.7, t));
      if (done) { w.hide('front'); w.wall = false; w.put('wall', 0, 0, 0.60); const b = w.use('timber'); b.position.set(0.02, 1.93, 0.61); b.rotation.set(0.10, 0.0, -0.12); w.L.ray = w.L.his = 0; w.boy.group.visible = false; w.L.hang = w.L.near = 0.92 - 0.50 * far; w.place.his.visible = false; } else { w.place.his.visible = true; w.L.hang = w.L.near = 0.62 - 0.30 * far; }
      // the strap: she lays a hand on it, and a moment later it is drawn in by a hand's width
      const press = smooth(0, 0.35, tug) * (1 - smooth(0.75, 0.95, tug)), pull = smooth(1.45, 1.58, tug) * (1 - 0.55 * smooth(1.75, 2.6, tug)), hum = tug > 1.5 && tug < 3 ? 0.010 * Math.sin(tug * 62) * Math.exp(-(tug - 1.5) * 4) : 0; w.place.L.ray.decay = 2 - far; if (!done) w.L.ray = 1 - 0.15 * far; w.L.lamp0 = w.L.lamp1 = 1 - 0.45 * far; strap.set({ tight: done, sag: 0.045 * press, pull, shiver: hum });
      w.L.day = 1.15; const tw = t > 4.6 && t < 8.6 ? 0.09 * Math.sin((t - 4.6) * 3.6) * Math.exp(-(t - 4.6) * 0.3) : 0; w.place.lamps.lamp1.rotation.z = tw; w.kick = t > 7.35 ? 0.030 * Math.exp(-(t - 7.35) * 7) : 0;
      w.pose('boy', blend(strikes(t, this.blows, { stuck: 0 }), there(BOY, -0.5, FACE, { hands: [[0.02, 1.10, -1.40], [0.50, 1.10, -1.38]] }), smooth(4.0, 4.4, t)));
      const turn = smooth(4.70, 5.15, t) * (1 - smooth(8.0, 8.5, t)); w.pose('her', talks(t, { hand: 0.9 * smooth(0.3, 0.8, t) * (1 - smooth(1.7, 2.2, t)), yaw: -2.72 + 2.95 * turn, back: 0.55 * smooth(8.5, 9.0, t), guard: 0.5 * smooth(7.36, 7.5, t) * (1 - smooth(7.7, 8.1, t)), head: [0.35 * turn * smooth(7.5, 7.9, t), 0.04] }));
    },
    cues: [[0.8, w => w.bite(), s => { s.chop(); s.groan(0.2); }], [2.3, w => w.bite(), s => { s.chop(); s.groan(0.3); }], [3.6, w => w.bite(), s => s.chop()], [3.9, null, s => s.quiet(0.05)], [4.62, w => w.chips([0.3, 2.5, 5.6], [0.4, 0.05, 0.4], 20, { v: [0, -0.4, 0], any: 0.2 }), s => { s.crack(0.55); s.air(0.5); }], [4.8, null, s => s.step(0.8)], [5.02, null, s => s.step(0.8)], [5.5, null, s => s.voice(9, 0.9, 1.83)],
      [7.35, null, s => { s.slam(0.9); s.squelch(1); s.quiet(0.03); }], [7.4, w => w.dust([0.2, 1.3, 1.1], [0.9, 0.5, 0.1], 10, { v: [0, 0, 1.4], strong: 0.16 }), null], [8.05, null, s => s.step(0.7)], [8.3, null, s => s.step(0.7)], [9.2, null, s => s.air(0.4)], [11.3, null, s => { s.slam(0.35); s.squelch(0.7); }]],
    leftCam: { from: [0.30, 1.60, 3.36], at: [0.02, 1.36, 0.5], fov: 62, pivot: 1.6 },
    how: { ...HOW, from: [5.2, 6.6, 6.6], at: [0, 0.6, 1.6], fov: 40, marks(t, w) { const s = P.w - 0.02; w.box([-s, 0.02, 0.05], [s, P.h - 0.35, 0.62], t >= 7.35 ? 'now' : 'was'); return { sizes: [], words: [[[0.1, 1.95, 2.3], t > 4.75 && t < 8.3 ? 'The camera looks the other way' : 'Her camera'], [[0, 0.35, 0.75], t >= 7.35 ? 'Swapped in one picture: nothing moved' : 'A second end wall, 2.95 × 2.8 m, takes this place']] }; } },
  },
  // ================================================================ 6
  {
    id: 'door', name: 'She shuts the door', gate: true, hush: 3.7, shut: 8.4, rest: 11.0, run: 12.8, hold: [6.25, 8.4],
    idea: 'When it gives way it does not stop at him: it comes for the passage. She has to put her shoulder to the door and drop the bar, with him on the other side, and the player does it.',
    moves: 'A door and its bar, and what is wedged in the doorway: it slides toward her in one piece.',
    left: 'A barred door, damp along its foot. He knocks for a while, then it is quiet.',
    good: 'The player’s own hand shuts him in. No other version makes it her doing.',
    bad: 'It needs a doorway where the others have a wall. And some players will refuse to hold the button: the scene needs an answer for that. Afterwards she can lift the bar again, so what stands behind it has to be built.',
    cost: 'Medium: hardly any growth, but two animations for her against a door that moves. The button has to cope with players who let go, or never press it.',
    make: 'A door, 1.4 × 2.15 m, with a bar of 1.7 m on one bolt. A filling for the doorway, 1.3 × 2.1 × 0.5 m, stones and growth in one piece, that slides by 0.23 m.',
    blows: [0.8, 2.3, 3.4],
    shots: [
      { at: 0, who: 'free', cam: { from: [0.30, 1.66, 3.25], at: [0.0, 1.34, 0], fov: 50, pivot: 1.9 }, see: 'A cellar door stands open. The doorway is stopped up with fallen stones, and growth holds them. Through the gap he chops.', hear: 'The blade, a low groan after each blow.', moves: 'The boy and his hatchet.' },
      { at: 2.6, who: 'taken', cam: { from: [0.12, 1.60, 2.05], at: [0.05, 1.40, 0], fov: 46, pivot: 1.5 }, blend: 0.8, see: 'The last blow lands. Nothing answers.', hear: 'No groan. No drops.', moves: 'The boy.' },
      { at: 4.6, who: 'taken', cam: { from: [0.52, 1.66, 3.30], at: [-0.04, 1.22, 0], fov: 50, pivot: 2 }, blend: 0.22, see: 'A flat front of it drops behind the gap. His light turns to a red glow behind it, and the stones start to slide, toward her.', hear: 'A slap, then stone grinding on stone.', moves: 'One stiff block comes down behind the gap.' },
      { at: 5.7, who: 'free', hold: true, cam: { from: [0.80, 1.66, 3.05], at: [-0.18, 1.02, 0.35], fov: 54, pivot: 2.0 }, blend: 0.5, see: 'Hold the button: she puts her shoulder to the door, and the gap closes on the red glow and what is coming.', hear: 'Hinges, her breath, the grinding.', moves: 'The door, and the stones in one piece with what holds them.' },
      { at: 8.4, who: 'taken', cam: { from: [0.80, 1.66, 3.05], at: [0.02, 1.10, 0.25], fov: 50, pivot: 2.0 }, blend: 0.5, see: 'It hits the door. She drops the bar.', hear: 'A dull blow on wood, then the bar in its iron hook.', moves: 'The bar turns on one bolt.' },
      { at: 9.4, who: 'free', cam: { from: [0.25, 1.62, 3.35], at: [0.05, 1.12, 0], fov: 50, pivot: 2.0 }, blend: 1.0, see: 'A barred door. Along its foot the wood turns dark with damp.', hear: 'He knocks on it with the back of the hatchet. Each time a little weaker.', moves: 'Nothing. The damp is a stain that fades in.' },
    ],
    lines: [[0.3, 1.9, 'She: “Leave it now. Come out to me.”'], [3.8, 4.55, 'He: “See? Noth—”'], [5.0, 5.7, 'It does not stop at him.']],
    open: track([5.7, 0.72], [6.55, 0.44], [6.85, 0.49], [7.55, 0.17], [7.80, 0.215], [8.38, 0]), slide: track([4.98, 0], [5.7, 0.04], [6.7, 0.12], [7.7, 0.18], [8.4, 0.225]),
    play(t, w) {
      const g = w.use('door'), slip = w.slack || 0, op = clamp(this.open(t) + (t > 5.75 && t < 8.3 ? 0.055 * slip + 0.008 * slip * Math.sin(w.clock * 23) : 0), 0, 1), push = this.slide(t), a = t - 8.38, down = clamp((t - 8.72) / 0.30) ** 2, wet = 0.75 * smooth(9.3, 16, t) + 0.12 * smooth(8.6, 9.4, t);
      const bump = t > 8.36 ? 0.012 * Math.exp(-(t - 8.36) * 8) * Math.abs(Math.sin((t - 8.36) * 22)) : 0; g.set({ open: op + bump, down: t > 9.02 ? 1 - 0.05 * Math.exp(-(t - 9.02) * 9) * Math.abs(Math.sin((t - 9.02) * 24)) : down, damp: wet, push: -0.14 + push });
      w.put('fill', 0, 0, -0.14 + push); if (t > 4.55) { const k = clamp((t - 4.6) / 0.26); w.put('push', 0, 1.0 * (1 - k ** 2), -0.42 + push); }
      w.L.his = 0.9 * (1 - 0.97 * smooth(4.66, 4.84, t)); w.L.ray = w.L.his; w.L.hang = w.L.near = lerp(0.80, 0.95, smooth(4.8, 6, t)); w.still = 0.8 * smooth(3.75, 3.85, t) * (1 - smooth(4.5, 4.6, t)); w.mood = 0.25 + 0.4 * smooth(4.6, 5, t);
      if (t > 4.7 && op > 0.002) { const see = smooth(4.72, 5.3, t) * smooth(0, 0.25, op); w.glow = { at: [0.12, 1.36, -0.30 + push], k: 0.42 * see * (1 + 0.12 * Math.sin(t * 12)), r: 0.85 }; w.place.L.his.position.set(0.12, 1.30, 0.42); w.L.his = 0.16 * see; }
      const knocks = [9.95, 10.55, 11.25, 12.2]; w.kick = [4.86, 8.38, 9.02].reduce((s, q, i) => s + (t > q ? [0.03, 0.045, 0.02][i] * Math.exp(-(t - q) * 6) : 0), 0) + 0.006 * smooth(5, 5.2, t) * (1 - smooth(8.1, 8.4, t)) + knocks.reduce((s, q, i) => s + (t > q ? (0.007 - 0.0015 * i) * Math.exp(-(t - q) * 12) : 0), 0);
      w.pose('boy', blend(strikes(t, this.blows), there(BOY, -0.5, FACE), smooth(3.8, 4.2, t))); if (t > 4.9) w.boy.group.visible = w.view === 'how';
      const go = smooth(4.95, 5.65, t), leave = smooth(9.10, 9.7, t), q = pushes(op * 1.96, 0.35 + 0.65 * (1 - slip) * smooth(5.65, 5.95, t) * (1 - smooth(8.8, 9.2, t)), t), start = talks(t, { hand: 0.9 * smooth(0.3, 0.8, t) * (1 - smooth(1.7, 2.2, t)), back: 0.35 * smooth(4.65, 4.95, t), guard: smooth(4.62, 4.75, t) * (1 - smooth(4.85, 5.0, t)) });
      if (t < 5.7) { const m = blend(start, q, go), arc = Math.sin(Math.PI * go) * 0.42; m.hip = [m.hip[0], m.hip[1], m.hip[2] + arc]; m.hands = m.hands.map(h => [h[0], h[1], h[2] + arc]); m.feet = m.feet.map(h => [h[0], h[1], h[2] + arc]); w.pose('her', m); }
      else { const reach = smooth(8.42, 8.66, t) * (1 - smooth(9.05, 9.3, t)), b = [P.door.x1 + 0.15 - 0.55 * Math.sin(Math.PI / 2 * down), 1.02 + 0.62 * Math.cos(Math.PI / 2 * down), 0.30], p = { ...q, hands: [q.hands[0], q.hands[1].map((v, i) => lerp(v, b[i], reach))] }; w.pose('her', leave > 0 ? blend(p, talks(t, { at: [0.72, 0, 1.55], yaw: -2.85 }), leave) : p); }
    },
    pour(t, dt, w) { if (t > 5 && t < 8.3 && w.r() < 26 * dt) w.chips([0.05, 1.45, -0.18], [0.6, 0.25, 0.03], 1, { v: [0, -0.2, 0.3], any: 0.15, life: 0.8 }); },
    cues: [[0.8, w => w.bite(), s => { s.chop(); s.groan(0.2); }], [2.3, w => w.bite(), s => { s.chop(); s.groan(0.3); }], [3.4, w => w.bite(), s => s.chop()], [3.75, null, s => s.quiet(0.05)], [4.60, null, s => s.squelch(0.8)], [4.86, w => { w.dust([0.05, 1.45, -0.15], [0.5, 0.12, 0.03], 12, { v: [0, 0, 1.4], strong: 0.30 }); }, s => { s.slam(0.8); s.rumble(0.55, 0.2); }], [5.1, null, s => s.grind(3.1)], [5.75, null, s => s.creak(0.8)], [6.8, null, s => s.creak(1)], [7.7, null, s => s.creak(0.9)],
      [8.38, w => { w.dust([0.05, 1.1, 0.16], [0.7, 0.9, 0.02], 16, { v: [0, 0, 0.9], strong: 0.26 }); w.chips([0.05, 2.1, 0.12], [0.6, 0.04, 0.04], 26, { v: [0, 0.1, 0.5], any: 0.4 }); }, s => { s.slam(0.75); s.knock(1); s.rumble(0, 0.3); }], [9.02, null, s => { s.clank(); s.knock(0.9); }], [9.95, null, s => s.wood(1)], [10.20, null, s => s.wood(0.9)], [10.55, null, s => s.wood(0.9)], [11.25, null, s => s.wood(0.7)], [12.2, null, s => s.wood(0.45)]],
    leftCam: { from: [0.18, 1.62, 3.30], at: [0.05, 1.00, 0], fov: 52, pivot: 1.9 },
    how: { ...HOW, from: [-1.3, 5.3, 5.5], at: [0.05, 0.80, 0.15], fov: 38, show: { 'pass top': false, 'cell top': false, rib: false, end: false, yard: false }, marks(t, w) { w.hide('trail'); const g = w.parts.door(), a = [P.door.x0, 0, FILL.z0], b = [P.door.x1, P.door.y, -0.09]; w.box(a, b, 'now', w.gr.get('fill')); w.box([0, 0.02, -0.045], [P.door.x1 - P.door.x0 + 0.10, P.door.y + 0.03, 0.085], 'now', g.leaf); return { sizes: [], words: [[[-0.6, 2.45, t > 8.2 ? 0.1 : 0.8], 'The door turns'], [[0.1, 0.30, -0.95], t < 4.6 ? 'Stones and growth: one stiff piece' : `It slides ${(100 * SCENE6().slide(t)).toFixed(0)} cm of 23`], ...(t > 8.7 ? [[[1.0, 1.3, 0.45], 'The bar drops']] : [])] }; } },
  },
];
const SCENE6 = () => MORE[2];
