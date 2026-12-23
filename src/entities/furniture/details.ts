import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { model } from '../../shared/scene/assets';
import { CUT, add, box, cyl, low, split, up, type Range, type Surface } from '../../shared/scene/primitives';
import { palette } from '../look/palette';

const COVERS = [palette.darkCloth, palette.linen, palette.accentCloth, palette.cabinetAlt, palette.leather, palette.cloth];
type Row = { x: Range; z: Range; y: number; height?: number; seed?: number };

// A row of books along the longer side, standing on y.
export const books = ({ x, z, y, height = 0.24, seed = 0 }: Row) => {
  const alongZ = z[1] - z[0] > x[1] - x[0], [start, end] = alongZ ? z : x;
  for (let at = start, index = seed; ; index++) {
    const thickness = 0.018 + (index * 7 % 5) * 0.006, tall = height * (0.74 + (index * 5 % 7) * 0.042);
    if (at + thickness > end) return;
    const [x0, x1, z0, z1] = alongZ ? [x[0], x[1], at, at + thickness - 0.002] : [at, at + thickness - 0.002, z[0], z[1]];
    box(y < CUT ? low : up, x0, x1, y, y + tall, z0, z1, COVERS[index * 5 % COVERS.length]);
    at += thickness;
  }
};

export const bookPile = (x: number, y: number, z: number, count = 3) => {
  for (let index = 0; index < count; index++) {
    const book = box(y < CUT ? low : up, -0.12 + index * 0.012, 0.12 - index * 0.012, 0, 0.028, -0.085, 0.085, COVERS[(index * 2 + 2) % COVERS.length]);
    book.position.set(x, y + 0.014 + index * 0.029, z); book.rotation.y = 0.12 * (index - 1);
  }
};

export const candles = (x: number, y: number, z: number) => {
  for (const [dx, dz, height] of [[0, 0, 0.12], [0.07, 0.03, 0.08], [0.02, 0.08, 0.055]]) { cyl(low, x + dx, z + dz, y, y + height, 0.026, palette.linen); cyl(low, x + dx, z + dz, y + height, y + height + 0.016, 0.004, palette.glow).castShadow = false; }
};

export const throwBlanket = (x0: number, x1: number, top: number, z0: number, z1: number, material: Surface) => {
  add(low, new RoundedBoxGeometry(x1 - x0, 0.026, z1 - z0, 3, 0.012), material, (x0 + x1) / 2, top, (z0 + z1) / 2);
  for (let fringe = z0 + 0.01; fringe < z1; fringe += 0.024) box(low, x0 - 0.03, x0, top - 0.012, top - 0.004, fringe, fringe + 0.008, material);
};

export const placeSetting = (x: number, y: number, z: number) => {
  cyl(low, x, z, y, y + 0.004, 0.15, palette.darkCloth); cyl(low, x, z, y + 0.004, y + 0.014, 0.09, palette.white, 0.125); cyl(low, x, z, y + 0.014, y + 0.022, 0.06, palette.cabinetAlt, 0.085);
  for (const side of [-1, 1]) box(low, x - 0.09, x + 0.09, y + 0.004, y + 0.008, z + side * 0.165 - 0.006, z + side * 0.165 + 0.006, palette.metal);
  cyl(low, x + 0.16, z + 0.12, y, y + 0.11, 0.024, palette.glass, 0.034);
};

const skirting = () => {
  const height = 0.08, depth = 0.012;
  for (const [x0, x1, z0, z1] of [
    [0, depth, 2.6, 4.6], [2.42 - depth, 2.42, 2.14, 4.6], [2.55, 2.55 + depth, 2.2, 4.6], [4.65 - depth, 4.65, 2.2, 4.6], [3.87, 4.65, 2.2, 2.2 + depth], [2.55, 4.65, 4.6 - depth, 4.6],
    [4.8, 4.8 + depth, 2.2, 4.1], [7.2 - depth, 7.2, 1.8, 4.1], [4.8, 7.2, 4.1 - depth, 4.1], [2.55, 3.12, 2.1 - depth, 2.1], [3.24, 3.97, 1.2, 1.2 + depth],
  ]) box(low, x0, x1, 0, height, z0, z1, palette.cap);
};

