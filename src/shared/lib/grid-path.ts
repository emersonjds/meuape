export type Point = readonly [x: number, z: number];
export type Blocked = (x: number, z: number) => boolean;

const CELL = 0.05;
const COLUMNS = Math.round(7.2 / CELL) + 1;
const ROWS = Math.round(5.6 / CELL) + 1;
const STEPS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

const cellOf = ([x, z]: Point) => Math.round(z / CELL) * COLUMNS + Math.round(x / CELL);
const pointOf = (cell: number): Point => [
  (cell % COLUMNS) * CELL,
  Math.floor(cell / COLUMNS) * CELL,
];

const clear = (blocked: Blocked, from: Point, to: Point) => {
  const samples = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.03);
  for (let i = 0; i <= samples; i++) {
    const t = samples ? i / samples : 0;
    if (blocked(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t)) return false;
  }
  return true;
};

const flood = (
  start: number,
  isBlocked: (cell: number) => boolean,
  isGoal: (cell: number) => boolean,
) => {
  const previous = new Map<number, number>([[start, start]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head];
    if (isGoal(cell)) return { cell, previous };
    const column = cell % COLUMNS,
      row = Math.floor(cell / COLUMNS);
    for (const [dx, dz] of STEPS) {
      if (column + dx < 0 || column + dx >= COLUMNS || row + dz < 0 || row + dz >= ROWS) continue;
      const next = cell + dx + dz * COLUMNS;
      if (previous.has(next) || isBlocked(next)) continue;
      if (dx && dz && (isBlocked(cell + dx) || isBlocked(cell + dz * COLUMNS))) continue;
      previous.set(next, cell);
      queue.push(next);
    }
  }
  return null;
};

export const nearestFree = (blocked: Blocked, point: Point): Point => {
  if (!blocked(...point)) return point;
  const found = flood(
    cellOf(point),
    () => false,
    (cell) => !blocked(...pointOf(cell)),
  );
  return found ? pointOf(found.cell) : point;
};

// Shortest walk on a 5 cm grid, straightened wherever the line of sight is free.
export const findPath = (blocked: Blocked, from: Point, to: Point): Point[] | null => {
  const isBlocked = (cell: number) => blocked(...pointOf(cell));
  const goal = cellOf(nearestFree(blocked, to));
  const found = flood(cellOf(nearestFree(blocked, from)), isBlocked, (cell) => cell === goal);
  if (!found) return null;
  const cells = [found.cell];
  while (found.previous.get(cells[0]) !== cells[0]) cells.unshift(found.previous.get(cells[0])!);
  const points = cells.map(pointOf),
    path = [points[0]];
  for (let at = 0; at < points.length - 1; ) {
    let next = points.length - 1;
    while (next > at + 1 && !clear(blocked, points[at], points[next])) next--;
    path.push(points[next]);
    at = next;
  }
  return path;
};
