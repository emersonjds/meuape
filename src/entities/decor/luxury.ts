import { model } from '../../shared/scene/assets';
import { box, CEILING, cyl, low, solid, split, up } from '../../shared/scene/primitives';
import {
  cupboard,
  doubleBed,
  fittedKitchen,
  laundryCupboard,
  painting,
  pillow,
  slidingWardrobe,
  television,
  wallPanels,
} from '../furniture/furniture';
import { buildOffice } from '../furniture/office';
import { palette } from '../look/palette';

export const buildLuxury = () => {
  fittedKitchen({ hiddenFridge: true, upper: palette.cabinet });
  laundryCupboard(palette.cabinet);
  model('ceramic_vase_02', 0.3, 0.98, { y: 0.9, scale: 0.7 });

  // living and dining
  split(0, 0.008, 0, CEILING, 2.6, 4.6, palette.accentWall);
  wallPanels(0.008, 2.6, 4.6, 3);
  model('sofa_02', 0.46, 3.57, { angle: Math.PI / 2 });
  pillow(0.42, 0.62, 2.98, 0.36, palette.accentCloth, 0.2, 0.3);
  pillow(0.42, 0.62, 4.16, 0.36, palette.linen, -0.2, 0.3);
  solid(0, 0.88, 2.64, 4.5);
  box(low, 0.72, 2.02, 0, 0.014, 2.95, 4.44, palette.rug);
  for (const [x, z, height, radius] of [
    [1.26, 3.88, 0.36, 0.23],
    [1.18, 4.25, 0.46, 0.15],
  ]) {
    cyl(low, x, z, 0.014, 0.03, radius * 0.7, palette.metal);
    cyl(low, x, z, 0.03, height, 0.025, palette.metal);
    cyl(low, x, z, height, height + 0.025, radius, palette.slab);
  }
  model('brass_vase_04', 1.24, 3.88, { y: 0.385 });
  solid(1.03, 1.49, 3.65, 4.4);
  split(2.395, 2.42, 0, CEILING, 3.32, 4.58, palette.slab);
  for (const z of [3.32, 4.565]) split(2.385, 2.42, 0, CEILING, z, z + 0.015, palette.metal);
  cupboard({ x: [2.08, 2.395], y: [0.24, 0.5], z: [3.36, 4.54], face: '-x', columns: 3 });
  box(low, 2.1, 2.38, 0.225, 0.24, 3.4, 4.5, palette.glow).castShadow = false;
  television(2.395, -1, 3.42, 4.48, 0.86);
  model('horse_statue_01', 2.23, 4.38, { y: 0.5, angle: -1.2 });
  model('ceramic_vase_01', 2.23, 3.48, { y: 0.5, scale: 0.75 });
  solid(2.06, 2.42, 3.32, 4.58);
  box(low, 1.68, 2.4, 0.72, 0.75, 2.2, 3.22, palette.slab, 0.012);
  for (const z of [2.45, 2.97]) {
    cyl(low, 2.05, z, 0.02, 0.72, 0.05, palette.metal);
    cyl(low, 2.05, z, 0, 0.02, 0.16, palette.metal);
  }
  for (const z of [2.45, 2.97]) model('dining_chair_02', 1.76, z, { angle: Math.PI / 2 });
  model('ceramic_vase_03', 2.12, 2.71, { y: 0.75, scale: 0.8 });
  solid(1.46, 2.42, 2.2, 3.24);
  model('modern_ceiling_lamp_01', 2.05, 2.71, { y: CEILING - 0.95, parent: up });
  painting(2.42, -1, 1.2, 2.1, 2.3, 3.12);
  box(up, 0, 0.22, 2.4, CEILING, 2.6, 4.45, palette.ceiling);
  box(up, 0.22, 0.232, 2.42, 2.45, 2.6, 4.45, palette.glow).castShadow = false;

  // terrace
  model('outdoor_table_chair_set_01', 0.64, 5.22, { angle: Math.PI / 2, without: 'chair_02' });
  model('potted_plant_01', 2.33, 5.27, { y: 0.68, scale: 0.75 });
  model('potted_plant_04', 0.84, 5.22, { y: 0.73, scale: 0.7 });
  solid(0, 1.24, 4.86, 5.6);
  solid(2, 2.5, 5, 5.6);

  // hall
  box(low, 2.62, 3.9, 0, 0.012, 1.42, 1.88, palette.rug);
  model('ornate_mirror_01', 3.62, 1.217, { y: 1.1, scale: 1.2, parent: up });

  // suite
  split(7.185, 7.2, 0, CEILING, 1.8, 4.1, palette.wood);
  for (let panel = 0; panel < 5; panel++)
    split(7.11, 7.185, 0.3, 1.24, 1.84 + panel * 0.444, 2.276 + panel * 0.444, palette.linen);
  split(7.17, 7.185, 1.25, 1.262, 1.8, 4.1, palette.metal);
  slidingWardrobe(3, 1);
  box(low, 4.98, 7.1, 0, 0.016, 1.98, 3.9, palette.rug);
  doubleBed(palette.linen);
  pillow(6.68, 0.73, 2.9, 0.32, palette.accentCloth, 0, -0.45);
  for (const [start, end] of [
    [1.82, 2.14],
    [3.66, 3.98],
  ]) {
    const middle = (start + end) / 2;
    cupboard({ x: [6.82, 7.1], y: [0.22, 0.5], z: [start, end], face: '-x' });
    box(low, 6.81, 7.11, 0.5, 0.52, start - 0.01, end + 0.01, palette.slab);
    model('modern_ceiling_lamp_01', 6.96, middle, { y: 1.18, scale: 0.55, parent: up });
    cyl(up, 6.96, middle, 1.7, CEILING, 0.004, palette.metal);
  }
  model('brass_vase_04', 6.96, 3.82, { y: 0.52 });
  solid(5.2, 7.2, 1.8, 4);
  split(4.85, 4.865, 0, CEILING, 2.14, 3.7, palette.slab);
  television(4.865, 1, 2.44, 3.4, 1.05);
  solid(4.8, 4.92, 2.14, 3.7);

  buildOffice();
};
