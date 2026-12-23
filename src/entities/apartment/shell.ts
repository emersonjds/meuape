import * as THREE from 'three';
import { CEILING, CUT, add, box, createLayer, cyl, low, solid, split, up, useLayer, type Surface } from '../../shared/scene/primitives';
import { palette } from '../look/palette';
import { airConditioners, slidingDoors } from './plan';

type Opening = readonly [start: number, end: number, sill: number, head: number];

const wall = (x0: number, x1: number, z0: number, z1: number, openings: readonly Opening[] = []) => {
  const alongX = x1 - x0 > z1 - z0;
  const faces = [palette.wall, palette.wall, palette.cap, palette.wall, palette.wall, palette.wall];
  const piece = (start: number, end: number, y0: number, y1: number) => {
    if (end - start < .001 || y1 - y0 < .001) return;
    const [px0, px1, pz0, pz1] = alongX ? [start, end, z0, z1] : [x0, x1, start, end];
    split(px0, px1, y0, y1, pz0, pz1, faces);
    if (y0 < 1) solid(px0, px1, pz0, pz1);
  };
  let cursor = alongX ? x0 : z0;
  for (const [start, end, sill, head] of openings) { piece(cursor, start, 0, CEILING); piece(start, end, 0, sill); piece(start, end, head, CEILING); cursor = end; }
  piece(cursor, alongX ? x1 : z1, 0, CEILING);
};

