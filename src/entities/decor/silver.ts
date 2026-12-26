import * as THREE from 'three';
import { model } from '../../shared/scene/assets';
import { add, box, CEILING, cyl, low, solid, split, up } from '../../shared/scene/primitives';
import {
  chair,
  doubleBed,
  kitchenFixtures,
  legs,
  pendant,
  pillow,
  slats,
  sofa,
  television,
} from '../furniture/furniture';
import { buildOffice } from '../furniture/office';
import { palette } from '../look/palette';

export const buildSilver = () => {
  // kitchen
  box(low, 0.04, 0.55, 0, 0.1, 0.06, 1.86, palette.black);
  box(low, 0, 0.58, 0.1, 0.86, 0.06, 1.86, palette.cabinet);
  box(low, 0, 0.62, 0.86, 0.9, 0.04, 1.88, palette.stone);
  for (const z of [0.68, 1.27])
    box(low, 0.58, 0.584, 0.1, 0.86, z - 0.003, z + 0.003, palette.black);
  for (const [a, b] of [
    [0.72, 1.23],
    [1.31, 1.82],
  ])
    box(low, 0.59, 0.605, 0.78, 0.795, a, b, palette.metal);
  kitchenFixtures();
  split(0, 0.012, 0.9, 1.52, 0.04, 1.88, palette.showerTile);
  box(up, 0, 0.34, 1.52, 2.25, 0.7, 1.86, palette.cabinet);
  box(up, 0.34, 0.344, 1.52, 2.25, 1.277, 1.283, palette.black);
  box(up, 0, 0.38, 1.6, 1.68, 0.1, 0.66, palette.metal);
  box(up, 0, 0.24, 1.68, CEILING, 0.26, 0.5, palette.metal);
  box(up, 0.02, 0.32, 1.512, 1.52, 0.72, 1.84, palette.glow);
  box(low, 0, 0.66, 0.02, 1.82, 1.92, 2.56, palette.metal, 0.02);
  box(low, 0.66, 0.664, 0.02, 1.82, 1.92, 2.56, palette.cabinet);
  box(low, 0.661, 0.667, 0.66, 0.67, 1.92, 2.56, palette.black);
  box(low, 0.67, 0.69, 0.75, 1.35, 1.98, 2.0, palette.black);
  box(low, 0.67, 0.69, 0.3, 0.6, 1.98, 2.0, palette.black);
  solid(0, 0.66, 0, 2.58);
  box(low, 1.68, 2.05, 0.5, 0.88, 0.02, 0.48, palette.white, 0.03);
  box(low, 1.73, 2.0, 0.872, 0.884, 0.08, 0.42, palette.cloth);
  box(low, 1.72, 2.02, 0, 0.5, 0.06, 0.42, palette.cabinet);
  box(low, 1.82, 2.41, 0, 0.85, 0.58, 1.18, palette.cabinet, 0.02);
  {
    const door = add(
      low,
      new THREE.TorusGeometry(0.19, 0.025, 14, 48),
      palette.metal,
      1.815,
      0.42,
      0.88,
    );
    door.rotation.y = Math.PI / 2;
    const pane = cyl(low, 1.815, 0.88, 0.41, 0.43, 0.175, palette.blackGloss);
    pane.rotation.z = Math.PI / 2;
    box(low, 1.812, 1.822, 0.72, 0.81, 0.64, 1.12, palette.black);
  }
  solid(1.66, 2.42, 0, 1.18);

  // living and dining
  split(0, 0.008, 0, CEILING, 2.6, 4.6, palette.accentWall);
  sofa(palette.sofa, palette.metal);
  pillow(0.46, 0.7, 2.98, 0.4, palette.leather, 0.25, 0.3);
  pillow(0.5, 0.67, 3.28, 0.34, palette.darkCloth, -0.15, 0.35);
  pillow(0.46, 0.7, 4.14, 0.4, palette.darkCloth, -0.25, 0.3);
  pillow(0.52, 0.67, 3.87, 0.32, palette.leather, 0.1, 0.35);
  solid(0, 0.86, 2.64, 4.55);
  box(low, 0.7, 2.02, 0, 0.014, 3.0, 4.42, palette.rug);
  cyl(low, 1.32, 3.86, 0.36, 0.385, 0.27, palette.metal);
  cyl(low, 1.32, 3.86, 0.012, 0.03, 0.19, palette.metal);
  cyl(low, 1.32, 3.86, 0.03, 0.36, 0.022, palette.metal);
  box(low, 1.22, 1.42, 0.385, 0.41, 3.76, 3.92, palette.leather);
  cyl(low, 1.4, 3.98, 0.385, 0.46, 0.035, palette.black);
  solid(1.1, 1.54, 3.64, 4.08);
  slats(2.4, 3.32, 4.58, 0, CEILING);
  box(low, 2.06, 2.385, 0.2, 0.5, 3.36, 4.52, palette.cabinet, 0.01);
  box(low, 2.055, 2.06, 0.345, 0.352, 3.38, 4.5, palette.black);
  box(low, 2.1, 2.385, 0.19, 0.2, 3.4, 4.48, palette.glow);
  television(2.36, -1, 3.4, 4.5, 0.84);
  box(low, 2.16, 2.28, 0.5, 0.56, 3.74, 4.2, palette.black, 0.02);
  model('potted_plant_04', 2.22, 3.5, { y: 0.5 });
  solid(2.05, 2.42, 3.34, 4.55);
  box(low, 1.7, 2.41, 0.72, 0.75, 2.2, 3.22, palette.wood);
  legs(1.74, 2.38, 0.72, 2.24, 3.18, palette.metal, 0.035);
  box(low, 1.74, 2.38, 0.69, 0.72, 2.24, 3.18, palette.metal);
  chair(1.7, 2.46, 0);
  chair(1.7, 2.97, 0);
  chair(2.06, 3.17, Math.PI / 2);
  model('wooden_bowl_01', 2.06, 2.7, { y: 0.75 });
  solid(1.48, 2.42, 2.2, 3.3);
  pendant(2.06, 2.45);
  pendant(2.06, 2.97);
  box(up, 2.4, 2.42, 1.4, 2.0, 2.36, 3.06, palette.black);
  box(up, 2.396, 2.4, 1.43, 1.97, 2.39, 3.03, palette.cloth);
  box(up, 2.392, 2.396, 1.5, 1.76, 2.5, 2.8, palette.leather);
  box(up, 2.388, 2.392, 1.66, 1.9, 2.68, 2.93, palette.metal);

  // terrace
  cyl(low, 0.82, 5.25, 0.7, 0.72, 0.27, palette.metal);
  cyl(low, 0.82, 5.25, 0.02, 0.7, 0.02, palette.metal);
  cyl(low, 0.82, 5.25, -0.01, 0.02, 0.18, palette.metal);
  chair(0.32, 5.25, 0);
  model('potted_plant_01', 2.33, 5.28, { y: 0.68, scale: 0.7 });
  cyl(low, 0.82, 5.25, 0.72, 0.8, 0.04, palette.leather);
  solid(0.1, 1.09, 4.95, 5.6);
  solid(2.1, 2.5, 5.1, 5.6);

  // hall
  box(low, 2.62, 3.9, 0, 0.012, 1.42, 1.88, palette.rugAlt);

  // suite
  split(7.188, 7.2, 0, CEILING, 1.8, 4.1, palette.accentWall);
  box(low, 5.62, 7.19, 0, 2.3, 1.22, 1.74, palette.cabinet);
  box(low, 5.64, 6.4, 0.04, 2.26, 1.74, 1.755, palette.mirror);
  box(low, 6.41, 7.17, 0.04, 2.26, 1.755, 1.77, palette.cabinet);
  for (const x of [5.63, 6.4, 7.17])
    box(low, x - 0.01, x + 0.01, 0.02, 2.28, 1.74, 1.78, palette.black);
  solid(5.6, 7.2, 1.2, 1.78);
  box(low, 5.0, 7.1, 0, 0.016, 1.98, 3.86, palette.rug);
  doubleBed(palette.cabinet);
  pillow(6.7, 0.73, 2.9, 0.3, palette.leather, 0, -0.45);
  for (let i = 0; i < 6; i++)
    split(7.12, 7.188, 0.3, 1.24, 1.98 + i * 0.315, 2.285 + i * 0.315, palette.leather);
  for (const [a, b] of [
    [1.82, 2.14],
    [3.66, 3.98],
  ]) {
    box(low, 6.82, 7.18, 0.22, 0.5, a, b, palette.metal, 0.012);
    box(low, 6.814, 6.82, 0.355, 0.362, a + 0.01, b - 0.01, palette.black);
    legs(6.84, 7.16, 0.22, a + 0.02, b - 0.02, palette.metal, 0.02);
    const z = (a + b) / 2;
    cyl(low, 7.02, z, 0.5, 0.52, 0.055, palette.black);
    cyl(low, 7.02, z, 0.52, 0.68, 0.01, palette.metal);
    cyl(low, 7.02, z, 0.66, 0.84, 0.1, palette.glow, 0.07);
  }
  solid(5.2, 7.2, 1.8, 4.0);
  slats(4.872, 2.14, 3.45, 0, 2.2, 1);
  box(up, 4.89, 4.92, 1.25, 1.62, 2.44, 3.4, palette.blackGloss);
  box(low, 4.89, 4.92, 1.07, 1.25, 2.44, 3.4, palette.blackGloss);
  solid(4.8, 4.92, 2.14, 3.45);

  buildOffice();
};
