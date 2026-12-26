import { model } from '../../shared/scene/assets';
import { box, CEILING, low, solid, split, up } from '../../shared/scene/primitives';
import {
  chair,
  cupboard,
  doubleBed,
  fittedKitchen,
  laundryCupboard,
  legs,
  niche,
  pendant,
  pillow,
  slats,
  slidingWardrobe,
  sofa,
  television,
} from '../furniture/furniture';
import { buildOffice } from '../furniture/office';
import { palette } from '../look/palette';

export const buildModular = () => {
  fittedKitchen({ hiddenFridge: false, upper: palette.cabinetAlt });
  laundryCupboard(palette.cabinet);
  model('potted_plant_04', 0.28, 0.98, { y: 0.9 });

  // living: sofa with overhead storage, media wall and two storage poufs
  split(0, 0.008, 0, CEILING, 2.6, 4.6, palette.accentWall);
  sofa(palette.sofa, palette.black);
  pillow(0.46, 0.7, 2.98, 0.4, palette.accentCloth, 0.25, 0.3);
  pillow(0.46, 0.7, 4.14, 0.4, palette.darkCloth, -0.25, 0.3);
  cupboard({ x: [0, 0.32], y: [1.9, CEILING], z: [2.6, 4.44], face: '+x', columns: 4 });
  box(up, 0.02, 0.3, 1.888, 1.9, 2.64, 4.4, palette.glow).castShadow = false;
  solid(0, 0.87, 2.64, 4.55);
  box(low, 0.72, 2.02, 0, 0.014, 2.95, 4.44, palette.rug);
  for (const z of [3.66, 4.04]) {
    box(low, 1.14, 1.5, 0.02, 0.38, z, z + 0.36, palette.cloth, 0.02);
    box(low, 1.13, 1.51, 0.38, 0.42, z - 0.01, z + 0.37, palette.wood);
  }
  solid(1.13, 1.51, 3.65, 4.41);
  slats(2.4, 3.62, 4.58, 0.5, 2.02);
  cupboard({ x: [2.08, 2.42], y: [0.1, 0.5], z: [3.32, 4.58], face: '-x', columns: 3 });
  cupboard({
    x: [2.08, 2.42],
    y: [2.02, CEILING],
    z: [3.32, 4.58],
    face: '-x',
    columns: 3,
    front: palette.cabinetAlt,
  });
  niche({ x: [2.14, 2.42], y: [0.5, 2.02], z: [3.32, 3.62], face: '-x', shelves: 4 });
  television(2.385, -1, 3.68, 4.54, 0.88);
  box(up, 2.1, 2.4, 2.008, 2.02, 3.66, 4.56, palette.glow).castShadow = false;
  model('ceramic_vase_02', 2.28, 3.47, { y: 0.52, scale: 0.8 });
  model('wooden_bowl_01', 2.28, 3.47, { y: 0.9, scale: 0.7 });
  model('ceramic_vase_01', 2.28, 3.47, { y: 1.29, scale: 0.7, parent: up });
  model('standing_picture_frame_01', 2.28, 3.47, { y: 1.67, angle: -Math.PI / 2, parent: up });
  solid(2.06, 2.42, 3.32, 4.58);

  // dining: table for four, chest bench against the wall
  box(low, 1.62, 2.3, 0.72, 0.75, 2.2, 3.22, palette.wood);
  legs(1.66, 2.26, 0.72, 2.24, 3.18, palette.black, 0.035);
  cupboard({ x: [2.04, 2.42], y: [0, 0.43], z: [2.2, 3.22], face: '-x', columns: 2 });
  box(low, 2.04, 2.42, 0.43, 0.48, 2.2, 3.22, palette.cloth, 0.02);
  box(low, 2.36, 2.42, 0.52, 0.95, 2.2, 3.22, palette.cloth, 0.02);
  chair(1.62, 2.46, 0);
  chair(1.62, 2.97, 0);
  pendant(1.98, 2.45);
  pendant(1.98, 2.97);
  model('ceramic_vase_03', 1.96, 2.71, { y: 0.75, scale: 0.6 });
  solid(1.4, 2.42, 2.2, 3.24);

  // terrace: chest bench with a small garden
  cupboard({ x: [0.02, 1.3], y: [0, 0.42], z: [5.2, 5.6], face: '-z', columns: 3 });
  box(low, 0.02, 1.3, 0.42, 0.47, 5.2, 5.6, palette.cloth, 0.02);
  slats(0.03, 4.76, 5.6, 0, 1.9, 1);
  model('potted_plant_02', 2.33, 5.28, { y: 0.68, scale: 0.7 });
  model('potted_plant_04', 1.16, 5.4, { y: 0.47 });
  solid(0, 1.32, 5.18, 5.6);
  solid(1.95, 2.5, 5, 5.6);

  // hall: shallow tilt-out shoe cupboard
  cupboard({ x: [3.3, 3.92], y: [0.1, 1.02], z: [1.2, 1.38], face: '+z', rows: 3 });
  box(low, 3.29, 3.93, 1.02, 1.05, 1.2, 1.39, palette.wood);
  split(3.34, 3.88, 1.25, 2.1, 1.2, 1.206, palette.mirror);
  solid(3.28, 3.94, 1.2, 1.38);

  // suite: wardrobe to the ceiling, bridge over the bed, drawers under it
  slidingWardrobe(2, 0);
  split(7.185, 7.2, 0, CEILING, 1.8, 4.1, palette.wood);
  box(low, 4.98, 7.1, 0, 0.016, 1.98, 3.6, palette.rug);
  doubleBed(palette.cabinet);
  cupboard({ x: [5.3, 7.1], y: [0.05, 0.33], z: [2.18, 3.62], face: '-x', columns: 2 });
  pillow(6.68, 0.73, 2.9, 0.32, palette.accentCloth, 0, -0.45);
  cupboard({ x: [6.84, 7.185], y: [1.78, CEILING], z: [1.8, 3.66], face: '-x', columns: 4 });
  box(up, 6.86, 7.18, 1.768, 1.78, 1.84, 3.62, palette.glow).castShadow = false;
  niche({ x: [6.74, 7.185], y: [0, CEILING], z: [3.66, 3.99], face: '-x', shelves: 6 });
  cupboard({ x: [6.84, 7.185], y: [0.2, 0.52], z: [1.82, 2.14], face: '-x', rows: 2 });
  model('ceramic_vase_02', 7.02, 1.98, { y: 0.52, scale: 0.6 });
  solid(5.2, 7.2, 1.8, 4);
  slats(4.872, 2.14, 3.7, 0, 2.2, 1);
  television(4.89, 1, 2.44, 3.4, 1.05);
  cupboard({ x: [4.86, 5.04], y: [0.42, 0.62], z: [2.24, 3.7], face: '+x', columns: 3 });
  solid(4.8, 5.04, 2.14, 3.7);

  buildOffice();
};
