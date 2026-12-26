import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

vi.mock('three/addons/loaders/GLTFLoader.js', async () => {
  const { BoxGeometry, Group, Mesh, MeshStandardMaterial } = await import('three');
  class GLTFLoader {
    setMeshoptDecoder() {
      return this;
    }
    async loadAsync(url: string) {
      if (url.includes('horse_statue')) throw new Error('offline');
      const scene = new Group();
      for (const name of ['table', 'chair_02']) {
        const mesh = new Mesh(new BoxGeometry(1, 2, 1), new MeshStandardMaterial());
        mesh.name = name;
        mesh.position.set(3, 5, 0);
        scene.add(mesh);
      }
      return { scene };
    }
  }
  return { GLTFLoader };
});

vi.mock('../src/entities/furniture/screens', async () => {
  const { MeshBasicMaterial } = await import('three');
  const material = new MeshBasicMaterial();
  return { screens: () => ({ racing: material, editor: material, desktop: material }) };
});

import { createLights } from '../src/entities/apartment/lights';
import { airConditioners, slidingDoors, stops, views } from '../src/entities/apartment/plan';
import { buildShell } from '../src/entities/apartment/shell';
import { buildDecor, decorIds } from '../src/entities/decor/decors';
import { blockedBy } from '../src/features/walk/walk';
import { findPath, nearestFree } from '../src/shared/lib/grid-path';

const shell = buildShell();

describe.each(decorIds)('%s', (id) => {
  const { layer, loadModels } = buildDecor(id);
  const blocked = blockedBy([...shell.layer.solids, ...layer.solids]);

  it.each(stops)('lets a visitor walk from the front door to $id', ({ at }) => {
    const [x, z] = nearestFree(blocked, at);
    expect(Math.hypot(x - at[0], z - at[1])).toBeLessThan(0.3);
    expect(findPath(blocked, stops[0].at, at)).not.toBeNull();
  });

  it('keeps furniture inside the apartment', () => {
    const bounds = new THREE.Box3()
      .setFromObject(layer.low)
      .union(new THREE.Box3().setFromObject(layer.up));
    expect(bounds.min.x).toBeGreaterThanOrEqual(-0.01);
    expect(bounds.min.z).toBeGreaterThanOrEqual(-0.01);
    expect(bounds.max.x).toBeLessThanOrEqual(7.21);
    expect(bounds.max.z).toBeLessThanOrEqual(5.66);
    expect(bounds.max.y).toBeLessThanOrEqual(2.51);
  });

  it('draws fitted furniture with one mesh per material and shadow mode', () => {
    const meshes = [layer.low, layer.up].flatMap((group) =>
      group.children.filter((child) => child instanceof THREE.Mesh),
    );
    expect(meshes.length).toBeLessThan(55);
  });

  it('leaves room to reach both office chairs', () => {
    for (const target of [
      [3.4, 2.5],
      [3.5, 3.5],
    ] as const)
      expect(findPath(blocked, stops[0].at, target)).not.toBeNull();
  });

  it.each(slidingDoors)(
    'slides the $room door along the wall without touching furniture',
    ({ leaf: [x0, x1, z0, z1] }) => {
      layer.low.updateMatrixWorld(true);
      layer.up.updateMatrixWorld(true);
      const alongX = x1 - x0 > z1 - z0,
        travel = alongX ? x1 - x0 : z1 - z0;
      for (const height of [0.3, 1, 1.6, 2]) {
        const start = alongX
          ? new THREE.Vector3(x0, height, (z0 + z1) / 2)
          : new THREE.Vector3((x0 + x1) / 2, height, z0);
        const path = new THREE.Raycaster(
          start,
          new THREE.Vector3(alongX ? 1 : 0, 0, alongX ? 0 : 1),
          0,
          travel,
        );
        expect(path.intersectObjects([layer.low, layer.up])).toEqual([]);
      }
    },
  );

  it.each(airConditioners)(
    'keeps the air conditioner of the $room free of furniture',
    ({ x, wall }) => {
      for (const group of [layer.low, layer.up, shell.layer.up]) group.updateMatrixWorld(true);
      const airflow = new THREE.Raycaster(
        new THREE.Vector3(x, 2.3, wall - 1.4),
        new THREE.Vector3(0, 0, 1),
        0,
        1.4,
      );
      expect(airflow.intersectObjects([layer.low, layer.up])).toEqual([]);
      expect(airflow.intersectObject(shell.layer.up).length).toBeGreaterThan(0);
    },
  );

  it('counts the models that failed to download', async () => {
    expect(await loadModels()).toBe(id === 'alto-padrao' ? 1 : 0);
  });
});

it('gives the modular decor more cupboard space than the luxury one', () => {
  expect(buildDecor('modulados').layer.storage).toBeGreaterThan(
    buildDecor('alto-padrao').layer.storage,
  );
});

it('switches lamps on at night and the sun off', () => {
  const lights = createLights(true);
  const sun = lights.group.children.find((child) => child instanceof THREE.DirectionalLight);
  const lamp = lights.group.children.find((child) => child instanceof THREE.PointLight);
  lights.set(true, true);
  expect([sun?.intensity, lamp?.visible]).toEqual([0, true]);
  lights.set(false, true);
  expect(lamp?.intensity).toBeCloseTo(1.6);
  lights.set(false, false);
  expect(lamp?.visible).toBe(false);
});

it('stands every indoor camera inside the walls', () => {
  const blocked = blockedBy(shell.layer.solids);
  for (const view of Object.values(views))
    if ('at' in view) expect(blocked(view.at[0], view.at[2])).toBe(false);
});
