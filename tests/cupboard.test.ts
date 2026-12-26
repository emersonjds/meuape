import * as THREE from 'three';
import { expect, it } from 'vitest';
import { cupboard } from '../src/entities/furniture/furniture';
import { createLayer, useLayer } from '../src/shared/scene/primitives';

it.each(['+x', '-x', '+z', '-z'] as const)(
  'runs neighbouring cupboard leaves facing %s on separate tracks',
  (face) => {
    const layer = createLayer();
    useLayer(layer);
    cupboard({ x: [0, 1], y: [0, 1], z: [0, 1], face, columns: 2 });
    layer.low.updateMatrixWorld(true);
    const alongZ = face.endsWith('x'),
      outward = face.startsWith('+') ? 1 : -1;
    const distanceTo = (across: number) => {
      const outside = 0.5 + outward * 2;
      const origin = alongZ
        ? new THREE.Vector3(outside, 0.5, across)
        : new THREE.Vector3(across, 0.5, outside);
      const direction = alongZ
        ? new THREE.Vector3(-outward, 0, 0)
        : new THREE.Vector3(0, 0, -outward);
      return new THREE.Raycaster(origin, direction).intersectObject(layer.low)[0]!.distance;
    };
    expect(distanceTo(0.25)).toBeCloseTo(1.5);
    expect(distanceTo(0.75)).toBeCloseTo(1.524);
  },
);
