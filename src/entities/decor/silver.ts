import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { model } from '../../shared/scene/assets';
import { CEILING, add, box, cyl, low, solid, split, up } from '../../shared/scene/primitives';
import { chair, doubleBed, kitchenFixtures, legs, officeChair, pendant, pillow, slats, sofa, television } from '../furniture/furniture';
import { palette } from '../look/palette';

export const buildSilver = () => {
  // kitchen
  box(low, .04, .55, 0, .1, .06, 1.86, palette.black);
  box(low, 0, .58, .1, .86, .06, 1.86, palette.cabinet);
  box(low, 0, .62, .86, .9, .04, 1.88, palette.stone);
  for (const z of [.68, 1.27]) box(low, .58, .584, .1, .86, z - .003, z + .003, palette.black);
  for (const [a, b] of [[.72, 1.23], [1.31, 1.82]]) box(low, .59, .605, .78, .795, a, b, palette.metal);
  kitchenFixtures();
  split(0, .012, .9, 1.52, .04, 1.88, palette.showerTile);
  box(up, 0, .34, 1.52, 2.25, .7, 1.86, palette.cabinet); box(up, .34, .344, 1.52, 2.25, 1.277, 1.283, palette.black);
  box(up, 0, .38, 1.6, 1.68, .1, .66, palette.metal); box(up, 0, .24, 1.68, CEILING, .26, .5, palette.metal);
  box(up, .02, .32, 1.512, 1.52, .72, 1.84, palette.glow);
  box(low, 0, .66, .02, 1.82, 1.92, 2.56, palette.metal, .02); box(low, .66, .664, .02, 1.82, 1.92, 2.56, palette.cabinet); box(low, .661, .667, .66, .67, 1.92, 2.56, palette.black);
  box(low, .67, .69, .75, 1.35, 1.98, 2.0, palette.black); box(low, .67, .69, .3, .6, 1.98, 2.0, palette.black);
  solid(0, .66, 0, 2.58);
  box(low, 1.68, 2.05, .5, .88, .02, .48, palette.white, .03); box(low, 1.73, 2.0, .872, .884, .08, .42, palette.cloth); box(low, 1.72, 2.02, 0, .5, .06, .42, palette.cabinet);
  box(low, 1.82, 2.41, 0, .85, .58, 1.18, palette.cabinet, .02);
  { const door = add(low, new THREE.TorusGeometry(.19, .025, 14, 48), palette.metal, 1.815, .42, .88); door.rotation.y = Math.PI / 2; const pane = cyl(low, 1.815, .88, .41, .43, .175, palette.blackGloss); pane.rotation.z = Math.PI / 2; box(low, 1.812, 1.822, .72, .81, .64, 1.12, palette.black); }
  solid(1.66, 2.42, 0, 1.18);

  // living and dining
  split(0, .008, 0, CEILING, 2.6, 4.6, palette.accentWall);
  sofa(palette.sofa, palette.metal);
  pillow(.46, .7, 2.98, .4, palette.leather, .25, .3); pillow(.5, .67, 3.28, .34, palette.darkCloth, -.15, .35); pillow(.46, .7, 4.14, .4, palette.darkCloth, -.25, .3); pillow(.52, .67, 3.87, .32, palette.leather, .1, .35);
  solid(0, .86, 2.64, 4.55);
  box(low, .7, 2.02, 0, .014, 3.0, 4.42, palette.rug);
  cyl(low, 1.32, 3.86, .36, .385, .27, palette.metal); cyl(low, 1.32, 3.86, .012, .03, .19, palette.metal); cyl(low, 1.32, 3.86, .03, .36, .022, palette.metal);
  box(low, 1.22, 1.42, .385, .41, 3.76, 3.92, palette.leather); cyl(low, 1.4, 3.98, .385, .46, .035, palette.black);
  solid(1.1, 1.54, 3.64, 4.08);
  slats(2.4, 3.32, 4.58, 0, CEILING);
  box(low, 2.06, 2.385, .2, .5, 3.36, 4.52, palette.cabinet, .01); box(low, 2.055, 2.06, .345, .352, 3.38, 4.5, palette.black); box(low, 2.1, 2.385, .19, .2, 3.4, 4.48, palette.glow);
  television(2.36, -1, 3.4, 4.5, .84);
  box(low, 2.16, 2.28, .5, .56, 3.74, 4.2, palette.black, .02); model('potted_plant_04', 2.22, 3.5, { y: .5 });
  solid(2.05, 2.42, 3.34, 4.55);
  box(low, 1.7, 2.41, .72, .75, 2.2, 3.22, palette.wood); legs(1.74, 2.38, .72, 2.24, 3.18, palette.metal, .035);
  box(low, 1.74, 2.38, .69, .72, 2.24, 3.18, palette.metal);
  chair(1.7, 2.46, 0); chair(1.7, 2.97, 0); chair(2.06, 3.17, Math.PI / 2);
  model('wooden_bowl_01', 2.06, 2.7, { y: .75 });
  solid(1.48, 2.42, 2.2, 3.3);
  pendant(2.06, 2.45); pendant(2.06, 2.97);
  box(up, 2.4, 2.42, 1.4, 2.0, 2.36, 3.06, palette.black); box(up, 2.396, 2.4, 1.43, 1.97, 2.39, 3.03, palette.cloth); box(up, 2.392, 2.396, 1.5, 1.76, 2.5, 2.8, palette.leather); box(up, 2.388, 2.392, 1.66, 1.9, 2.68, 2.93, palette.metal);

  // terrace
  cyl(low, .82, 5.25, .7, .72, .27, palette.metal); cyl(low, .82, 5.25, .02, .7, .02, palette.metal); cyl(low, .82, 5.25, -.01, .02, .18, palette.metal);
  chair(.32, 5.25, 0); model('potted_plant_01', 2.22, 5.28, { scale: .9 }); cyl(low, .82, 5.25, .72, .8, .04, palette.leather);
  solid(.1, 1.09, 4.95, 5.6); solid(2.1, 2.5, 5.1, 5.6);

  // hall
  box(low, 2.62, 3.9, 0, .012, 1.42, 1.88, palette.rugAlt);

  // suite
  split(7.188, 7.2, 0, CEILING, 1.8, 4.1, palette.accentWall);
  box(low, 5.62, 7.19, 0, 2.3, 1.22, 1.74, palette.cabinet); box(low, 5.64, 6.4, .04, 2.26, 1.74, 1.755, palette.mirror); box(low, 6.41, 7.17, .04, 2.26, 1.755, 1.77, palette.cabinet);
  for (const x of [5.63, 6.4, 7.17]) box(low, x - .01, x + .01, .02, 2.28, 1.74, 1.78, palette.black);
  solid(5.6, 7.2, 1.2, 1.78);
  box(low, 5.0, 7.1, 0, .016, 1.98, 3.86, palette.rug);
  doubleBed(palette.cabinet);
  pillow(6.7, .73, 2.9, .3, palette.leather, 0, -.45);
  for (let i = 0; i < 6; i++) split(7.12, 7.188, .3, 1.24, 1.98 + i * .315, 2.285 + i * .315, palette.leather);
  for (const [a, b] of [[1.82, 2.14], [3.66, 3.98]]) { box(low, 6.82, 7.18, .22, .5, a, b, palette.metal, .012); box(low, 6.814, 6.82, .355, .362, a + .01, b - .01, palette.black); legs(6.84, 7.16, .22, a + .02, b - .02, palette.metal, .02); const z = (a + b) / 2; cyl(low, 7.02, z, .5, .52, .055, palette.black); cyl(low, 7.02, z, .52, .68, .01, palette.metal); cyl(low, 7.02, z, .66, .84, .1, palette.glow, .07); }
  solid(5.2, 7.2, 1.8, 4.0);
  slats(4.822, 2.4, 3.45, .3, 1.9, 1); box(up, 4.84, 4.87, 1.25, 1.62, 2.44, 3.4, palette.blackGloss); box(low, 4.84, 4.87, 1.07, 1.25, 2.44, 3.4, palette.blackGloss);
  solid(4.8, 4.87, 2.4, 3.45);

  // second bedroom: office plus single bed
  split(2.55, 2.562, 0, CEILING, 2.2, 4.6, palette.accentWall);
  box(low, 2.57, 3.14, .72, .75, 3.0, 4.42, palette.wood); box(low, 2.6, 3.1, 0, .72, 3.02, 3.05, palette.metal); box(low, 2.6, 3.1, .08, .72, 4.0, 4.4, palette.cabinet); for (const y of [.3, .51]) box(low, 3.1, 3.104, y, y + .006, 4.0, 4.4, palette.black);
  model('book_encyclopedia_set_01', 2.67, 3.4, { y: 1.65, angle: Math.PI / 2, scale: .9, parent: up }); model('ceramic_vase_03', 2.68, 4.1, { y: 1.65, scale: .7, parent: up });
  box(low, 2.68, 2.71, .92, 1.27, 3.2, 4.0, palette.blackGloss, .008); box(low, 2.71, 2.713, .935, 1.255, 3.215, 3.985, palette.screen); box(low, 2.63, 2.69, .75, 1.05, 3.57, 3.63, palette.metal); box(low, 2.6, 2.8, .75, .762, 3.45, 3.75, palette.metal);
  box(low, 2.88, 3.01, .75, .768, 3.38, 3.8, palette.metal, .006); box(low, 2.9, 2.99, .75, .775, 3.88, 3.94, palette.black, .012); cyl(low, 2.72, 4.26, .75, .77, .06, palette.black); cyl(low, 2.72, 4.26, .77, 1.08, .008, palette.metal); cyl(low, 2.72, 4.26, 1.04, 1.16, .07, palette.glow, .04);
  for (const y of [1.62, 1.98]) box(up, 2.562, 2.78, y, y + .03, 3.05, 4.4, palette.wood);
  officeChair(3.32, 3.58);
  solid(2.55, 3.14, 3.0, 4.6);
  box(low, 3.78, 4.64, .1, .32, 2.68, 4.56, palette.cabinet, .02); box(low, 3.8, 4.62, .31, .5, 2.7, 4.54, palette.linen, .06); box(low, 3.77, 4.64, .36, .56, 2.67, 3.95, palette.cloth, .06); box(low, 3.765, 4.64, .4, .575, 2.75, 3.15, palette.leather, .05);
  { const p = add(low, new RoundedBoxGeometry(.6, .14, .38, 5, .065), palette.linen, 4.2, .58, 4.3); p.rotation.x = .3; const q = add(low, new RoundedBoxGeometry(.42, .13, .3, 5, .06), palette.darkCloth, 4.2, .66, 4.17); q.rotation.x = .8; }
  solid(3.76, 4.65, 2.66, 4.6);
  { const rug = cyl(low, 3.5, 3.5, 0, .012, .5, palette.rugAlt); rug.scale.set(.75, 1, 1.4); }
  box(up, 4.63, 4.65, 1.4, 1.95, 3.2, 3.95, palette.black); box(up, 4.626, 4.63, 1.43, 1.92, 3.23, 3.92, palette.leather); box(up, 4.622, 4.626, 1.5, 1.72, 3.35, 3.8, palette.metal);
};
