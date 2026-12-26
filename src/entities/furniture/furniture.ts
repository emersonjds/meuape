import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  add,
  box,
  CEILING,
  cyl,
  low,
  type Range,
  type Surface,
  solid,
  split,
  store,
  up,
} from '../../shared/scene/primitives';
import { palette } from '../look/palette';

export const legs = (
  x0: number,
  x1: number,
  height: number,
  z0: number,
  z1: number,
  material: Surface,
  thickness = 0.025,
) => {
  for (const x of [x0, x1 - thickness])
    for (const z of [z0, z1 - thickness])
      box(low, x, x + thickness, 0, height, z, z + thickness, material);
};

export const pillow = (
  x: number,
  y: number,
  z: number,
  size: number,
  material: Surface,
  turn: number,
  tilt: number,
) => {
  add(low, new RoundedBoxGeometry(0.13, size, size, 5, 0.06), material, x, y, z).rotation.set(
    0,
    turn,
    tilt,
  );
};

// `facing` is the side the slats are seen from.
export const slats = (
  x: number,
  z0: number,
  z1: number,
  y0: number,
  y1: number,
  facing: 1 | -1 = -1,
) => {
  const [near, far] = facing < 0 ? [0.012, 0.02] : [-0.02, -0.012];
  split(x + near, x + far, y0, y1, z0, z1, palette.black);
  for (let z = z0; z < z1 - 0.02; z += 0.045)
    split(x - 0.012, x + 0.012, y0, y1, z, z + 0.028, palette.wood);
};

export const chair = (x: number, z: number, angle: number) => {
  const seat = new THREE.Group();
  low.add(seat);
  seat.position.set(x, 0, z);
  seat.rotation.y = angle;
  box(seat, -0.2, 0.2, 0.43, 0.49, -0.2, 0.2, palette.darkCloth, 0.025);
  box(seat, -0.22, -0.18, 0.5, 0.84, -0.2, 0.2, palette.darkCloth, 0.02);
  for (const legX of [-0.19, 0.17])
    for (const legZ of [-0.19, 0.17])
      box(seat, legX, legX + 0.02, 0, 0.43, legZ, legZ + 0.02, palette.metal);
};

export const sofa = (cloth: Surface, feet: Surface) => {
  box(low, 0.02, 0.84, 0.1, 0.4, 2.68, 4.5, cloth, 0.05);
  box(low, 0.02, 0.24, 0.3, 0.84, 2.68, 4.5, cloth, 0.08);
  for (const z of [2.66, 4.34]) box(low, 0.02, 0.86, 0.1, 0.6, z, z + 0.18, cloth, 0.06);
  for (const z of [2.85, 3.6]) {
    box(low, 0.2, 0.87, 0.38, 0.52, z, z + 0.735, cloth, 0.05);
    box(low, 0.2, 0.38, 0.5, 0.86, z + 0.01, z + 0.725, cloth, 0.07);
  }
  legs(0.06, 0.82, 0.1, 2.72, 4.46, feet, 0.03);
};

export const doubleBed = (base: Surface) => {
  box(low, 5.24, 7.12, 0.1, 0.34, 2.2, 3.6, base, 0.02);
  box(low, 5.26, 7.1, 0.33, 0.55, 2.22, 3.58, palette.linen, 0.06);
  box(low, 5.22, 6.52, 0.38, 0.62, 2.17, 3.63, palette.cloth, 0.07);
  box(low, 5.3, 5.78, 0.42, 0.645, 2.155, 3.645, palette.accentCloth, 0.06);
  box(low, 6.4, 6.66, 0.5, 0.65, 2.18, 3.62, palette.linen, 0.06);
  for (const z of [2.56, 3.24]) {
    add(
      low,
      new RoundedBoxGeometry(0.14, 0.4, 0.58, 5, 0.065),
      palette.linen,
      6.98,
      0.74,
      z,
    ).rotation.z = -0.32;
    add(
      low,
      new RoundedBoxGeometry(0.13, 0.33, 0.48, 5, 0.06),
      palette.darkCloth,
      6.83,
      0.72,
      z,
    ).rotation.z = -0.42;
  }
};

export const pendant = (x: number, z: number) => {
  cyl(up, x, z, 1.85, CEILING, 0.004, palette.black);
  cyl(up, x, z, 1.72, 1.86, 0.085, palette.metal, 0.022);
  add(up, new THREE.SphereGeometry(0.026, 16, 12), palette.glow, x, 1.725, z).castShadow = false;
};

// `back` is the wall side; `facing` is +1 or -1 along x.
export const television = (back: number, facing: 1 | -1, z0: number, z1: number, y0: number) => {
  const height = (z1 - z0) * 0.57,
    front = back + facing * 0.03,
    [x0, x1] = back < front ? [back, front] : [front, back];
  split(x0, x1, y0, y0 + height, z0, z1, palette.blackGloss);
  const [s0, s1] = facing > 0 ? [front, front + 0.003] : [front - 0.003, front];
  split(s0, s1, y0 + 0.015, y0 + height - 0.015, z0 + 0.015, z1 - 0.015, palette.screen);
};

