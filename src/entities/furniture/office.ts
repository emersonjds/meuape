import * as THREE from 'three';
import { CEILING, add, box, cyl, low, solid, split, up } from '../../shared/scene/primitives';
import { palette } from '../look/palette';
import { bookPile, books } from './details';
import { cupboard, niche, slats } from './furniture';
import { screens } from './screens';

const TURN = Math.PI * 2;
type Point3 = readonly [x: number, y: number, z: number];

const holder = (parent: THREE.Object3D, x: number, y: number, z: number, angle = 0) => {
  const group = new THREE.Group();
  parent.add(group); group.position.set(x, y, z); group.rotation.y = angle;
  return group;
};

const rod = (parent: THREE.Object3D, from: Point3, to: Point3, radius: number, material: THREE.Material) => {
  const start = new THREE.Vector3(...from), span = new THREE.Vector3(...to).sub(start), middle = start.clone().addScaledVector(span, .5);
  add(parent, new THREE.CylinderGeometry(radius, radius, span.length(), 16), material, middle.x, middle.y, middle.z).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), span.normalize());
};

const screenPlane = (parent: THREE.Object3D, material: THREE.Material, width: number, height: number, x: number, y: number, z: number, angle: number) => {
  const plane = add(parent, new THREE.PlaneGeometry(width, height), material, x, y, z);
  plane.rotation.y = angle; plane.castShadow = false;
};

const controller = (x: number, y: number, z: number, angle: number) => {
  const pad = holder(low, x, y, z, angle);
  box(pad, -.05, .05, .012, .04, -.03, .03, palette.black, .012);
  for (const side of [-1, 1]) {
    add(pad, new THREE.CapsuleGeometry(.018, .05, 4, 12), palette.black, side * .058, .022, .018).rotation.set(Math.PI / 2, 0, side * .3);
    cyl(pad, side * .024, .012, .04, .052, .009, palette.cloth);
  }
};

const headphones = (x: number, y: number, z: number) => {
  cyl(up, x, z, y, y + .012, .05, palette.black); cyl(up, x, z, y, y + .22, .006, palette.metal);
  add(up, new THREE.TorusGeometry(.075, .009, 8, 24, Math.PI), palette.black, x, y + .15, z).rotation.y = Math.PI / 2;
  for (const side of [-1, 1]) { const cup = cyl(up, x, z, 0, .035, .036, palette.darkCloth); cup.rotation.x = Math.PI / 2; cup.position.set(x, y + .13, z + side * .075); }
};

const swivelBase = (seat: THREE.Object3D) => {
  cyl(seat, 0, 0, .1, .42, .028, palette.metal);
  for (let spoke = 0; spoke < 5; spoke++) {
    const turn = spoke * TURN / 5, leg = box(seat, 0, .26, .07, .1, -.02, .02, palette.black);
    leg.position.set(Math.cos(turn) * .13, .085, Math.sin(turn) * .13); leg.rotation.y = -turn;
    add(seat, new THREE.SphereGeometry(.028, 12, 8), palette.black, Math.cos(turn) * .25, .03, Math.sin(turn) * .25);
  }
};

// Both chairs are built facing +x.
const reclinerChair = (x: number, z: number, angle: number, recline: number) => {
  const seat = holder(low, x, 0, z, angle), rest = holder(seat, -.22, .48, 0);
  rest.rotation.z = recline;
  box(seat, -.22, .26, .4, .5, -.18, .18, palette.darkCloth, .04);
  for (const side of [-1, 1]) {
    box(seat, -.2, .26, .42, .55, side * .22 - .04, side * .22 + .04, palette.accentCloth, .035);
    box(rest, -.05, .06, .04, .6, side * .21 - .04, side * .21 + .04, palette.accentCloth, .035);
    box(seat, -.14, .14, .66, .69, side * .3 - .04, side * .3 + .04, palette.black, .012); box(seat, -.02, .02, .44, .66, side * .3 - .015, side * .3 + .015, palette.metal);
    rod(seat, [.2, .42, side * .1], [.42, .39, side * .1], .009, palette.metal);
  }
  box(rest, -.05, .04, 0, .78, -.18, .18, palette.darkCloth, .04);
  box(rest, .03, .09, .08, .26, -.14, .14, palette.leather, .03); box(rest, .03, .09, .56, .7, -.12, .12, palette.leather, .03);
  box(seat, .38, .66, .37, .43, -.17, .17, palette.darkCloth, .03);
  swivelBase(seat);
};

