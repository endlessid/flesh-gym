// The Flesh, round 09: two plain figures with joints. Say where the hips, hands and feet are, and the limbs follow.
// Everything is in metres in the room; a figure looks along +z when its yaw is 0. Every length is a share of its height.
import * as THREE from '../vendor/three.module.js';
import { METRICS as M } from './metrics.js';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const Y = new THREE.Vector3(0, 1, 0), mat = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const SHARE = { hip: 0.49, shoulder: 0.305, half: 0.122, neck: 0.36, head: 0.447, upper: 0.18, fore: 0.178, thigh: 0.25, shin: 0.25, hipHalf: 0.052 };

export function hatchet() {
  const g = new THREE.Group(), wood = mat(0x7a5a38), iron = new THREE.MeshStandardMaterial({ color: 0x4c5056, roughness: 0.45, metalness: 0.7 }), put = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
  put(new THREE.CylinderGeometry(0.013, 0.016, 0.44, 8), wood).position.y = 0.13;                 // the hand holds it at the origin, the handle runs up +y, the edge looks along +z
  const s = new THREE.Shape(); s.moveTo(-0.022, -0.022); s.lineTo(0.055, -0.045); s.quadraticCurveTo(0.072, 0, 0.055, 0.048); s.lineTo(-0.022, 0.022); const b = put(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }), iron); b.rotation.y = -Math.PI / 2; b.position.set(0.011, 0.325, 0.01); return g;
}
export function lantern(glow = 2.6) {
  const g = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: 0x35373a, roughness: 0.55, metalness: 0.7 }), light = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffa04a, emissiveIntensity: glow }), put = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; };
  put(new THREE.CylinderGeometry(0.055, 0.062, 0.02, 10), iron, -0.21); put(new THREE.CylinderGeometry(0.036, 0.036, 0.11, 10), light, -0.145); put(new THREE.ConeGeometry(0.062, 0.055, 10), iron, -0.062); const r = put(new THREE.TorusGeometry(0.034, 0.005, 6, 16), iron, -0.012);
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4, o = put(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 5), iron, -0.145); o.position.x = Math.cos(a) * 0.049; o.position.z = Math.sin(a) * 0.049; }
  g.userData = { light, ring: r }; return g;                                                       // hangs from its origin
}

