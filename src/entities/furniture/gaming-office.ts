import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeStatic } from '../../shared/scene/merge';
import { CEILING, add, box, cyl, foldAway, low, solid, split, up } from '../../shared/scene/primitives';
import { palette } from '../look/palette';
import { bookPile, books, hexagons } from './details';
import { cupboard, niche, slats } from './furniture';
import { screens } from './screens';

const TURN = Math.PI * 2;

const screenPlane = (parent: THREE.Object3D, material: THREE.Material, width: number, height: number, x: number, y: number, z: number, angle: number) => {
  const plane = add(parent, new THREE.PlaneGeometry(width, height), material, x, y, z);
  plane.rotation.y = angle; plane.castShadow = false;
  return plane;
};

const controller = (x: number, y: number, z: number, angle: number) => {
  const pad = new THREE.Group();
  low.add(pad); pad.position.set(x, y, z); pad.rotation.y = angle;
  box(pad, -.05, .05, .012, .04, -.03, .03, palette.black, .012);
  for (const side of [-1, 1]) {
    add(pad, new THREE.CapsuleGeometry(.018, .05, 4, 12), palette.black, side * .058, .022, .018).rotation.set(Math.PI / 2, 0, side * .3);
    cyl(pad, side * .024, .012, .04, .052, .009, palette.cabinetAlt);
  }
  box(pad, -.018, .018, .04, .0415, -.022, -.004, palette.neon);
};

const headphones = (x: number, y: number, z: number) => {
  cyl(up, x, z, y, y + .012, .05, palette.black); cyl(up, x, z, y, y + .22, .006, palette.metal);
  const band = add(up, new THREE.TorusGeometry(.075, .009, 8, 24, Math.PI), palette.black, x, y + .15, z); band.rotation.y = Math.PI / 2;
  for (const side of [-1, 1]) { const cup = cyl(up, x, z, 0, .035, .036, palette.darkCloth); cup.rotation.x = Math.PI / 2; cup.position.set(x, y + .13, z + side * .075); }
};

// Built facing +x: the back rest is on the -x side.
const gamingChair = (parent: THREE.Object3D, x: number, z: number, angle: number) => {
  const seat = new THREE.Group();
  parent.add(seat); seat.position.set(x, 0, z); seat.rotation.y = angle;
  box(seat, -.22, .24, .42, .5, -.17, .17, palette.darkCloth, .035);
  for (const side of [-1, 1]) {
    box(seat, -.2, .24, .43, .54, side * .21 - .04, side * .21 + .04, palette.accentCloth, .03);
    const wing = box(seat, -.29, -.19, .54, 1.06, side * .2 - .04, side * .2 + .04, palette.accentCloth, .03); wing.rotation.z = .1;
    box(seat, -.12, .14, .68, .71, side * .29 - .035, side * .29 + .035, palette.black, .012); box(seat, -.02, .02, .46, .68, side * .29 - .015, side * .29 + .015, palette.metal);
  }
  const back = box(seat, -.29, -.21, .5, 1.23, -.17, .17, palette.darkCloth, .035); back.rotation.z = .1;
  box(seat, -.23, -.17, .58, .74, -.13, .13, palette.leather, .03); box(seat, -.27, -.21, 1.02, 1.14, -.11, .11, palette.leather, .03);
  cyl(seat, 0, 0, .1, .42, .028, palette.metal);
  for (let spoke = 0; spoke < 5; spoke++) {
    const turn = spoke * TURN / 5, leg = box(seat, 0, .26, .07, .1, -.02, .02, palette.black);
    leg.position.set(Math.cos(turn) * .13, .085, Math.sin(turn) * .13); leg.rotation.y = -turn;
    add(seat, new THREE.SphereGeometry(.028, 12, 8), palette.black, Math.cos(turn) * .25, .03, Math.sin(turn) * .25);
  }
};

const mediaWall = () => {
  slats(2.584, 2.95, 3.92, 0, CEILING, 1);
  for (const z of [2.936, 3.924]) split(2.565, 2.585, 0, CEILING, z, z + .01, palette.neon);
  cupboard({ x: [2.6, 2.92], y: [.14, .46], z: [2.96, 3.9], face: '+x', columns: 2, front: palette.cabinetAlt }); box(low, 2.598, 2.93, .46, .48, 2.95, 3.91, palette.wood);
  box(low, 2.597, 2.6, .645, 1.225, 2.945, 3.915, palette.neon).castShadow = false;
  box(low, 2.6, 2.63, .66, 1.21, 2.96, 3.9, palette.blackGloss); screenPlane(low, screens().racing, .92, .53, 2.6315, .935, 3.43, Math.PI / 2);
  box(low, 2.66, 2.74, .48, .535, 2.99, 3.45, palette.darkCloth, .02);
  // console standing on its side, dock and two controllers
  box(low, 2.64, 2.86, .48, .492, 3.74, 3.86, palette.black); box(low, 2.65, 2.85, .492, .64, 3.765, 3.83, palette.blackGloss, .012); box(low, 2.65, 2.852, .492, .642, 3.795, 3.8, palette.neon);
  controller(2.83, .48, 3.3, 1.3); controller(2.83, .48, 3.56, 1.8);
  niche({ x: [2.6, 2.86], y: [1.5, 1.88], z: [2.96, 3.9], face: '+x', shelves: 1 }); cupboard({ x: [2.6, 2.9], y: [1.88, CEILING], z: [2.96, 3.9], face: '+x', columns: 2 });
  box(up, 2.62, 2.84, 1.492, 1.5, 2.98, 3.88, palette.glow).castShadow = false;
  books({ x: [2.64, 2.8], z: [3.42, 3.86], y: 1.52 }); headphones(2.73, 1.52, 3.12);
  // games and books behind the door
  niche({ x: [2.562, 2.8], y: [0, CEILING], z: [2.24, 2.9], face: '+x', shelves: 7 });
  for (let shelf = 0; shelf < 7; shelf++) books({ x: [2.6, 2.77], z: [2.27, shelf % 2 ? 2.86 : 2.62], y: .02 + shelf * 2.48 / 7, height: .27, seed: shelf * 3 });
  solid(2.55, 2.93, 2.2, 3.93);
};

