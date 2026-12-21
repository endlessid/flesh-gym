// The Flesh, 06B: what the growth looks like, kept simple on purpose.
//
// One lit material behind one function. Nothing else in this folder knows what is in here, so the
// file can be swapped for a finished skin as long as createSkin() returns the same three things.
// Attributes every growth geometry carries:
//   aAO     0 in a dark crease, 1 in the open
//   aEdge   0 on the body, 1 on a thin rim
//   aRest   where the point is while the lips are shut, so that the skin's pattern does not slide when they move
//   aDry    0 soaked, 1 dried out by fire       (extra: a skin may ignore it)
//   aScar   0 whole, 1 pale scar                (extra: a skin may ignore it)
import * as THREE from '../vendor/three.module.js';

const CFG = {
  flesh: 0x6a2c24, crease: 0x32110e, rim: 0xa07060, dry: 0x9a7b6d, scar: 0xcdb5a4, angry: 0x86211a,
  rough: { open: 0.74, damp: 0.52, dry: 0.95 },
  grain: { size: 0.006 },              // fine puckering of the skin, in metres
  breath: { size: 0.004, speed: 1.1 },
};

export function createSkin() {
  const own = { uTime: { value: 0 }, uAgitation: { value: 0 } };
  for (const [k, v] of Object.entries({ uFlesh: CFG.flesh, uCrease: CFG.crease, uRim: CFG.rim, uDryTint: CFG.dry, uScarTint: CFG.scar, uAngry: CFG.angry })) own[k] = { value: new THREE.Color(v) };
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aAO, aEdge, aDry, aScar; attribute vec3 aRest; uniform float uTime, uAgitation;
        varying float vAO, vEdge, vDry, vScar; varying vec3 vAt;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vAO = aAO; vEdge = aEdge; vDry = aDry; vScar = aScar; vAt = aRest;
        transformed += normal * ${CFG.breath.size.toFixed(4)} * (1.0 + 1.5 * uAgitation) * (1.0 - aEdge) * sin(uTime * ${CFG.breath.speed.toFixed(2)} * (1.0 + uAgitation) + dot(position, vec3(1.3, 0.9, 1.1)));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uFlesh, uCrease, uRim, uDryTint, uScarTint, uAngry; uniform float uAgitation;
        varying float vAO, vEdge, vDry, vScar; varying vec3 vAt;
        float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float bumps(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
        float pucker(vec3 p) { return bumps(p * vec3(17.0, 11.0, 17.0)) + 0.45 * bumps(p * 37.0 + 5.0); }
        float mottle(vec3 p) { return 0.5 + 0.25 * sin(p.x * 5.1 + 2.0 * sin(p.y * 3.3 + p.z)) + 0.25 * sin(p.z * 6.3 + 1.7 * sin(p.x * 2.9 - p.y * 4.1)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float mo = mottle(vAt), deep = smoothstep(0.62, 0.08, vAO);
        vec3 skin = mix(uFlesh, uAngry, uAgitation * 0.7) * (0.86 + 0.26 * mo);
        skin = mix(skin, uCrease, deep * 0.82);
        skin = mix(skin, uRim, vEdge * (0.55 + 0.25 * mo));
        skin = mix(skin, uDryTint * (0.62 + 0.5 * vAO) * (0.9 + 0.2 * mo), vDry * 0.8);
        skin = mix(skin, uScarTint, vScar * 0.85);
        diffuseColor.rgb = skin;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(mix(${CFG.rough.open}, ${CFG.rough.damp}, deep * 0.8 + 0.2 * mo), ${CFG.rough.dry}, max(vDry, vScar * 0.6));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float h = pucker(vAt) * ${CFG.grain.size.toFixed(4)} * (1.0 + 2.0 * vDry), fade = clamp(1.6 - length(vViewPosition) * 0.22, 0.0, 1.0);
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);
          normal = normalize(abs(det) * normal - fade * sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }`)
      // the light that comes from all round does not reach into a crease
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        float shut = mix(0.3, 1.0, smoothstep(0.0, 0.85, vAO));
        reflectedLight.indirectDiffuse *= shut; reflectedLight.directDiffuse *= mix(0.6, 1.0, shut); reflectedLight.directSpecular *= shut;`);
  };
  return { material, setAgitation(k) { own.uAgitation.value = k; }, update(t) { own.uTime.value = t; } };
}