export const painting = (
  wall: number,
  facing: 1 | -1,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
) => {
  const height = y1 - y0,
    width = z1 - z0;
  const sheet = (depth: number, a: number, b: number, c: number, d: number, material: Surface) => {
    const near = wall + facing * (depth - 1) * 0.005,
      far = wall + facing * depth * 0.005;
    box(
      up,
      Math.min(near, far),
      Math.max(near, far),
      y0 + height * a,
      y0 + height * b,
      z0 + width * c,
      z0 + width * d,
      material,
    );
  };
  sheet(3, 0, 1, 0, 1, palette.metal);
  sheet(4, 0.03, 0.97, 0.03, 0.97, palette.linen);
  sheet(5, 0.12, 0.56, 0.1, 0.62, palette.accentCloth);
  sheet(6, 0.4, 0.86, 0.46, 0.88, palette.cloth);
  sheet(7, 0.3, 0.5, 0.3, 0.74, palette.darkCloth);
};

type Face = '+x' | '-x' | '+z' | '-z';
type Volume = { x: Range; y: Range; z: Range; face: Face };
const FRONT = 0.02;
const GAP = 0.004;

const divide = ([start, end]: Range, parts: number) =>
  Array.from(
    { length: parts },
    (_, index): Range => [
      start + ((end - start) * index) / parts,
      start + ((end - start) * (index + 1)) / parts,
    ],
  );

// Fitted cupboard: flat fronts over a dark reveal. Side by side leaves slide on two tracks; a single column holds drawers.
export const cupboard = ({
  x,
  y,
  z,
  face,
  columns = 1,
  rows = 1,
  front = palette.cabinet,
}: Volume & { columns?: number; rows?: number; front?: Surface }) => {
  const [x0, x1] = x,
    [z0, z1] = z;
  const alongZ = face.endsWith('x');
  // A slab parallel to the front, from `near` to `far` behind it.
  const slice = (near: number, far: number, margin: number, material: Surface) => {
    const bottom = y[0] + margin,
      top = y[1] - margin;
    if (alongZ)
      split(
        face === '+x' ? x1 - far : x0 + near,
        face === '+x' ? x1 - near : x0 + far,
        bottom,
        top,
        z0 + margin,
        z1 - margin,
        material,
      );
    else
      split(
        x0 + margin,
        x1 - margin,
        bottom,
        top,
        face === '+z' ? z1 - far : z0 + near,
        face === '+z' ? z1 - near : z0 + far,
        material,
      );
  };
  const track = FRONT + GAP,
    body = columns > 1 ? track * 2 : track;
  slice(body - GAP, body, GAP, palette.black);
  slice(body, alongZ ? x1 - x0 : z1 - z0, 0, front);
  for (const [column, [a, b]] of divide(alongZ ? z : x, columns).entries())
    for (const [bottom, top] of divide(y, rows)) {
      const start = a + GAP / 2,
        end = b - GAP / 2,
        near = (column % 2) * track,
        far = near + FRONT;
      const [px0, px1, pz0, pz1] =
        face === '+x'
          ? [x1 - far, x1 - near, start, end]
          : face === '-x'
            ? [x0 + near, x0 + far, start, end]
            : face === '+z'
              ? [start, end, z1 - far, z1 - near]
              : [start, end, z0 + near, z0 + far];
      split(px0, px1, bottom + GAP / 2, top - GAP / 2, pz0, pz1, front);
    }
  store((x1 - x0) * (y[1] - y[0]) * (z1 - z0));
};

// Suite wardrobe: leaves on two tracks, one of them mirrored.
export const slidingWardrobe = (leaves: number, mirrored: number) => {
  const [start, end] = [5.62, 7.19],
    width = (end - start) / leaves;
  cupboard({ x: [start, end], y: [0, CEILING], z: [1.22, 1.72], face: '+z' });
  for (let leaf = 0; leaf < leaves; leaf++) {
    const x0 = Math.max(start, start + leaf * width - 0.02),
      x1 = Math.min(end, start + (leaf + 1) * width + 0.02),
      back = leaf % 2 ? 1.748 : 1.722;
    split(
      x0,
      x1,
      0.03,
      CEILING - 0.03,
      back,
      back + 0.022,
      leaf === mirrored ? palette.mirror : palette.cabinet,
    );
    for (const x of [x0, x1 - 0.012])
      split(x, x + 0.012, 0.03, CEILING - 0.03, back + 0.022, back + 0.025, palette.black);
  }
  for (const y of [0, CEILING - 0.03]) split(start, end, y, y + 0.03, 1.72, 1.772, palette.black);
  solid(5.6, 7.2, 1.2, 1.78);
};