const macbook = () => {
  const stand = new THREE.Group();
  low.add(stand); stand.position.set(3.03, 0, 4.3); stand.rotation.y = 2.75;
  box(stand, -.11, .11, .75, .757, -.1, .1, palette.metal, .003); box(stand, -.03, .03, .755, .89, -.09, -.075, palette.metal);
  const tray = box(stand, -.13, .13, .884, .892, -.11, .11, palette.metal, .003), base = box(stand, -.155, .155, .893, .908, -.11, .11, palette.metal, .006), keys = box(stand, -.135, .135, .908, .9095, -.09, .02, palette.black), track = box(stand, -.05, .05, .908, .909, .035, .1, palette.cabinet);
  for (const part of [tray, base, keys, track]) part.castShadow = true;
  const lid = new THREE.Group();
  stand.add(lid); lid.position.set(0, .908, -.11); lid.rotation.x = -.28;
  box(lid, -.155, .155, 0, .205, -.007, 0, palette.metal, .003); box(lid, -.153, .153, .002, .203, 0, .0008, palette.black);
  screenPlane(lid, screens().editor, .295, .186, 0, .105, .0016, 0);
};

const tower = () => {
  box(low, 2.6, 2.81, .765, 1.18, 4.08, 4.47, palette.blackGloss, .008);
  for (const x of [2.62, 2.77]) for (const z of [4.1, 4.42]) box(low, x, x + .02, .75, .767, z, z + .03, palette.black);
  for (let fan = 0; fan < 3; fan++) {
    const y = .84 + fan * .128;
    add(low, new THREE.TorusGeometry(.05, .006, 8, 32), palette.neon, 2.705, y, 4.078).castShadow = false; add(low, new THREE.TorusGeometry(.018, .004, 6, 20), palette.neon, 2.705, y, 4.078).castShadow = false;
    for (let blade = 0; blade < 6; blade++) { const arm = box(low, -.006, .006, .016, .046, 0, .003, palette.cloth); arm.position.set(2.705 + Math.sin(blade * TURN / 6) * .032, y + Math.cos(blade * TURN / 6) * .032, 4.0765); arm.rotation.z = -blade * TURN / 6; }
  }
  // graphics card and memory behind the side glass
  box(low, 2.811, 2.814, .79, 1.16, 4.1, 4.45, palette.screen); box(low, 2.814, 2.818, .88, .925, 4.12, 4.38, palette.metal); box(low, 2.814, 2.819, .87, .876, 4.12, 4.38, palette.neon);
  for (let stick = 0; stick < 4; stick++) box(low, 2.814, 2.818, 1, 1.1, 4.16 + stick * .022, 4.17 + stick * .022, palette.neon);
};

const desk = () => {
  box(low, 2.57, 3.83, .71, .75, 3.94, 4.585, palette.wood, .006); box(low, 2.6, 3.8, .69, .71, 4.5, 4.57, palette.metal); box(low, 2.6, 3.81, .7, .708, 3.95, 3.956, palette.neon).castShadow = false;
  cupboard({ x: [2.58, 2.9], y: [.08, .7], z: [4.02, 4.56], face: '-z', rows: 3 });
  tower(); macbook();
  // monitor on a clamp arm, light bar and glow behind it
  cyl(low, 3.52, 4.53, .75, 1.02, .016, palette.metal); box(low, 3.505, 3.535, 1, 1.03, 4.47, 4.54, palette.metal); box(low, 3.47, 3.57, .75, .758, 4.48, 4.58, palette.metal);
  box(low, 3.215, 3.825, .88, 1.225, 4.445, 4.47, palette.blackGloss, .006); screenPlane(low, screens().desktop, .59, .325, 3.52, 1.053, 4.4435, Math.PI);
  box(low, 3.3, 3.74, 1.13, 1.142, 4.47, 4.474, palette.neon).castShadow = false; box(low, 3.32, 3.72, 1.226, 1.24, 4.42, 4.46, palette.black, .006);
  // mat, keyboard, mouse and mug
  box(low, 3.2, 3.8, .75, .753, 3.98, 4.27, palette.darkCloth); box(low, 3.24, 3.58, .753, .768, 4.05, 4.18, palette.black, .005); box(low, 3.236, 3.584, .754, .757, 4.046, 4.184, palette.neon).castShadow = false;
  for (let row = 0; row < 5; row++) for (let column = 0; column < 14; column++) box(low, 3.25 + column * .0232, 3.27 + column * .0232, .768, .776, 4.058 + row * .0232, 4.077 + row * .0232, (row * 14 + column) % 13 === 5 ? palette.accentCloth : palette.cabinetAlt);
  add(low, new THREE.SphereGeometry(.03, 16, 12), palette.black, 3.67, .762, 4.12).scale.set(1, .6, 1.6);
  cyl(low, 2.93, 4.05, .75, .84, .036, palette.cabinetAlt); cyl(low, 2.93, 4.05, .838, .841, .032, palette.accentCloth);
  solid(2.55, 3.84, 3.93, 4.6);
};

