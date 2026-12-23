import { model } from '../../shared/scene/assets';
import { CEILING, box, low, solid, split, up } from '../../shared/scene/primitives';
import { chair, cupboard, doubleBed, fittedKitchen, laundryCupboard, legs, niche, officeChair, pendant, pillow, slats, sofa, television } from '../furniture/furniture';
import { palette } from '../look/palette';

export const buildModular = () => {
  fittedKitchen({ hiddenFridge: false, upper: palette.cabinetAlt });
  laundryCupboard(palette.cabinet);
  model('potted_plant_04', .28, .98, { y: .9 });

  // living: sofa with overhead storage, media wall and two storage poufs
  split(0, .008, 0, CEILING, 2.6, 4.6, palette.accentWall);
  sofa(palette.sofa, palette.black);
  pillow(.46, .7, 2.98, .4, palette.accentCloth, .25, .3); pillow(.46, .7, 4.14, .4, palette.darkCloth, -.25, .3);
  cupboard({ x: [0, .32], y: [1.9, CEILING], z: [2.6, 4.44], face: '+x', columns: 4 }); box(up, .02, .3, 1.888, 1.9, 2.64, 4.4, palette.glow).castShadow = false;
  solid(0, .87, 2.64, 4.55);
  box(low, .72, 2.02, 0, .014, 2.95, 4.44, palette.rug);
  for (const z of [3.66, 4.04]) { box(low, 1.14, 1.5, .02, .38, z, z + .36, palette.cloth, .02); box(low, 1.13, 1.51, .38, .42, z - .01, z + .37, palette.wood); }
  solid(1.13, 1.51, 3.65, 4.41);
  slats(2.4, 3.62, 4.58, .5, 2.02);
  cupboard({ x: [2.08, 2.42], y: [.1, .5], z: [3.32, 4.58], face: '-x', columns: 3 }); cupboard({ x: [2.08, 2.42], y: [2.02, CEILING], z: [3.32, 4.58], face: '-x', columns: 3, front: palette.cabinetAlt });
  niche({ x: [2.14, 2.42], y: [.5, 2.02], z: [3.32, 3.62], face: '-x', shelves: 4 }); television(2.385, -1, 3.68, 4.54, .88);
  box(up, 2.1, 2.4, 2.008, 2.02, 3.66, 4.56, palette.glow).castShadow = false;
  model('ceramic_vase_02', 2.28, 3.47, { y: .52, scale: .8 }); model('wooden_bowl_01', 2.28, 3.47, { y: .9, scale: .7 }); model('ceramic_vase_01', 2.28, 3.47, { y: 1.29, scale: .7, parent: up }); model('standing_picture_frame_01', 2.28, 3.47, { y: 1.67, angle: -Math.PI / 2, parent: up });
  solid(2.06, 2.42, 3.32, 4.58);

  // dining: table for four, chest bench against the wall
  box(low, 1.62, 2.3, .72, .75, 2.2, 3.22, palette.wood); legs(1.66, 2.26, .72, 2.24, 3.18, palette.black, .035);
  cupboard({ x: [2.04, 2.42], y: [0, .43], z: [2.2, 3.22], face: '-x', columns: 2 }); box(low, 2.04, 2.42, .43, .48, 2.2, 3.22, palette.cloth, .02); box(low, 2.36, 2.42, .52, .95, 2.2, 3.22, palette.cloth, .02);
  chair(1.62, 2.46, 0); chair(1.62, 2.97, 0); pendant(1.98, 2.45); pendant(1.98, 2.97);
  model('ceramic_vase_03', 1.96, 2.71, { y: .75, scale: .6 }); solid(1.4, 2.42, 2.2, 3.24);

  // terrace: chest bench with a small garden
  cupboard({ x: [.02, 1.3], y: [0, .42], z: [5.2, 5.6], face: '-z', columns: 3 }); box(low, .02, 1.3, .42, .47, 5.2, 5.6, palette.cloth, .02);
  slats(.03, 4.76, 5.6, 0, 1.9, 1); model('potted_plant_02', 2.24, 5.28, { scale: .85 }); model('potted_plant_04', 1.16, 5.4, { y: .47 });
  solid(0, 1.32, 5.18, 5.6); solid(1.95, 2.5, 5, 5.6);

  // hall: shallow tilt-out shoe cupboard
  cupboard({ x: [3.3, 3.92], y: [.1, 1.02], z: [1.2, 1.38], face: '+z', rows: 3 }); box(low, 3.29, 3.93, 1.02, 1.05, 1.2, 1.39, palette.wood);
  split(3.34, 3.88, 1.25, 2.1, 1.2, 1.206, palette.mirror); solid(3.28, 3.94, 1.2, 1.38);

  // suite: wardrobe to the ceiling, bridge over the bed, drawers under it
  cupboard({ x: [5.62, 7.19], y: [0, CEILING], z: [1.22, 1.77], face: '+z', columns: 2 }); split(5.64, 6.38, .02, 2.48, 1.77, 1.774, palette.mirror); solid(5.6, 7.2, 1.2, 1.78);
  split(7.185, 7.2, 0, CEILING, 1.8, 4.1, palette.wood); box(low, 4.98, 7.1, 0, .016, 1.98, 3.6, palette.rug);
  doubleBed(palette.cabinet); cupboard({ x: [5.3, 7.1], y: [.05, .33], z: [2.18, 3.62], face: '-x', columns: 2 }); pillow(6.68, .73, 2.9, .32, palette.accentCloth, 0, -.45);
  cupboard({ x: [6.84, 7.185], y: [1.78, CEILING], z: [1.8, 3.66], face: '-x', columns: 4 }); box(up, 6.86, 7.18, 1.768, 1.78, 1.84, 3.62, palette.glow).castShadow = false;
  cupboard({ x: [6.74, 7.185], y: [0, CEILING], z: [3.66, 3.99], face: '-x', rows: 2 });
  cupboard({ x: [6.84, 7.185], y: [.2, .52], z: [1.82, 2.14], face: '-x', rows: 2 }); model('ceramic_vase_02', 7.02, 1.98, { y: .52, scale: .6 });
  solid(5.2, 7.2, 1.8, 4);
  slats(4.822, 2.24, 3.7, .3, 2.1, 1); television(4.84, 1, 2.44, 3.4, 1.05); cupboard({ x: [4.8, 5], y: [.42, .62], z: [2.24, 3.7], face: '+x', columns: 3 }); solid(4.8, 5, 2.24, 3.7);

  // office and guest room: desk wall plus trundle bed under cupboards
  split(2.55, 2.562, 0, CEILING, 2.2, 4.6, palette.accentWall);
  box(low, 2.56, 3.12, .72, .75, 2.98, 4.56, palette.wood); cupboard({ x: [2.56, 3.06], y: [.08, .72], z: [4.08, 4.54], face: '+x', rows: 3 }); legs(2.6, 3.08, .72, 3, 4.06, palette.black);
  niche({ x: [2.56, 2.84], y: [1.36, 1.78], z: [2.98, 4.56], face: '+x', shelves: 1 }); cupboard({ x: [2.56, 2.9], y: [1.78, CEILING], z: [2.98, 4.56], face: '+x', columns: 3 });
  model('book_encyclopedia_set_01', 2.71, 3.35, { y: 1.38, angle: Math.PI / 2, parent: up }); model('wicker_basket_01', 2.71, 4.2, { y: 1.38, angle: Math.PI / 2, scale: .8, parent: up });
  box(low, 2.68, 2.71, .92, 1.27, 3.2, 3.9, palette.blackGloss, .008); box(low, 2.71, 2.713, .935, 1.255, 3.215, 3.885, palette.screen); box(low, 2.63, 2.69, .75, 1.05, 3.52, 3.58, palette.metal); box(low, 2.88, 3.01, .75, .768, 3.34, 3.76, palette.metal, .006);
  model('desk_lamp_arm_01', 2.76, 4.3, { y: .75, scale: .55, angle: Math.PI / 2, tint: 0x1a1a1c }); officeChair(3.32, 3.54); solid(2.55, 3.14, 2.98, 4.6);
  cupboard({ x: [3.78, 4.64], y: [.04, .34], z: [2.68, 4.58], face: '-x', columns: 2 }); box(low, 3.8, 4.62, .34, .52, 2.7, 4.56, palette.linen, .06); box(low, 3.77, 4.64, .38, .57, 2.67, 3.9, palette.cloth, .06);
  for (const z of [3.2, 3.8, 4.35]) pillow(4.52, .72, z, .42, z === 3.8 ? palette.accentCloth : palette.linen, 0, -.2);
  cupboard({ x: [4.31, 4.65], y: [1.72, CEILING], z: [2.68, 4.58], face: '-x', columns: 4, front: palette.cabinetAlt }); box(up, 4.33, 4.63, 1.708, 1.72, 2.72, 4.54, palette.glow).castShadow = false;
  solid(3.76, 4.65, 2.66, 4.6);
};
