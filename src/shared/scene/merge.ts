import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Batch = { material: THREE.Material; castShadow: boolean; geometries: THREE.BufferGeometry[] };

const withIndex = (source: THREE.BufferGeometry, range?: { start: number; count: number }) => {
  const index = source.index
    ? Array.from(source.index.array)
    : Array.from({ length: source.attributes.position.count }, (_, vertex) => vertex);
  const geometry = source.clone();
  geometry.clearGroups();
  geometry.setIndex(range ? index.slice(range.start, range.start + range.count) : index);
  return geometry;
};

// One draw call per material instead of one per board. Meshes under a `loose` holder are left alone.
export const mergeStatic = (group: THREE.Group) => {
  const batches = new Map<string, Batch>();
  const collect = (
    mesh: THREE.Mesh,
    material: THREE.Material,
    range?: { start: number; count: number },
  ) => {
    const key = `${material.uuid}:${mesh.castShadow}`;
    const batch = batches.get(key) ?? { material, castShadow: mesh.castShadow, geometries: [] };
    batch.geometries.push(withIndex(mesh.geometry, range).applyMatrix4(mesh.matrixWorld));
    batches.set(key, batch);
  };
  group.updateMatrixWorld(true);
  const merged = group.children.filter((child) => !child.userData.loose);
  for (const child of merged) {
    child.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const mesh = node as THREE.Mesh;
      if (Array.isArray(mesh.material)) {
        for (const range of mesh.geometry.groups)
          collect(mesh, mesh.material[range.materialIndex ?? 0], range);
      } else collect(mesh, mesh.material);
    });
    group.remove(child);
  }
  for (const { material, castShadow, geometries } of batches.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    for (const geometry of geometries) geometry.dispose();
  }
};