const taskChair = (x: number, z: number, angle: number) => {
  const seat = holder(low, x, 0, z, angle), rest = holder(seat, -.22, .5, 0);
  rest.rotation.z = .12;
  box(seat, -.22, .24, .43, .5, -.24, .24, palette.cloth, .035);
  box(rest, -.02, .015, .1, .56, -.21, .21, palette.cloth, .018); box(rest, .012, .04, .14, .24, -.17, .17, palette.darkCloth, .013);
  rod(seat, [-.05, .42, 0], [-.27, .46, 0], .02, palette.metal); rod(rest, [-.045, -.04, 0], [-.045, .42, 0], .016, palette.metal);
  for (const side of [-1, 1]) { box(seat, -.12, .1, .66, .685, side * .27 - .03, side * .27 + .03, palette.black, .012); box(seat, -.03, .01, .45, .66, side * .27 - .012, side * .27 + .012, palette.metal); }
  swivelBase(seat);
};

const mediaWall = () => {
  slats(2.584, 2.95, 3.92, 0, CEILING, 1);
  cupboard({ x: [2.6, 2.92], y: [.14, .46], z: [2.96, 3.9], face: '+x', columns: 2, front: palette.cabinetAlt }); box(low, 2.598, 2.93, .46, .48, 2.95, 3.91, palette.wood);
  box(low, 2.6, 2.63, .66, 1.21, 2.955, 3.905, palette.blackGloss); screenPlane(low, screens().racing, .93, .53, 2.6315, .935, 3.43, Math.PI / 2);
  box(low, 2.66, 2.74, .48, .54, 3.08, 3.78, palette.darkCloth, .02);
  controller(2.84, .48, 3.2, 1.3); controller(2.84, .48, 3.44, 1.8);
  niche({ x: [2.6, 2.86], y: [1.5, 1.88], z: [2.96, 3.9], face: '+x', shelves: 1 }); cupboard({ x: [2.6, 2.9], y: [1.88, CEILING], z: [2.96, 3.9], face: '+x', columns: 2 });
  books({ x: [2.64, 2.8], z: [3.32, 3.86], y: 1.52 }); headphones(2.73, 1.52, 3.12);
  // full-height bookcase beside the opening
  niche({ x: [2.562, 2.8], y: [0, CEILING], z: [2.24, 2.9], face: '+x', shelves: 7 });
  for (let shelf = 0; shelf < 7; shelf++) books({ x: [2.6, 2.77], z: [2.27, shelf % 2 ? 2.86 : 2.62], y: .02 + shelf * 2.48 / 7, height: .27, seed: shelf * 3 });
  solid(2.55, 2.93, 2.2, 3.93);
};

