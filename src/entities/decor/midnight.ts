import { model } from '../../shared/scene/assets';
import { CEILING, box, cyl, low, solid, split, up } from '../../shared/scene/primitives';
import { bookPile, books, candles, ledLine, placeSetting, throwBlanket } from '../furniture/details';
import { cupboard, doubleBed, fittedKitchen, laundryCupboard, painting, pillow, slats, sofa, television, wallPanels } from '../furniture/furniture';
import { buildOffice } from '../furniture/office';
import { palette } from '../look/palette';

const living = () => {
  split(0, .008, 0, CEILING, 2.6, 4.6, palette.accentWall); wallPanels(.008, 2.6, 4.6, 3);
  sofa(palette.sofa, palette.metal);
  for (const [z, size, material, turn] of [[2.96, .42, palette.leather, .25], [3.22, .34, palette.linen, -.1], [4.2, .42, palette.accentCloth, -.25], [3.96, .34, palette.darkCloth, .1]] as const) pillow(.48, .7, z, size, material, turn, .32);
  throwBlanket(.4, .89, .535, 3.5, 3.82, palette.cloth); box(low, .87, .888, .2, .53, 3.5, 3.82, palette.cloth, .008);
  solid(0, .89, 2.64, 4.55);
  for (const [z0, z1] of [[2.74, 3.2], [3.37, 3.83], [4, 4.46]]) painting(.02, 1, 1.34, 1.96, z0, z1);
  box(low, .7, 2.02, 0, .014, 2.92, 4.46, palette.rug); box(low, .76, 1.96, .012, .017, 2.98, 4.4, palette.rugAlt); box(low, .8, 1.92, .014, .019, 3.02, 4.36, palette.rug);
  cyl(low, 1.3, 3.82, .02, .34, .2, palette.wood); cyl(low, 1.3, 3.82, .34, .365, .24, palette.stone); cyl(low, 1.2, 4.22, .02, .44, .012, palette.metal); cyl(low, 1.2, 4.22, .02, .035, .11, palette.metal); cyl(low, 1.2, 4.22, .44, .46, .15, palette.wood);
  candles(1.36, .365, 3.88); bookPile(1.24, .365, 3.76, 2); model('ceramic_vase_01', 1.2, 4.22, { y: .46, scale: .6 });
  solid(1.05, 1.54, 3.58, 4.38);

  split(2.4, 2.42, 0, CEILING, 3.62, 4.58, palette.slab); slats(2.4, 3.32, 3.62, 0, CEILING);
  for (const z of [3.625, 4.57]) ledLine(2.392, 2.4, .5, CEILING, z, z + .008);
  cupboard({ x: [2.06, 2.395], y: [.18, .46], z: [3.34, 4.56], face: '-x', columns: 3, front: palette.cabinetAlt }); box(low, 2.05, 2.4, .46, .48, 3.33, 4.57, palette.wood);
  box(low, 2.08, 2.38, .168, .18, 3.38, 4.52, palette.glow).castShadow = false;
  television(2.39, -1, 3.66, 4.52, .72); box(low, 2.2, 2.28, .48, .54, 3.8, 4.38, palette.darkCloth, .02);
  for (const y of [1.3, 1.72, 2.14]) { box(up, 2.18, 2.4, y, y + .025, 3.32, 3.62, palette.wood); box(up, 2.2, 2.38, y - .008, y, 3.34, 3.6, palette.glow).castShadow = false; }
  books({ x: [2.2, 2.36], z: [3.34, 3.52], y: 1.325 }); model('brass_vase_04', 2.29, 3.46, { y: 1.745, parent: up }); books({ x: [2.2, 2.36], z: [3.4, 3.6], y: 2.165, seed: 4 }); model('horse_head', 2.24, 3.47, { y: .48, angle: -Math.PI / 2, scale: .8 });
  solid(2.03, 2.42, 3.32, 4.58);
  box(up, 0, .22, 2.4, CEILING, 2.6, 4.45, palette.ceiling); box(up, .22, .232, 2.42, 2.45, 2.6, 4.45, palette.glow).castShadow = false;
};

const dining = () => {
  box(low, 1.66, 2.4, .72, .75, 2.2, 3.22, palette.wood, .01); box(low, 1.72, 2.34, .69, .72, 2.26, 3.16, palette.black);
  for (const z of [2.42, 3]) { box(low, 1.98, 2.08, .02, .7, z - .02, z + .02, palette.metal); box(low, 1.76, 2.3, 0, .02, z - .04, z + .04, palette.metal); }
  for (const z of [2.45, 2.97]) { model('dining_chair_02', 1.76, z, { angle: Math.PI / 2, tint: 0x20242e }); placeSetting(1.84, .75, z); }
  box(low, 2.04, 2.22, .75, .754, 2.24, 3.18, palette.accentCloth); model('wooden_bowl_01', 2.13, 2.71, { y: .754 }); candles(2.12, .754, 2.4);
  solid(1.46, 2.42, 2.2, 3.24);
  box(up, 2.03, 2.07, 1.78, 1.81, 2.3, 3.12, palette.black); box(up, 2.035, 2.065, 1.774, 1.78, 2.32, 3.1, palette.glow).castShadow = false;
  for (const z of [2.45, 2.97]) cyl(up, 2.05, z, 1.81, CEILING, .003, palette.black);
  split(2.41, 2.42, 0, CEILING, 2.2, 3.3, palette.accentWall); for (const [z0, z1] of [[2.28, 2.72], [2.8, 3.24]]) painting(2.41, -1, 1.2, 1.7, z0, z1);
};