const cushion = (parent: THREE.Object3D, x: number, y: number, z: number, turn: number, tilt: number, material: THREE.Material, size = .4) => {
  add(parent, new RoundedBoxGeometry(.13, size, size, 4, .06), material, x, y, z).rotation.set(0, turn, tilt);
};

const sofaBed = () => {
  const closed = new THREE.Group(), open = new THREE.Group(), start = 2.66, end = 4.56, middle = (start + end) / 2;
  box(closed, 3.9, 4.64, .06, .2, start, end, palette.cabinetAlt, .012);
  for (const [z0, z1] of [[start, middle], [middle, end]]) {
    box(closed, 3.87, 4.5, .2, .44, z0 + .003, z1 - .003, palette.sofa, .05);
    const back = box(closed, 4.42, 4.6, .4, .84, z0 + .003, z1 - .003, palette.sofa, .06); back.rotation.z = -.1;
  }
  box(closed, 3.865, 3.875, .3, .306, start + .03, end - .03, palette.accentCloth);
  cushion(closed, 4.36, .64, 2.9, .15, -.28, palette.accentCloth); cushion(closed, 4.3, .61, 3.16, -.1, -.35, palette.linen, .34); cushion(closed, 4.36, .64, 4.3, -.12, -.28, palette.leather);
  box(closed, 3.862, 4.4, .432, .458, 3.62, 3.98, palette.cloth, .012); box(closed, 3.85, 3.868, .14, .45, 3.62, 3.98, palette.cloth, .008);
  gamingChair(closed, 3.42, 3.6, -Math.PI / 2 + .25);

  box(open, 3.46, 4.64, .06, .2, start, end, palette.cabinetAlt, .012);
  for (const [x0, x1] of [[3.44, 4.04], [4.04, 4.64]]) box(open, x0, x1, .2, .42, start, end, palette.sofa, .05);
  box(open, 3.45, 4.63, .41, .455, start + .01, end - .01, palette.linen, .02); box(open, 3.425, 4.645, .43, .5, 3.16, end - .02, palette.cloth, .03); box(open, 3.42, 4.647, .45, .515, 3.12, 3.4, palette.accentCloth, .03);
  for (const x of [3.75, 4.33]) { const rest = add(open, new RoundedBoxGeometry(.5, .13, .36, 4, .06), palette.linen, x, .52, 2.87); rest.rotation.x = .16; }
  gamingChair(open, 3.12, 3.64, -Math.PI / 2 - .3);
  for (const pose of [closed, open]) { mergeStatic(pose); pose.userData.loose = true; low.add(pose); }
  open.visible = false;
  foldAway({ closed, open, footprint: [3.44, 4.65, start, end] });
  solid(3.85, 4.65, start, 4.6);
};

// Second bedroom: desk under the window, TV wall, and a sofa that unfolds for a guest.
export const buildGamingOffice = () => {
  split(2.55, 2.562, 0, CEILING, 2.2, 4.6, palette.accentWall);
  mediaWall(); desk(); sofaBed();
  box(low, 2.96, 3.84, 0, .014, 2.98, 3.9, palette.rugAlt);
  cupboard({ x: [4.33, 4.65], y: [1.95, CEILING], z: [2.66, 4.42], face: '-x', columns: 4, front: palette.cabinetAlt });
  box(up, 4.35, 4.63, 1.94, 1.95, 2.7, 4.38, palette.glow).castShadow = false;
  hexagons(4.64, 1.45, 3.62);
  for (const [z0, z1, y0, y1] of [[2.72, 3.06, 1.36, 1.8], [3.12, 3.42, 1.3, 1.66]]) { box(up, 4.63, 4.65, y0, y1, z0, z1, palette.black); box(up, 4.627, 4.63, y0 + .02, y1 - .02, z0 + .02, z1 - .02, palette.linen); box(up, 4.624, 4.627, y0 + .07, y1 - .14, z0 + .06, z1 - .06, palette.accentCloth); box(up, 4.622, 4.625, y1 - .2, y1 - .08, z0 + .1, z1 - .1, palette.cabinetAlt); }
  bookPile(2.75, 1.7, 3.12);
};