const tower = () => {
  const [x0, x1, z0, z1] = [2.6, 2.86, 3.98, 4.49];
  box(low, x0, x1, .775, 1.235, z0, z1, palette.black, .01);
  for (const x of [x0 + .02, x1 - .05]) for (const z of [z0 + .03, z1 - .07]) box(low, x, x + .03, .75, .777, z, z + .04, palette.metal);
  // mesh front with three intake fans
  box(low, x0 + .02, x1 - .02, .795, 1.215, z0 - .006, z0, palette.darkCloth);
  for (let fan = 0; fan < 3; fan++) {
    const y = .867 + fan * .138, x = (x0 + x1) / 2;
    add(low, new THREE.TorusGeometry(.06, .005, 8, 32), palette.metal, x, y, z0 - .008); add(low, new THREE.CylinderGeometry(.018, .018, .008, 20), palette.metal, x, y, z0 - .009).rotation.x = Math.PI / 2;
    for (let blade = 0; blade < 7; blade++) { const turn = blade * TURN / 7, arm = box(low, -.011, .011, -.02, .02, 0, .003, palette.cloth); arm.position.set(x + Math.sin(turn) * .037, y + Math.cos(turn) * .037, z0 - .008); arm.rotation.z = -turn + .4; }
  }
  // glass side: board, tower cooler, memory and a three-fan graphics card
  box(low, x1, x1 + .002, .8, 1.21, z0 + .03, z1 - .03, palette.blackGloss); box(low, x1 + .002, x1 + .004, .98, 1.19, z0 + .15, z1 - .05, palette.cabinetAlt);
  for (let fin = 0; fin < 9; fin++) box(low, x1 + .004, x1 + .012, 1.05 + fin * .013, 1.058 + fin * .013, z0 + .24, z0 + .35, palette.metal);
  for (let stick = 0; stick < 4; stick++) box(low, x1 + .004, x1 + .01, 1.05, 1.17, z0 + .175 + stick * .014, z0 + .184 + stick * .014, palette.cloth);
  box(low, x1 + .002, x1 + .012, .87, .965, z0 + .09, z1 - .05, palette.metal, .004);
  for (let fan = 0; fan < 3; fan++) { const ring = cyl(low, 0, 0, 0, .004, .04, palette.black), hub = cyl(low, 0, 0, 0, .006, .012, palette.metal); for (const disc of [ring, hub]) { disc.rotation.z = Math.PI / 2; disc.position.set(x1 + .014, .9175, z0 + .15 + fan * .115); } }
};

const monitor = (x: number, z: number, angle: number, material: THREE.Material) => {
  const panel = holder(low, x, 1.045, z, angle);
  box(panel, -.306, .306, -.175, .175, 0, .022, palette.blackGloss, .006); screenPlane(panel, material, .596, .335, 0, 0, -.0015, Math.PI);
  box(panel, -.05, .05, -.05, .05, .022, .045, palette.metal);
};

// Two closed laptops upright in one stand, cabled to the hub beside it.
const laptopDock = (x: number, z: number) => {
  const dock = holder(low, x, .75, z, .35);
  box(dock, -.065, .065, 0, .03, -.09, .09, palette.black, .008);
  for (const side of [-1, 1]) { box(dock, side * .024 - .007, side * .024 + .007, .022, .245, -.155, .155, palette.metal, .006); for (const edge of [.012, .036]) box(dock, side * edge - .002, side * edge + .002, .03, .075, -.08, .08, palette.black); }
  box(low, x + .1, x + .17, .75, .778, z - .02, z + .14, palette.metal, .006);
  for (const reach of [0, .03]) rod(low, [x + .03 - reach, .8, z + .15], [x + .13, .765, z + .13], .003, palette.black);
};

const deskLamp = (x: number, z: number) => {
  cyl(low, x, z, .75, .765, .055, palette.black);
  rod(low, [x, .765, z], [x - .04, 1.12, z + .03], .007, palette.black); rod(low, [x - .04, 1.12, z + .03], [x + .1, 1.31, z - .16], .007, palette.black);
  const shade = cyl(low, x + .11, z - .18, 1.25, 1.32, .055, palette.black, .025); shade.rotation.x = .2;
  cyl(low, x + .11, z - .18, 1.246, 1.25, .04, palette.glow).castShadow = false;
};

const desk = () => {
  box(low, 2.57, 4.638, .71, .75, 3.94, 4.585, palette.wood, .006); box(low, 2.6, 4.6, .67, .71, 4.52, 4.57, palette.metal); box(low, 4.6, 4.636, 0, .71, 3.98, 4.56, palette.wood);
  cupboard({ x: [2.58, 2.92], y: [.08, .7], z: [4.02, 4.56], face: '-z', rows: 3 });
  tower(); laptopDock(3.06, 4.32); deskLamp(3.28, 4.48);
  cyl(low, 3.86, 4.55, .75, 1.045, .018, palette.metal); box(low, 3.81, 3.91, .75, .758, 4.5, 4.58, palette.metal);
  for (const [side, material] of [[-1, screens().editor], [1, screens().desktop]] as const) { monitor(3.86 + side * .312, 4.42, side * .13, material); rod(low, [3.86, 1.045, 4.55], [3.86 + side * .31, 1.045, 4.465], .013, palette.metal); }
  box(low, 3.46, 4.26, .75, .753, 3.97, 4.27, palette.darkCloth); box(low, 3.64, 3.98, .753, .768, 4.04, 4.17, palette.black, .005);
  for (let row = 0; row < 5; row++) for (let column = 0; column < 14; column++) box(low, 3.65 + column * .0232, 3.67 + column * .0232, .768, .776, 4.048 + row * .0232, 4.067 + row * .0232, (row * 14 + column) % 13 === 5 ? palette.accentCloth : palette.cloth);
  add(low, new THREE.SphereGeometry(.03, 16, 12), palette.black, 4.1, .762, 4.11).scale.set(1, .6, 1.6);
  cyl(low, 4.47, 4.1, .75, .84, .036, palette.linen); cyl(low, 4.47, 4.1, .838, .841, .032, palette.accentCloth);
  solid(2.55, 4.65, 3.93, 4.6);
};