const outdoors = () => {
  model('outdoor_table_chair_set_01', .64, 5.22, { angle: Math.PI / 2, without: 'chair_02' }); model('potted_plant_04', .84, 5.22, { y: .73, scale: .7 });
  slats(.03, 4.76, 5.6, 0, 2.1, 1); ledLine(.03, .045, 2.1, 2.112, 4.78, 5.58);
  model('potted_plant_01', 2.33, 5.33, { y: .68, scale: .7 }); model('potted_plant_02', 2.33, 4.98, { y: .68, scale: .5 });
  solid(0, 1.24, 4.86, 5.6); solid(1.98, 2.55, 4.8, 5.6);
};

const hall = () => {
  box(low, 2.62, 3.9, 0, .012, 1.42, 1.88, palette.rugAlt); box(low, 2.68, 3.84, .01, .015, 1.48, 1.82, palette.rug);
  cupboard({ x: [3.3, 3.92], y: [.1, .92], z: [1.2, 1.36], face: '+z', rows: 3, front: palette.cabinetAlt }); box(low, 3.29, 3.93, .92, .945, 1.2, 1.38, palette.wood);
  candles(3.4, .945, 1.27); bookPile(3.76, .945, 1.28, 2);
  split(3.36, 3.86, 1.16, 2.1, 1.2, 1.206, palette.glow); split(3.375, 3.845, 1.175, 2.085, 1.206, 1.211, palette.mirror);
  solid(3.28, 3.94, 1.2, 1.38);
};

const suite = () => {
  split(7.185, 7.2, 0, CEILING, 1.8, 4.1, palette.accentWall); slats(7.17, 1.8, 4.1, 1.27, CEILING);
  for (let panel = 0; panel < 5; panel++) for (const y of [.3, .78]) box(low, 7.1, 7.185, y, y + .47, 1.84 + panel * .444, 2.278 + panel * .444, palette.cloth, .03);
  ledLine(7.1, 7.16, 1.255, 1.265, 1.82, 4.08);
  cupboard({ x: [5.62, 7.19], y: [0, CEILING], z: [1.22, 1.77], face: '+z', columns: 3 }); split(6.145, 6.665, .02, 2.48, 1.77, 1.774, palette.mirror); solid(5.6, 7.2, 1.2, 1.78);
  box(low, 4.98, 7.1, 0, .014, 1.92, 3.94, palette.rug); box(low, 5.04, 7.05, .012, .017, 1.98, 3.88, palette.rugAlt); box(low, 5.08, 7.02, .014, .019, 2.02, 3.84, palette.rug);
  doubleBed(palette.cabinetAlt); pillow(6.66, .73, 2.72, .34, palette.leather, 0, -.45); pillow(6.64, .71, 3.08, .3, palette.accentCloth, .1, -.45); throwBlanket(5.56, 5.98, .66, 2.14, 3.66, palette.cloth);
  for (const [start, end] of [[1.82, 2.14], [3.66, 3.98]]) {
    const middle = (start + end) / 2;
    cupboard({ x: [6.78, 7.1], y: [.2, .5], z: [start, end], face: '-x', rows: 2 }); box(low, 6.77, 7.11, .5, .52, start - .01, end + .01, palette.stone);
    cyl(up, 6.94, middle, 1.5, CEILING, .003, palette.black); cyl(up, 6.94, middle, 1.32, 1.5, .055, palette.metal, .03); cyl(up, 6.94, middle, 1.315, 1.325, .05, palette.glow).castShadow = false;
  }
  bookPile(6.92, .52, 3.84); model('ceramic_vase_02', 6.96, 1.96, { y: .52, scale: .6 });
  solid(5.2, 7.2, 1.8, 4);
  slats(4.822, 2.24, 3.7, 0, CEILING, 1); television(4.84, 1, 2.44, 3.4, 1.05); cupboard({ x: [4.84, 5.02], y: [.36, .58], z: [2.24, 3.7], face: '+x', columns: 3, front: palette.cabinetAlt }); box(low, 4.84, 5, .35, .36, 2.28, 3.66, palette.glow).castShadow = false;
  candles(4.92, .58, 2.36); bookPile(4.93, .58, 3.52, 2);
  solid(4.8, 5.02, 2.24, 3.7);
};

export const buildMidnight = () => {
  fittedKitchen({ hiddenFridge: true, upper: palette.cabinetAlt });
  laundryCupboard(palette.cabinet);
  model('potted_plant_04', .36, 1.06, { y: .9, scale: .55 });
  living(); dining(); outdoors(); hall(); suite();
  buildOffice();
};