// Walls, openings and wet rooms, measured on the floor plan.
export const buildShell = () => {
  const layer = createLayer(), roof = new THREE.Group();
  useLayer(layer);

  wall(-.14, 7.34, -.14, 0, [[.73, 1.57, 0, 2.1]]);
  wall(-.14, 0, 0, 5.64);
  wall(0, 2.42, 4.6, 4.74, [[.51, 1.99, 0, 2.15]]);
  wall(2.42, 2.55, 0, 1.2); wall(2.42, 2.55, 2.1, 4.74);
  wall(2.06, 2.42, 0, .55);
  wall(2.55, 4.65, 1.1, 1.2, [[2.63, 3.24, 0, 2.1]]); wall(4.65, 4.8, 0, 1.2); wall(4.8, 7.2, 1.1, 1.2, [[4.89, 5.51, 0, 2.1]]);
  wall(3.97, 4.65, 0, .28); wall(6.52, 7.2, 0, .28);
  wall(2.55, 4.8, 2.1, 2.2, [[3.12, 3.87, 0, 2.1]]);
  wall(4.7, 4.8, 1.2, 2.1, [[1.2, 2.1, 0, 2.1]]);
  wall(2.55, 4.65, 4.6, 4.74, [[3.17, 4.32, 1, 2.15]]);
  wall(4.65, 4.8, 2.2, 4.74);
  wall(4.8, 7.34, 4.1, 4.24, [[5.41, 6.59, 1, 2.15]]);
  wall(7.2, 7.34, 0, 4.1, [[.39, .96, 1.5, 2.1]]);
  const slab = (x0: number, x1: number, z0: number, z1: number, material: Surface, y = 0) => box(low, x0, x1, y - .02, y, z0, z1, material);
  box(low, -.14, 4.8, -.22, -.03, -.14, 4.74, palette.cap); box(low, 4.8, 7.34, -.22, -.03, -.14, 4.24, palette.cap); box(low, -.14, 2.62, -.22, -.03, 4.74, 5.72, palette.cap);
  slab(0, 2.42, 0, 4.74, palette.tile); slab(2.42, 7.2, 1.1, 2.2, palette.floorWood); slab(2.55, 4.65, 2.2, 4.6, palette.floorWood); slab(4.8, 7.2, 2.2, 4.1, palette.floorWood);
  slab(2.55, 4.65, 0, 1.1, palette.bathTile); slab(4.8, 7.2, 0, 1.1, palette.bathTile); slab(-.02, 2.62, 4.74, 5.72, palette.tile, -.01);
  slab(.73, 1.57, -.14, 0, palette.stone);
  box(roof, -.14, 4.8, CEILING, CEILING + .12, -.14, 4.74, palette.ceiling); box(roof, 4.8, 7.34, CEILING, CEILING + .12, -.14, 4.24, palette.ceiling); box(roof, -.14, 2.62, CEILING, CEILING + .12, 4.74, 5.72, palette.ceiling);

  // doors, windows, terrace guard
  split(.73, 1.57, 0, 2.1, -.1, -.05, palette.wood); box(low, 1.44, 1.47, .98, 1.12, -.05, 0, palette.metal);
  for (const { leaf: [x0, x1, z0, z1], opening } of slidingDoors) {
    split(x0, x1, .01, 2.1, z0, z1, palette.wood);
    if (x1 - x0 > z1 - z0) { box(up, opening, x1, 2.1, 2.135, z0 - .004, z1 + .004, palette.black); box(low, x0 + .03, x0 + .05, .9, 1.2, z0 - .012, z1 + .012, palette.black); }
    else { box(up, x0 - .003, x1 + .004, 2.1, 2.135, opening, z1, palette.black); box(low, x0 - .012, x1 + .012, .9, 1.2, z0 + .02, z0 + .04, palette.black); }
  }
  const windowX = (x0: number, x1: number, y0: number, y1: number, z: number) => {
    const frame = .04, mid = (x0 + x1) / 2;
    for (const [a, b, c, d] of [[x0, x1, y0, y0 + frame], [x0, x1, y1 - frame, y1], [x0, x0 + frame, y0, y1], [x1 - frame, x1, y0, y1], [mid - frame / 2, mid + frame / 2, y0, y1]]) box(up, a, b, c, d, z - .03, z + .03, palette.black);
    box(up, x0, x1, y0, y1, z - .004, z + .004, palette.glass);
  };
  windowX(.51, 1.99, 0, 2.15, 4.69); windowX(3.17, 4.32, 1, 2.15, 4.69); windowX(5.41, 6.59, 1, 2.15, 4.19);
  box(up, 7.25, 7.26, 1.5, 2.1, .39, .96, palette.glass);
  box(low, 0, 2.6, .05, 1.06, 5.64, 5.65, palette.glass); box(low, 2.59, 2.6, .05, 1.06, 4.74, 5.64, palette.glass);
  box(low, 0, 2.62, 1.06, 1.1, 5.62, 5.67, palette.metal); box(low, 2.57, 2.62, 1.06, 1.1, 4.74, 5.64, palette.metal);
  for (const x of [.02, 1.3, 2.57]) box(low, x, x + .04, 0, 1.06, 5.625, 5.665, palette.metal);
  solid(-.2, 2.7, 5.6, 5.8); solid(2.55, 2.8, 4.7, 5.8); solid(.73, 1.57, -.14, 0);
  const curtain = (x0: number, x1: number, z: number, y0 = .04) => {
    const cloth = new THREE.PlaneGeometry(x1 - x0, 2.38 - y0, 90, 1), folds = cloth.attributes.position;
    for (let i = 0; i < folds.count; i++) folds.setZ(i, Math.sin(folds.getX(i) * 62) * .028);
    cloth.computeVertexNormals(); add(up, cloth, palette.curtain, (x0 + x1) / 2, (2.38 + y0) / 2, z);
  };
  const rail = (x0: number, x1: number, z: number) => box(up, x0, x1, 2.38, 2.41, z - .015, z + .015, palette.metal);
  curtain(.08, .5, 4.53); curtain(2, 2.36, 4.53); rail(.05, 2.38, 4.53);
  curtain(4.85, 5.38, 4.03); curtain(6.62, 7.15, 4.03); rail(4.84, 7.17, 4.03);
  curtain(2.6, 3.12, 4.53, .8); curtain(4.34, 4.62, 4.53, .8); rail(2.58, 4.63, 4.53);

  // air conditioning: three indoor units, one louvred outdoor unit on the terrace
  for (const { x, wall: back } of airConditioners) {
    box(up, x - .4, x + .4, 2.18, 2.46, back - .21, back - .002, palette.white, .03);
    box(up, x - .37, x + .37, 2.176, 2.2, back - .19, back - .06, palette.black, .008); box(up, x - .36, x + .36, 2.166, 2.172, back - .2, back - .1, palette.white);
    box(up, x - .38, x + .38, 2.25, 2.253, back - .212, back - .2, palette.cloth);
  }
  box(low, 2.16, 2.54, .06, .6, 4.82, 5.56, palette.cloth, .02); box(low, 2.1, 2.56, .64, .68, 4.77, 5.61, palette.wood);
  for (let louver = 0; louver < 9; louver++) for (const x of [2.1, 2.54]) box(low, x, x + .02, .05 + louver * .066, .09 + louver * .066, 4.78, 5.6, palette.wood);
  for (const z of [4.77, 5.58]) box(low, 2.1, 2.56, 0, .64, z, z + .03, palette.wood);
  solid(2.08, 2.58, 4.74, 5.64);

  // bathrooms
  const bath = (x: number, x1: number) => {
    const glassX = x1 - .8;
    split(glassX, x1 - .001, 0, 2.3, .28, .29, palette.showerTile); split(x1 - .012, x1, 0, x1 > 7 ? 1.5 : 2.3, .29, 1.1, palette.showerTile);
    split(x + .002, glassX, 0, 1.25, .001, .012, palette.bathTile);
    box(low, x + .16, x + .68, .45, .8, .012, .4, palette.cabinet, .01); box(low, x + .14, x + .7, .8, .83, .012, .42, palette.stone); box(low, x + .16, x + .68, .62, .625, .4, .404, palette.black);
    cyl(low, x + .42, .22, .83, .92, .13, palette.white, .17); cyl(low, x + .42, .22, .905, .922, .13, palette.cloth, .15); cyl(low, x + .42, .05, .83, 1.05, .012, palette.metal); box(low, x + .41, x + .43, 1.035, 1.055, .05, .16, palette.metal);
    const mirror = cyl(up, x + .42, .02, 1.6, 1.62, .27, palette.mirror); mirror.rotation.x = Math.PI / 2; mirror.position.y = 1.62; const ring = add(up, new THREE.TorusGeometry(.275, .012, 10, 60), palette.black, x + .42, 1.62, .03); ring.castShadow = false;
    box(low, x + .86, x + 1.22, .38, .8, .012, .19, palette.white, .03); box(low, x + .87, x + 1.21, 0, .4, .16, .6, palette.white, .1); box(low, x + .865, x + 1.215, .39, .43, .17, .63, palette.white, .018); box(low, x + 1.02, x + 1.06, .8, .806, .08, .12, palette.metal);
    box(low, glassX, glassX + .008, .02, CUT, .3, .72, palette.glass); box(up, glassX, glassX + .008, CUT, 2.0, .3, .72, palette.glass); box(low, glassX - .01, glassX + .02, 0, .03, .29, 1.1, palette.metal); split(glassX - .005, glassX + .013, 0, 2.0, .72, .735, palette.metal);
    const cx = (glassX + x1) / 2; cyl(up, cx, .5, 2.08, 2.1, .11, palette.metal); box(up, cx - .01, cx + .01, 2.1, 2.12, .29, .5, palette.metal); box(low, cx - .06, cx + .06, 1.02, 1.08, .29, .33, palette.metal);
    solid(x, x + 1.25, 0, .5);
  };
  bath(2.55, 4.65); bath(4.8, 7.2);

  // ceiling spots
  const spots = [[.95, .7], [.95, 1.7], [.75, 2.9], [1.5, 2.9], [.75, 4], [1.5, 4], [2.9, 1.65], [3.6, 1.65], [3.3, .6], [5.6, .6], [3.6, 2.9], [3.6, 3.9], [5.2, 2.3], [5.2, 3.6], [6.2, 2.3], [6.2, 3.6]];
  for (const [x, z] of spots) { const spot = cyl(roof, x, z, CEILING - .008, CEILING + .001, .045, palette.glow); spot.castShadow = false; }

  return { layer, roof };
};
