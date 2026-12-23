// The Flesh, 08: the boy. The plain figure from round 07, who can now also turn his head, walk and crawl.
import { makeBoy as plain, THREE } from '../07b-boy/shapes.js';
export { noise } from '../06a-looks/body.js';

export function makeBoy(spec, axe) {
  const b = plain(spec, axe), H = b.H, head = b.top.children[2], legs = b.group.children.filter(o => o.isMesh), X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), hip = new THREE.Vector3(), shoulder = b.left.up.position.x;
  // turn: his head, to look at her. reach 0 .. 1: arms stretched out ahead, for crawling. walk -1 .. 1: the stride
  const pose = ({ turn = 0, reach = 0, walk = 0, ...o }) => {
    b.pose(o); head.rotation.y = turn; head.rotation.x -= 0.55 * reach; axe.visible = !walk && !reach && !o.empty;
    if (walk) legs.forEach((leg, i) => { const s = i < 2 ? 1 : -1; q.setFromAxisAngle(X, 0.42 * walk * s); hip.set(leg.position.x, 0.49 * H, 0); leg.position.sub(hip).applyQuaternion(q).add(hip); leg.quaternion.premultiply(q); });
    for (const [a, s] of [[b.left, 1], [b.right, -1]]) { a.up.position.x = shoulder * s * (1 - 0.42 * reach); if (walk) a.up.rotation.set(0.45 * walk * s, 0, -0.10 * s), a.lo.rotation.x = -0.25; if (reach) { a.up.rotation.x = THREE.MathUtils.lerp(a.up.rotation.x, -2.95, reach); a.up.rotation.z *= 1 - reach; a.lo.rotation.x *= 1 - reach; } }
  };
  return { ...b, head, pose };
}
