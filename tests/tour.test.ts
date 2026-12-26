import { describe, expect, it } from 'vitest';
import { roomAt } from '../src/entities/apartment/plan';
import { aim, createTour, type TourStop } from '../src/features/tour/tour';
import {
  blockedBy,
  isMove,
  type Move,
  pinchFov,
  restingFov,
  walk,
} from '../src/features/walk/walk';
import { twist } from '../src/shared/lib/gesture';
import { findPath, nearestFree } from '../src/shared/lib/grid-path';

const open = () => false;
const stops: TourStop[] = [
  { at: [1, 1], look: [1, 1.5, 3] },
  { at: [3, 1], look: [5, 1.5, 1] },
];
const pose = { x: 1, z: 3, yaw: 0, pitch: 0 };
const run = (tour: ReturnType<typeof createTour>, seconds: number) => {
  let current = tour.update(0);
  for (let elapsed = 0; elapsed < seconds; elapsed += 1 / 60) current = tour.update(1 / 60);
  return current;
};

describe('field of view', () => {
  it('widens on a phone held upright and stays put on tablets and desktops', () => {
    expect(restingFov(375 / 812)).toBe(85);
    expect(restingFov(820 / 1180)).toBe(70);
    expect(restingFov(1180 / 820)).toBe(70);
  });
  it('zooms in when the fingers spread, within limits', () => {
    expect(pinchFov(70, 100, 125)).toBe(56);
    expect(pinchFov(70, 100, 1000)).toBe(40);
    expect(pinchFov(70, 100, 20)).toBe(85);
    expect(pinchFov(70, 100, 0)).toBe(70);
  });
});

describe('touch on the floor plan', () => {
  it('finds the room under the finger', () => {
    const expected = [
      [1.2, 0.8, 'cozinha'],
      [1.2, 3, 'sala'],
      [1.3, 5.2, 'terraco'],
      [3.2, 1.65, 'circulacao'],
      [3.6, 3.4, 'escritorio'],
      [3.6, 0.55, 'banho-social'],
      [6, 3, 'suite'],
      [6, 0.55, 'banho-suite'],
    ] as const;
    for (const [x, z, room] of expected) expect(roomAt(x, z)?.id).toBe(room);
    expect(roomAt(-1, 2)).toBeUndefined();
    expect(roomAt(9, 2)).toBeUndefined();
  });
  it('follows two fingers turning around each other', () => {
    expect(twist([0, 0], [10, 0], [0, 10])).toBeCloseTo(Math.PI / 2);
    expect(twist([0, 0], [-10, 1], [-10, -1])).toBeCloseTo(0.1993, 3);
  });
});

describe('guided tour', () => {
  it('walks to a stop, faces it, then moves on until it finishes', () => {
    const tour = createTour({ stops, blocked: open, pose });
    expect(tour.state).toBe('walking');
    const arrived = run(tour, 4.5);
    expect([tour.state, tour.index]).toEqual(['looking', 0]);
    expect(arrived.z).toBeCloseTo(1);
    expect(Math.cos(arrived.yaw - aim(1, 1, stops[0].look).yaw)).toBeGreaterThan(0.99);
    run(tour, 4);
    expect(tour.index).toBe(1);
    run(tour, 9);
    expect(tour.state).toBe('finished');
    tour.pause();
    expect(tour.state).toBe('finished');
  });
  it('stays put while paused and resumes from where the visitor went', () => {
    const tour = createTour({ stops, blocked: open, pose });
    tour.pause();
    expect(run(tour, 2)).toEqual(pose);
    tour.resume({ ...pose, x: 2 });
    expect(tour.state).toBe('walking');
    expect(tour.update(0).x).toBeCloseTo(2);
  });
  it('skips ahead on demand', () => {
    const tour = createTour({ stops, blocked: open, pose });
    tour.next();
    expect(tour.index).toBe(1);
    tour.next();
    expect(tour.state).toBe('finished');
  });
  it('cuts between stops for visitors who avoid motion', () => {
    const tour = createTour({ stops, blocked: open, pose, instant: true });
    expect(tour.state).toBe('looking');
    expect(tour.update(0)).toMatchObject({ x: 1, z: 1 });
  });
});

describe('path finding', () => {
  const wall = blockedBy([[0, 3, 2, 2.1]]);
  it('goes around a wall without touching it', () => {
    const path = findPath(wall, [1, 1], [1, 3]);
    expect(Math.max(...(path ?? []).map(([x]) => x))).toBeGreaterThan(3.1);
    expect(path?.some(([x, z]) => wall(x, z))).toBe(false);
  });
  it('reports a room that cannot be reached', () => {
    expect(findPath(blockedBy([[0, 8, 2, 2.1]]), [1, 1], [1, 3])).toBeNull();
  });
  it('moves a blocked target to the closest free spot', () => {
    expect(wall(...nearestFree(wall, [1, 2.05]))).toBe(false);
    expect(nearestFree(() => true, [1, 1])).toEqual([1, 1]);
  });
});

describe('walking', () => {
  const press = (...moves: Move[]) => new Set<Move>(moves);
  it('walks forward and turns', () => {
    expect(walk(pose, press('forward'), 1, open).z).toBeCloseTo(1.65);
    expect(walk(pose, press('turnLeft'), 1, open).yaw).toBeCloseTo(1.7);
    expect(walk({ ...pose, x: 3 }, press('left'), 1, open).x).toBeCloseTo(1.65);
  });
  it('slides along a wall instead of crossing it', () => {
    const blocked = blockedBy([[0, 8, 2, 2.1]]);
    const next = walk({ ...pose, z: 2.3 }, press('forward', 'right'), 0.2, blocked);
    expect(next.z).toBe(2.3);
    expect(next.x).toBeGreaterThan(1);
  });
  it('lets a visitor step out of furniture that just appeared', () => {
    expect(walk(pose, press('back'), 0.1, () => true).z).toBeGreaterThan(3);
  });
  it('knows which keys move', () => {
    expect([isMove('KeyW'), isMove('KeyQ')]).toEqual([true, false]);
  });
});