// who: 'her' or 'boy'. tool: a hatchet in his right hand, or a blade across her back
export function figure(who, { colour, tool = true } = {}) {
  const boy = who === 'boy', H = boy ? M.child.height : M.character.height, group = new THREE.Group(), cloth = mat(colour ?? (boy ? 0x8d9c9c : 0x6d7580)), flesh = mat(boy ? 0xc79a78 : 0xb98f74, 0.75), dark = mat(boy ? 0x4a4038 : 0x363b42), hair = mat(boy ? 0x3a2a1e : 0x8d8a86, 1);
  const put = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; group.add(o); return o; }, limb = (r, l, m) => put(new THREE.CapsuleGeometry(r * H, Math.max(0.01, (l - r) * H), 4, 10), m);
  const fat = boy ? 1 : 1.04, torso = new THREE.Group(), head = new THREE.Group(); group.add(torso); torso.add(head);
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.082 * H * fat, 0.185 * H, 5, 14), cloth); chest.position.y = 0.165 * H; chest.scale.set(1.2, 1, 0.8); chest.castShadow = chest.receiveShadow = true; torso.add(chest);
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.03 * H, 0.035 * H, 3, 8), flesh); neck.position.y = SHARE.neck * H - 0.005; torso.add(neck);
  // the boy wears a belted smock, so that nobody takes the plain figure for a bare one
  if (boy) { const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.094 * H, 0.112 * H, 0.115 * H, 18, 1, true), cloth.clone()); hem.material.side = THREE.DoubleSide; hem.position.y = -0.012 * H; hem.scale.z = 0.86; hem.castShadow = true; const belt = new THREE.Mesh(new THREE.TorusGeometry(0.0965 * H, 0.0085 * H, 6, 22), mat(0x2f2119, 0.8)); belt.rotation.x = Math.PI / 2; belt.scale.y = 0.86; belt.position.y = 0.050 * H; torso.add(hem, belt); }
  head.position.y = SHARE.neck * H + 0.02 * H; const ball = new THREE.Mesh(new THREE.SphereGeometry(0.066 * H, 20, 16), flesh); ball.position.set(0, 0.068 * H, 0.008 * H); ball.scale.set(0.9, 1.06, 1); ball.castShadow = true; const cut = new THREE.Mesh(new THREE.SphereGeometry(0.071 * H, 20, 12, 0, 6.3, 0, boy ? 1.75 : 1.95), hair); cut.position.set(0, 0.074 * H, -0.004 * H); cut.rotation.x = -0.35; head.add(ball, cut);
  const legs = [-1, 1].map(s => ({ s, a: limb(0.043 * fat, SHARE.thigh, dark), b: limb(0.035 * fat, SHARE.shin, dark), f: put(new THREE.CapsuleGeometry(0.024 * H, 0.075 * H, 3, 8), dark) }));
  const arms = [-1, 1].map(s => ({ s, a: limb(0.030 * fat, SHARE.upper, cloth), b: limb(0.024 * fat, SHARE.fore, boy ? flesh : cloth), h: put(new THREE.SphereGeometry(0.029 * H, 12, 10), flesh) }));
  const axe = boy && tool ? hatchet() : null; if (axe) group.add(axe);
  if (!boy && tool) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 0.022), mat(0x2e2620)), k = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8), mat(0x2e2620)), c = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.022, 0.03), mat(0x6c6a66, 0.5)); const w = new THREE.Group(); k.position.y = 0.58; c.position.y = 0.46; w.add(b, k, c); w.position.set(0.02, 0.17 * H, -0.105 * H); w.rotation.z = 0.62; w.traverse(o => { o.castShadow = true; }); torso.add(w); }
  const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), S = new THREE.Vector3(), T = new THREE.Vector3(), E = new THREE.Vector3(), P = new THREE.Vector3(), D = new THREE.Vector3(), m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Z = new THREE.Vector3(), hip = new THREE.Vector3();
  const lay = (o, a, b) => { v.subVectors(b, a); o.position.addVectors(a, b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(Y, v.normalize()); };
  // two bones from S to T, bent toward P; writes the joint into E and pulls T in if it is out of reach
  const bend = (a, b) => { D.subVectors(T, S); let d = D.length(); const most = (a + b) * 0.998; if (d > most) { T.copy(S).addScaledVector(D, most / d); d = most; } if (d < 0.03) d = 0.03; D.normalize(); const x = clamp((a * a - b * b + d * d) / (2 * d), -a, a), h = Math.sqrt(Math.max(0, a * a - x * x)); w.copy(P).addScaledVector(D, -P.dot(D)); if (w.lengthSq() < 1e-6) w.set(0, 0, 1); w.normalize(); E.copy(S).addScaledVector(D, x).addScaledVector(w, h); };
  const now = { hands: [new THREE.Vector3(), new THREE.Vector3()], feet: [new THREE.Vector3(), new THREE.Vector3()], head: new THREE.Vector3() };
  // hip: [x, y, z]. yaw: where he faces. lean: how far the back is bent forward, 1.57 is level. roll: sideways.
  // head: [yaw, pitch]. hands, feet: [left, right], each [x, y, z] or null for "as it falls". toe: how far the feet turn out of yaw.
  // knee: which way the knees go, relative to yaw, default forward. tool: { up: [x, y, z], edge: [x, y, z] } how the hatchet is held.
  function pose({ hip: h, yaw = 0, lean = 0.08, roll = 0, head: hd = [0, 0], hands = [null, null], feet = [null, null], knee = [0, 0.1, 1], elbow = [0.7, -0.6, -0.7], tool: hold = null, empty = false }) {
    hip.set(...h); qy.setFromAxisAngle(Y, yaw); e.set(lean, yaw, roll); q.setFromEuler(e); torso.position.copy(hip); torso.quaternion.copy(q); head.rotation.set(-0.55 * lean + hd[1], hd[0], 0, 'YXZ');
    for (const g of legs) { const i = g.s > 0 ? 1 : 0; S.set(g.s * SHARE.hipHalf * H, 0, 0).applyQuaternion(qy).add(hip); const f = feet[i]; if (f) T.set(...f); else T.set(g.s * 0.07 * H, 0, 0.01 * H).applyQuaternion(qy).add(hip).setY(h[1] - (SHARE.hip - 0.035) * H); P.set(knee[0] * g.s, knee[1], knee[2]).applyQuaternion(qy); bend(SHARE.thigh * H, SHARE.shin * H); lay(g.a, S, E); lay(g.b, E, T); now.feet[i].copy(T);
      v.set(g.s * 0.12, -0.08, 1).applyQuaternion(qy).normalize(); g.f.position.copy(T).addScaledVector(v, 0.03 * H); g.f.quaternion.setFromUnitVectors(Y, v); }
    for (const g of arms) { const i = g.s > 0 ? 1 : 0; S.set(g.s * SHARE.half * H * fat, SHARE.shoulder * H, 0).applyQuaternion(q).add(hip); const t = hands[i]; if (t) T.set(...t); else T.set(g.s * 0.045 * H, -0.335 * H, 0.05 * H).applyQuaternion(qy).add(S); P.set(elbow[0] * g.s, elbow[1], elbow[2]).applyQuaternion(qy); bend(SHARE.upper * H, SHARE.fore * H); lay(g.a, S, E); lay(g.b, E, T); g.h.position.copy(T); now.hands[i].copy(T);
      if (g.s > 0 && axe) { axe.visible = !empty; axe.position.copy(T); if (hold) { Z.set(...hold.edge); v.set(...hold.up).normalize(); } else { D.subVectors(T, E).normalize(); Z.copy(D); v.set(0, 1, 0).applyQuaternion(qy).addScaledVector(D, -Y.dot(D)); if (v.lengthSq() < 0.02) v.set(0, 0, 1).applyQuaternion(qy); v.normalize(); } X.crossVectors(v, Z).normalize(); Z.crossVectors(X, v).normalize(); axe.quaternion.setFromRotationMatrix(m4.makeBasis(X, v, Z)); } }
    head.getWorldPosition(now.head); return now;
  }
  return { group, pose, H, now, axe, torso, head, cloth };
}

