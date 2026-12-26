import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Metres. Origin: inner corner of the kitchen beside the front door; +x to the suite, +z to the terrace.
export const CEILING = 2.5;
export const CUT = 1.25;

export type Surface = THREE.Material | THREE.Material[];
export type Range = readonly [number, number];
export type Solid = readonly [x0: number, x1: number, z0: number, z1: number];
export type Layer = { low: THREE.Group; up: THREE.Group; solids: Solid[]; storage: number };

export let low = new THREE.Group();
export let up = new THREE.Group();
let active: Layer;

export const createLayer = (): Layer => ({
  low: new THREE.Group(),
  up: new THREE.Group(),
  solids: [],
  storage: 0,
});
export const useLayer = (layer: Layer) => {
  active = layer;
  low = layer.low;
  up = layer.up;
};

const worldUv = (geometry: THREE.BufferGeometry, x: number, y: number, z: number) => {
  const { uv, normal, position } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(normal.getX(i)),
      ny = Math.abs(normal.getY(i)),
      nz = Math.abs(normal.getZ(i));
    const worldX = position.getX(i) + x,
      worldY = position.getY(i) + y,
      worldZ = position.getZ(i) + z;
    if (nx > ny && nx > nz) uv.setXY(i, worldZ, worldY);
    else if (ny > nz) uv.setXY(i, worldX, worldZ);
    else uv.setXY(i, worldX, worldY);
  }
  return geometry;
};

export const add = (
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: Surface,
  x: number,
  y: number,
  z: number,
) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = Array.isArray(material) || !material.transparent;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

export const box = (
  parent: THREE.Object3D,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  material: Surface,
  radius = 0,
) => {
  const width = x1 - x0,
    height = y1 - y0,
    depth = z1 - z0;
  const geometry = radius
    ? new RoundedBoxGeometry(
        width,
        height,
        depth,
        3,
        Math.min(radius, width / 2.01, height / 2.01, depth / 2.01),
      )
    : new THREE.BoxGeometry(width, height, depth);
  const x = (x0 + x1) / 2,
    y = (y0 + y1) / 2,
    z = (z0 + z1) / 2;
  return add(parent, worldUv(geometry, x, y, z), material, x, y, z);
};

export const cyl = (
  parent: THREE.Object3D,
  x: number,
  z: number,
  y0: number,
  y1: number,
  radius: number,
  material: Surface,
  topRadius = radius,
) =>
  add(
    parent,
    new THREE.CylinderGeometry(topRadius, radius, y1 - y0, 32),
    material,
    x,
    (y0 + y1) / 2,
    z,
  );

export const split = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  material: Surface,
) => {
  if (y0 < CUT) box(low, x0, x1, y0, Math.min(y1, CUT), z0, z1, material);
  if (y1 > CUT) box(up, x0, x1, Math.max(y0, CUT), y1, z0, z1, material);
};

export const solid = (x0: number, x1: number, z0: number, z1: number) => {
  active.solids.push([x0, x1, z0, z1]);
};
export const store = (cubicMetres: number) => {
  active.storage += cubicMetres;
};