// Open shelving with a lit back edge.
export const niche = ({ x, y, z, face, shelves }: Volume & { shelves: number }) => {
  const [x0, x1] = x,
    [z0, z1] = z,
    alongZ = face.endsWith('x'),
    board = 0.02;
  for (let shelf = 0; shelf <= shelves; shelf++) {
    const height = y[0] + ((y[1] - y[0] - board) * shelf) / shelves;
    split(x0, x1, height, height + board, z0, z1, palette.wood);
  }
  if (alongZ) {
    split(x0, x1, y[0], y[1], z0, z0 + board, palette.wood);
    split(x0, x1, y[0], y[1], z1 - board, z1, palette.wood);
  } else {
    split(x0, x0 + board, y[0], y[1], z0, z1, palette.wood);
    split(x1 - board, x1, y[0], y[1], z0, z1, palette.wood);
  }
  const back =
    face === '+x'
      ? [x0, x0 + 0.01, z0, z1]
      : face === '-x'
        ? [x1 - 0.01, x1, z0, z1]
        : face === '+z'
          ? [x0, x1, z0, z0 + 0.01]
          : [x0, x1, z1 - 0.01, z1];
  split(back[0], back[1], y[0], y[1], back[2], back[3], palette.cabinetAlt);
  store((x1 - x0) * (y[1] - y[0]) * (z1 - z0));
};

export const kitchenFixtures = () => {
  box(low, 0.58, 0.597, 0.14, 0.74, 0.1, 0.64, palette.blackGloss, 0.008);
  box(low, 0.6, 0.625, 0.77, 0.79, 0.14, 0.6, palette.metal);
  box(low, 0.06, 0.56, 0.9, 0.91, 0.1, 0.64, palette.blackGloss);
  for (const x of [0.2, 0.43])
    for (const z of [0.24, 0.5])
      add(
        low,
        new THREE.TorusGeometry(0.075, 0.004, 6, 32),
        palette.cloth,
        x,
        0.912,
        z,
      ).rotation.x = Math.PI / 2;
  box(low, 0.13, 0.5, 0.893, 0.904, 1.26, 1.7, palette.metal, 0.004);
  box(low, 0.16, 0.47, 0.9, 0.906, 1.29, 1.67, palette.black);
  cyl(low, 0.08, 1.48, 0.9, 1.18, 0.012, palette.metal);
  box(low, 0.08, 0.25, 1.165, 1.185, 1.47, 1.49, palette.metal);
};

export const fittedKitchen = ({
  hiddenFridge,
  upper,
}: {
  hiddenFridge: boolean;
  upper: Surface;
}) => {
  box(low, 0.04, 0.52, 0, 0.1, 0.04, 1.88, palette.black);
  cupboard({ x: [0, 0.58], y: [0.1, 0.86], z: [0.04, 1.88], face: '+x', columns: 3 });
  box(low, 0, 0.62, 0.86, 0.9, 0.04, 1.9, palette.stone);
  kitchenFixtures();
  split(0, 0.012, 0.9, 1.5, 0.04, 1.9, palette.slab);
  cupboard({
    x: [0, 0.36],
    y: [1.5, CEILING],
    z: [0.04, 1.9],
    face: '+x',
    columns: 3,
    rows: 2,
    front: upper,
  });
  box(up, 0.02, 0.34, 1.488, 1.5, 0.08, 1.86, palette.glow).castShadow = false;
  if (hiddenFridge)
    cupboard({ x: [0, 0.66], y: [0, CEILING], z: [1.92, 2.56], face: '+x', rows: 3 });
  else {
    box(low, 0, 0.64, 0.02, 1.8, 1.93, 2.55, palette.metal, 0.015);
    box(low, 0.641, 0.646, 0.66, 0.67, 1.93, 2.55, palette.black);
    box(low, 0.65, 0.67, 0.75, 1.35, 1.99, 2.01, palette.black);
    box(low, 0.65, 0.67, 0.3, 0.6, 1.99, 2.01, palette.black);
    cupboard({
      x: [0, 0.6],
      y: [1.84, CEILING],
      z: [1.92, 2.56],
      face: '+x',
      columns: 2,
      front: upper,
    });
  }
  solid(0, 0.66, 0, 2.58);
};

export const laundryCupboard = (front: Surface) => {
  cupboard({ x: [1.824, 2.05], y: [0, CEILING], z: [0.02, 0.56], face: '-x', front });
  cupboard({ x: [1.8, 2.41], y: [0, CEILING], z: [0.56, 1.18], face: '-x', front });
  solid(1.8, 2.42, 0, 1.18);
};

export const wallPanels = (x: number, z0: number, z1: number, count: number) => {
  const width = (z1 - z0) / count,
    line = 0.018;
  for (let panel = 0; panel < count; panel++) {
    const start = z0 + panel * width + 0.07,
      end = z0 + (panel + 1) * width - 0.07;
    for (const [y0, y1] of [
      [0.14, 0.9],
      [1.02, 2.34],
    ] as const) {
      for (const y of [y0, y1 - line])
        split(x, x + 0.014, y, y + line, start, end, palette.accentWall);
      for (const z of [start, end - line])
        split(x, x + 0.014, y0, y1, z, z + line, palette.accentWall);
    }
  }
};