const kitchen = () => {
  box(low, 0.1, 0.36, 0.9, 0.93, 0.7, 0.88, palette.blackGloss, 0.01); box(low, 0.1, 0.2, 0.93, 1.2, 0.7, 0.88, palette.blackGloss, 0.015); box(low, 0.1, 0.34, 1.13, 1.22, 0.7, 0.88, palette.metal, 0.015);
  cyl(low, 0.28, 0.79, 0.93, 0.99, 0.026, palette.white, 0.034); cyl(low, 0.27, 0.79, 1.09, 1.13, 0.02, palette.black);
  model('wooden_cutting_board', 0.05, 1.12, { y: 0.9, angle: 0 }).rotation.set(0, Math.PI / 2, 1.42, 'YXZ');
  for (const [z, height] of [[1.08, 0.13], [1.17, 0.1]]) { cyl(low, 0.17, z, 0.9, 0.9 + height, 0.036, palette.glass); cyl(low, 0.17, z, 0.9, 0.9 + height * 0.7, 0.032, palette.leather); cyl(low, 0.17, z, 0.9 + height, 0.915 + height, 0.038, palette.wood); }
  box(up, 0.012, 0.03, 1.4, 1.412, 0.72, 1.24, palette.metal);
  for (const [z, length] of [[0.78, 0.13], [0.87, 0.11], [0.96, 0.14], [1.05, 0.12]]) box(up, 0.026, 0.034, 1.4 - length, 1.4, z, z + 0.014, palette.metal);
  cyl(low, 0.08, 1.78, 0.9, 1.04, 0.028, palette.black); cyl(low, 0.08, 1.78, 1.04, 1.075, 0.007, palette.metal);
  box(low, 0.622, 0.632, 0.5, 0.79, 0.28, 0.46, palette.accentCloth, 0.004);
};

const bathroom = (x: number, end: number, rail: number) => {
  const shower = end - 0.8;
  cyl(low, x + 0.22, 0.28, 0.83, 0.96, 0.026, palette.black); cyl(low, x + 0.22, 0.28, 0.96, 0.99, 0.006, palette.metal);
  cyl(low, x + 0.62, 0.1, 0.83, 0.92, 0.03, palette.glass); for (const lean of [-0.012, 0.012]) cyl(low, x + 0.62 + lean, 0.1, 0.85, 1, 0.004, lean > 0 ? palette.accentCloth : palette.white);
  for (let roll = 0; roll < 3; roll++) { const towel = cyl(low, x + 0.27 + roll * 0.14, 0.2, 0.5, 0.8, 0.06, roll % 2 ? palette.cloth : palette.linen); towel.rotation.x = Math.PI / 2; towel.position.set(x + 0.27 + roll * 0.14, 0.395, 0.21); }
  box(low, x + 0.16, x + 0.68, 0.32, 0.335, 0.012, 0.4, palette.wood);
  box(low, rail, rail + 0.56, 1.19, 1.205, 1.04, 1.055, palette.metal);
  box(low, rail + 0.03, rail + 0.29, 0.66, 1.21, 1.032, 1.064, palette.linen, 0.008); box(low, rail + 0.33, rail + 0.53, 0.86, 1.21, 1.032, 1.064, palette.accentCloth, 0.008);
  box(low, shower - 0.62, shower - 0.06, 0, 0.016, 0.62, 1, palette.cloth, 0.006);
  box(low, end - 0.13, end - 0.012, 1.06, 1.075, 0.82, 1.08, palette.metal);
  for (const [z, height, material] of [[0.87, 0.15, palette.black], [0.95, 0.12, palette.linen], [1.03, 0.14, palette.accentCloth]] as const) cyl(low, end - 0.07, z, 1.075, 1.075 + height, 0.026, material);
};

// Everyday objects every decor shares.
export const livedIn = () => {
  skirting(); kitchen();
  bathroom(2.55, 4.65, 3.3); bathroom(4.8, 7.2, 5.6);
};

export const hexagons = (x: number, y: number, z: number) => {
  const radius = 0.12, step = radius * Math.sqrt(3);
  for (const [column, row, lit] of [[0, 0, 1], [1, 0, 0], [2, 0, 1], [0.5, 1, 0], [1.5, 1, 1], [2.5, 1, 0]]) {
    const plate = add(up, new THREE.CylinderGeometry(radius * 0.95, radius * 0.95, 0.018, 6), lit ? palette.neon : palette.cabinetAlt, x, y + row * radius * 1.5, z + column * step);
    plate.rotation.z = Math.PI / 2; plate.castShadow = false;
  }
};

export const ledLine = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: Surface = palette.glow) => { split(x0, x1, y0, y1, z0, z1, material); };