const restCorner = () => {
  reclinerChair(3.99, 2.95, Math.PI + .3, .42);
  solid(3.78, 4.62, 2.62, 3.28);
  cyl(low, 4.47, 3.52, .02, .5, .012, palette.metal); cyl(low, 4.47, 3.52, 0, .02, .11, palette.metal); cyl(low, 4.47, 3.52, .5, .52, .15, palette.wood);
  bookPile(4.46, .52, 3.52, 2);
  // reading lamp that reaches over the recliner
  cyl(low, 4.52, 2.42, 0, .02, .11, palette.black); rod(low, [4.52, .02, 2.42], [4.52, 1.25, 2.42], .009, palette.black); rod(up, [4.52, 1.25, 2.42], [4.52, 1.62, 2.42], .009, palette.black); rod(up, [4.52, 1.62, 2.42], [4.38, 1.72, 2.6], .008, palette.black);
  cyl(up, 4.37, 2.62, 1.6, 1.72, .085, palette.black, .035); cyl(up, 4.37, 2.62, 1.596, 1.601, .07, palette.glow).castShadow = false;
};

const eastWall = () => {
  cupboard({ x: [4.33, 4.65], y: [1.95, CEILING], z: [2.66, 4.42], face: '-x', columns: 4, front: palette.cabinetAlt });
  for (const [y, end] of [[1.32, 4.36], [1.63, 4.36]]) { box(up, 4.43, 4.65, y, y + .025, 3.44, end, palette.wood); books({ x: [4.46, 4.62], z: [3.47, y > 1.5 ? 4.3 : 4.02], y: y + .025, height: .25, seed: Math.round(y * 10) }); }
  for (const [z0, z1, y0, y1] of [[2.72, 3.02, 1.36, 1.8], [3.08, 3.36, 1.36, 1.8]]) { box(up, 4.63, 4.65, y0, y1, z0, z1, palette.black); box(up, 4.627, 4.63, y0 + .02, y1 - .02, z0 + .02, z1 - .02, palette.linen); box(up, 4.624, 4.627, y0 + .07, y1 - .14, z0 + .06, z1 - .06, palette.accentCloth); box(up, 4.622, 4.625, y1 - .2, y1 - .08, z0 + .1, z1 - .1, palette.cabinetAlt); }
};

const trackLight = () => {
  box(up, 3.58, 3.62, CEILING - .03, CEILING, 2.6, 4.2, palette.black);
  for (const [z, lean] of [[2.8, -.5], [3.4, .5], [4, 0]]) {
    const head = holder(up, 3.6, CEILING - .1, z); head.rotation.z = lean;
    cyl(head, 0, 0, -.06, .05, .032, palette.black); cyl(head, 0, 0, -.063, -.06, .026, palette.glow).castShadow = false; rod(up, [3.6, CEILING - .1, z], [3.6, CEILING - .02, z], .008, palette.black);
  }
};

// Second bedroom: work and play share one bench and one PC; the recliner faces the TV.
export const buildOffice = () => {
  split(2.55, 2.562, 0, CEILING, 2.2, 4.6, palette.accentWall);
  box(low, 2.96, 4.5, 0, .014, 2.72, 3.88, palette.rugAlt);
  mediaWall(); desk(); restCorner(); eastWall(); trackLight();
  taskChair(3.84, 3.76, -Math.PI / 2 + .3);
};