// ---------------------------------------------------------------- poses. Each returns what pose() wants.
const turn = (yaw, x, y, z) => [x * Math.cos(yaw) + z * Math.sin(yaw), y, -x * Math.sin(yaw) + z * Math.cos(yaw)], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const near = (yaw, at, x, y, z) => add(at, turn(yaw, x, y, z));
// at: the floor under him
export const stand = (H, at, yaw, { lean = 0.06, head = [0, 0], breathe = 0, hands } = {}) => ({ hip: add(at, [0, (SHARE.hip + 0.002 * Math.sin(breathe * 1.7)) * H, 0]), yaw, lean, head, hands });
// phase: how far along the walk, in steps. run: 0 walk .. 1 run. low: 0 upright .. 1 deep crouch
export function walk(H, at, yaw, phase, { run = 0, low = 0, head = [0, 0], lean, hands } = {}) {
  const st = lerp(0.17, 0.30, run) * H * (1 - 0.25 * low), up = lerp(0.055, 0.13, run) * H, foot = s => { const p = ((phase * 0.5 + (s > 0 ? 0.5 : 0)) % 1 + 1) % 1, a = p * 2 * Math.PI; return near(yaw, at, s * lerp(0.055, 0.09, low) * H, 0.035 * H + up * Math.max(0, Math.sin(a)), st * -Math.cos(a)); };
  const bob = 0.012 * H * Math.cos(phase * Math.PI * 2) * (1 + run), h = (SHARE.hip - 0.015 - 0.025 * run - 0.17 * low) * H + bob, l = lean ?? lerp(0.08, 0.30, run) + 0.75 * low, swing = Math.cos(phase * Math.PI) * lerp(0.10, 0.20, run) * H, sh = [0, 1].map(i => near(yaw, add(at, [0, h, 0]), (i ? 1 : -1) * 0.17 * H, SHARE.shoulder * H * Math.cos(l) - lerp(0.30, 0.17, run) * H, SHARE.shoulder * H * Math.sin(l) + (i ? 1 : -1) * swing + lerp(0.03, 0.08, run) * H));
  return { hip: add(at, [0, h, 0]), yaw, lean: l, head, feet: [foot(-1), foot(1)], hands: hands || sh };
}
// on one knee, looking at something low in front
export const kneel = (H, at, yaw, { lean = 0.35, head = [0, 0.25], hands } = {}) => ({ hip: add(at, [0, 0.285 * H, 0]), yaw, lean, head, hands, feet: [near(yaw, at, -0.07 * H, 0.035 * H, 0.17 * H), near(yaw, at, 0.07 * H, 0.035 * H, -0.20 * H)], knee: [0.15, 0.25, 1] });
// on hands and knees. phase as in walk
export function crawl(H, at, yaw, phase, { low = 0, head = [0, -0.5] } = {}) {
  const h = lerp(0.265, 0.15, low) * H, off = s => 0.075 * H * Math.cos(phase * Math.PI + (s > 0 ? Math.PI : 0)), lift = s => 0.03 * H * Math.max(0, Math.sin(phase * Math.PI + (s > 0 ? Math.PI : 0)));
  return { hip: near(yaw, at, 0, h, -0.14 * H), yaw, lean: lerp(1.42, 1.55, low), head, hands: [-1, 1].map(s => near(yaw, at, s * 0.12 * H, 0.03 * H + lift(s), 0.17 * H + off(s))), feet: [-1, 1].map(s => near(yaw, at, s * 0.07 * H, 0.04 * H, (-0.36 - 0.05 * low) * H - off(s) * 0.8)), knee: [0.25, -1, 0.35], elbow: [0.8, 0.2, -0.7] };
}
// climbing anything with holds one above the other. foot: [x, y, z] of the lowest hold; rise: between two holds; wide: how far
// apart his hands are; yaw: where he faces (toward it); y: height of his hips; back: how far his hips hang off it; slope: metres it runs away per metre of height
export function climb(H, foot, yaw, y, { rise = 0.25, wide = 0.16, back = 0.24, slope = 0, head = [0, -0.35] } = {}) {
  const hold = (reach, s) => { const k = (y + reach - foot[1]) / (2 * rise) - (s > 0 ? 0.5 : 0), m = Math.floor(k), f = smooth(0.55, 1, k - m), h = (2 * (m + f) + (s > 0 ? 1 : 0)) * rise; return near(yaw, foot, s * wide / 2, h, h * slope - 0.07 * Math.sin(Math.PI * f)); };
  const l = Math.atan(slope), up = y - foot[1]; return { hip: near(yaw, foot, 0, up, up * slope - back), yaw, lean: 0.10 + l, head, hands: [hold(0.44 * H, -1), hold(0.44 * H, 1)], feet: [hold(-0.40 * H, 1), hold(-0.40 * H, -1)].map((p, i) => near(yaw, p, i ? 0.02 : -0.02, 0.05 * H, -0.03)), knee: [0.75, 0.1, 0.9], elbow: [0.8, -0.7, -0.4] };
}
// One blow. hit: the place he strikes. at: where he stands. t: seconds since he began; it lands at 0.34. Between blows he is ready.
export function chop(H, at, yaw, hit, t, { tired = 0, stuck = 0, head = null, low = 0 } = {}) {
  const up = smooth(0, 0.21, t) * (1 - smooth(0.21, 0.34, t)), down = smooth(0.21, 0.34, t) * (1 - smooth(0.46 + 0.7 * stuck, 1.05 + 0.9 * stuck, t)), pull = stuck * smooth(0.5, 0.75, t) * (1 - smooth(1.2, 1.5, t)), h = (SHARE.hip - 0.02 - 0.03 * down - low) * H, lean = 0.16 - 0.14 * up + 0.24 * down + 0.05 * tired - 0.25 * pull, hipAt = near(yaw, at, 0, h, -0.05 * pull);
  const ready = near(yaw, at, 0.10 * H, 0.60 * H, 0.24 * H), high = near(yaw, at, 0.17 * H, 0.98 * H, 0.02 * H), fwd = turn(yaw, 0, 0, 1), side = turn(yaw, 1, 0, 0), land = [hit[0] - fwd[0] * 0.30 + side[0] * 0.02, hit[1] - 0.05, hit[2] - fwd[2] * 0.30 + side[2] * 0.02];
  const jig = 0.012 * pull * Math.sin(t * 40), R = [0, 1, 2].map(i => ready[i] * (1 - up - down) + high[i] * up + land[i] * down + (i === 1 ? jig : 0)), tilt = 1 - up * 1.55 - down * -0.32, U = [fwd[0] * Math.cos(tilt) * (down ? 1 : 0.85), Math.sin(tilt) + 0.12, fwd[2] * Math.cos(tilt) * (down ? 1 : 0.85)], L = add(R, [side[0] * -0.03 - U[0] * 0.10, -0.10 * U[1], side[2] * -0.03 - U[2] * 0.10]);
  const E = [fwd[0] * Math.sin(tilt), -Math.cos(tilt), fwd[2] * Math.sin(tilt)];
  return { hip: hipAt, yaw, lean, head: head || [0, 0.1 - 0.15 * up], hands: [L, R], feet: [near(yaw, at, -0.10 * H, 0.035 * H, 0.10 * H), near(yaw, at, 0.10 * H, 0.035 * H, -0.12 * H)], tool: { up: U, edge: E }, elbow: [0.9, -0.5, -0.3] };
}
// from one pose to another, k from 0 to 1. Missing hands and feet stay missing on both sides or jump at the middle
export function blend(a, b, k) {
  const l3 = (p, q) => p && q ? [0, 1, 2].map(i => lerp(p[i], q[i], k)) : k < 0.5 ? p : q, l2 = (p, q, d) => (p ?? d).map((x, i) => lerp(x, (q ?? d)[i], k)); let dy = (b.yaw ?? 0) - (a.yaw ?? 0); dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI;
  return { hip: l3(a.hip, b.hip), yaw: (a.yaw ?? 0) + dy * k, lean: lerp(a.lean ?? 0.08, b.lean ?? 0.08, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k), head: l2(a.head, b.head, [0, 0]), hands: [0, 1].map(i => l3(a.hands?.[i], b.hands?.[i])), feet: [0, 1].map(i => l3(a.feet?.[i], b.feet?.[i])), knee: l2(a.knee, b.knee, [0, 0.1, 1]), elbow: l2(a.elbow, b.elbow, [0.7, -0.6, -0.7]), tool: k < 0.5 ? a.tool : b.tool, empty: k < 0.5 ? a.empty : b.empty };
}
