import type { Point } from '../../shared/lib/grid-path';

type Vector = readonly [x: number, y: number, z: number];
export type View = { label: string; at?: Vector; look?: Vector };

export const views = {
  maquete: { label: 'Maquete' },
  cima: { label: 'De cima' },
  sala: { label: 'Sala', at: [1.2, 1.5, 1.7], look: [1.2, 0.95, 4.3] },
  tv: { label: 'TV', at: [0.42, 1.4, 4.35], look: [2.3, 0.95, 3.15] },
  cozinha: { label: 'Cozinha', at: [1.62, 1.5, 2.05], look: [0.4, 1.08, 0.55] },
  suite: { label: 'Suíte', at: [4.98, 1.55, 3.9], look: [6.7, 0.9, 2.35] },
  closet: { label: 'Suíte, TV', at: [6.6, 1.5, 3.85], look: [4.9, 0.95, 2.2] },
  escritorio: { label: 'Escritório', at: [3.62, 1.6, 2.3], look: [3.56, 1.1, 3.9] },
  jogo: { label: 'Escritório, TV', at: [4.35, 1.5, 2.75], look: [2.75, 0.95, 3.4] },
  banho: { label: 'Banho', at: [5, 1.62, 0.95], look: [6.35, 0.95, 0.42] },
  terraco: { label: 'Terraço', at: [1.95, 1.55, 4.9], look: [0.6, 0.75, 5.55] },
} as const satisfies Record<string, View>;
export type ViewId = keyof typeof views;

export const stops = [
  { id: 'entrada', label: 'Entrada', at: [1.15, 0.35], look: [1.2, 1.2, 4] },
  { id: 'cozinha', label: 'Cozinha e lavanderia', at: [1.2, 1.75], look: [0.35, 1.1, 0.75] },
  { id: 'jantar', label: 'Jantar', at: [1.02, 2.2], look: [2.2, 0.95, 2.85] },
  { id: 'sala', label: 'Estar', at: [1.05, 2.95], look: [1.9, 0.9, 4.2] },
  { id: 'terraco', label: 'Terraço', at: [1.62, 5], look: [0.5, 0.7, 5.35] },
  { id: 'circulacao', label: 'Circulação', at: [2.8, 1.72], look: [4.2, 1.2, 1.6] },
  { id: 'escritorio', label: 'Escritório', at: [3.6, 2.5], look: [3.5, 0.95, 4] },
  { id: 'banho-social', label: 'Banho social', at: [2.95, 0.85], look: [4.2, 0.95, 0.4] },
  { id: 'suite', label: 'Suíte', at: [5.05, 2.05], look: [6.9, 0.95, 3.1] },
  { id: 'banho-suite', label: 'Banho da suíte', at: [5.2, 0.85], look: [6.5, 0.95, 0.4] },
] as const satisfies readonly { id: string; label: string; at: Point; look: Vector }[];
export type Stop = { id: StopId; label: string; at: Point; look: Vector };
export type StopId = (typeof stops)[number]['id'];

const rooms: readonly { stop: StopId; x: Point; z: Point }[] = [
  { stop: 'cozinha', x: [0, 2.5], z: [0, 1.7] },
  { stop: 'sala', x: [0, 2.5], z: [1.7, 4.65] },
  { stop: 'terraco', x: [0, 2.6], z: [4.65, 5.65] },
  { stop: 'banho-social', x: [2.5, 4.75], z: [0, 1.1] },
  { stop: 'circulacao', x: [2.5, 4.75], z: [1.1, 2.2] },
  { stop: 'escritorio', x: [2.5, 4.75], z: [2.2, 4.65] },
  { stop: 'banho-suite', x: [4.75, 7.3], z: [0, 1.1] },
  { stop: 'suite', x: [4.75, 7.3], z: [1.1, 4.2] },
];

export const roomAt = (x: number, z: number): Stop | undefined => {
  const room = rooms.find(
    (area) => x >= area.x[0] && x < area.x[1] && z >= area.z[0] && z < area.z[1],
  );
  return stops.find(({ id }) => id === room?.stop);
};

export const airConditioners = [
  { room: 'sala', x: 1.25, wall: 4.6 },
  { room: 'escritório', x: 3.745, wall: 4.6 },
  { room: 'suíte', x: 6, wall: 4.1 },
] as const;

export const slidingDoors = [
  { room: 'office', leaf: [3.83, 4.6, 2.206, 2.241], opening: 3.12 },
  { room: 'main bathroom', leaf: [3.2, 3.84, 1.055, 1.09], opening: 2.63 },
  { room: 'suite bathroom', leaf: [5.47, 6.11, 1.055, 1.09], opening: 4.89 },
  { room: 'suite', leaf: [4.803, 4.838, 2.06, 3], opening: 1.2 },
] as const;

export const roomLabels = [
  { title: 'Estar, jantar e cozinha', size: '2,40 × 4,60 m', at: [1.25, 2.1] },
  { title: 'Suíte', size: '2,40 × 2,90 m', at: [6, 3] },
  { title: 'Escritório', size: '2,10 × 2,40 m', at: [3.6, 3.4] },
  { title: 'Banho 1', size: '2,38 × 1,10 m', at: [6, 0.55] },
  { title: 'Banho 2', size: '2,08 × 1,10 m', at: [3.6, 0.55] },
  { title: 'Terraço', size: '2,55 × 0,90 m', at: [1.3, 5.2] },
  { title: 'Circulação', size: '1,55 × 0,90 m', at: [3.2, 1.65] },
] as const;
