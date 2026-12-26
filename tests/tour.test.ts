import { describe, expect, it } from 'vitest';
import { aim, createTour, type TourStop } from '../src/features/tour/tour';
import { blockedBy, isMove, type Move, walk } from '../src/features/walk/walk';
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
