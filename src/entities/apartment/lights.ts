import * as THREE from 'three';
import { palette } from '../look/palette';

type Lamp = { light: THREE.PointLight; power: number };
const LAMPS = [
  [1.2, 3.6, 1, true], [1.2, 1.2, 0.8, true], [3.2, 1.65, 0.4, true], [5.8, 2.9, 1, true], [3.6, 3.4, 0.8, true], [3.4, 0.65, 0.4, false], [5.9, 0.65, 0.4, false],
] as const;

export const createLights = (compact: boolean) => {
  const group = new THREE.Group(), sun = new THREE.DirectionalLight(0xfff0dc, 3), hemisphere = new THREE.HemisphereLight(0xffffff, 0x6b5a4c, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact ? 2048 : 4096);
  Object.assign(sun.shadow, { bias: -0.0003, normalBias: 0.015, radius: 3 });
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  sun.target.position.set(3.6, 0, 2.5);
  group.add(sun, sun.target, hemisphere);
  const lamps = LAMPS.map(([x, z, power, shadow]): Lamp => {
    const light = new THREE.PointLight(0xffe2c2, 1, shadow ? 6 : 1.9, 1.6);
    light.position.set(x, 2.32, z);
    light.castShadow = shadow;
    light.shadow.mapSize.setScalar(compact ? 256 : 512);
    Object.assign(light.shadow, { bias: -0.004, normalBias: 0.03, radius: 5 });
    group.add(light);
    return { light, power };
  });
  const set = (night: boolean, inside: boolean) => {
    sun.intensity = night ? 0 : 2.6;
    if (inside) sun.position.set(1.2, 5.6, 13); else sun.position.set(8.5, 12, 9.5);
    hemisphere.intensity = night ? 0.1 : inside ? 0.75 : 0.7;
    for (const { light, power } of lamps) { light.intensity = power * (night ? 7 : inside ? 1.6 : 0); light.visible = light.intensity > 0; }
    palette.glow.emissiveIntensity = night ? 3 : inside ? 1.4 : 0.3;
    palette.neon.emissiveIntensity = night ? 2.4 : inside ? 1.3 : 0.6;
  };
  return { group, set };
};
