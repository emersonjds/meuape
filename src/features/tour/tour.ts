import { type Blocked, findPath, nearestFree, type Point } from '../../shared/lib/grid-path';
import type { Pose } from '../walk/walk';

export type TourStop = { at: Point; look: readonly [x: number, y: number, z: number] };
export type TourState = 'walking' | 'looking' | 'paused' | 'finished';
type Options = { stops: readonly TourStop[]; blocked: Blocked; pose: Pose; instant?: boolean };

export const EYE_HEIGHT = 1.5;
const SPEED = 0.9;
const LOOK_AHEAD = 0.45;
const DWELL = 4;
const EASE = 3.2;

export const aim = (x: number, z: number, [lookX, lookY, lookZ]: TourStop['look']) => {
  const dx = lookX - x,
    dz = lookZ - z;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(lookY - EYE_HEIGHT, Math.hypot(dx, dz)) };
};

const turnTo = (from: number, to: number, share: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * share;

const pointAt = (path: readonly Point[], distance: number): Point => {
  let left = distance;
  for (let index = 1; index < path.length; index++) {
    const [fromX, fromZ] = path[index - 1],
      [toX, toZ] = path[index],
      length = Math.hypot(toX - fromX, toZ - fromZ);
    if (left < length)
      return [fromX + ((toX - fromX) * left) / length, fromZ + ((toZ - fromZ) * left) / length];
    left -= length;
  }
  return path[path.length - 1];
};
const lengthOf = (path: readonly Point[]) =>
  path
    .slice(1)
    .reduce(
      (total, [x, z], index) => total + Math.hypot(x - path[index][0], z - path[index][1]),
      0,
    );

export const createTour = ({ stops, blocked, pose: start, instant = false }: Options) => {
  let pose = start,
    index = 0,
    state: TourState = 'walking',
    path: Point[] = [],
    walked = 0,
    rested = 0;

  const arrive = () => {
    const [x, z] = nearestFree(blocked, stops[index].at);
    pose = { x, z, ...aim(x, z, stops[index].look) };
    state = 'looking';
  };
  const head = (target: number) => {
    index = target;
    walked = rested = 0;
    if (index >= stops.length) {
      index = stops.length - 1;
      state = 'finished';
      return;
    }
    const route = instant ? null : findPath(blocked, [pose.x, pose.z], stops[index].at);
    if (!route) {
      arrive();
      return;
    }
    path = route;
    state = 'walking';
  };
  const ease = (yaw: number, pitch: number, seconds: number) => {
    const share = 1 - Math.exp(-seconds * EASE);
    return { yaw: turnTo(pose.yaw, yaw, share), pitch: pose.pitch + (pitch - pose.pitch) * share };
  };
  head(0);

  return {
    get state() {
      return state;
    },
    get index() {
      return index;
    },
    next: () => {
      head(index + 1);
    },
    pause: () => {
      if (state !== 'finished') state = 'paused';
    },
    resume: (from: Pose) => {
      pose = from;
      head(index);
    },
    update: (seconds: number): Pose => {
      if (state === 'walking') {
        walked += seconds * SPEED;
        const [x, z] = pointAt(path, walked),
          [aheadX, aheadZ] = pointAt(path, walked + LOOK_AHEAD);
        const moving = Math.hypot(aheadX - x, aheadZ - z) > 0.05;
        pose = {
          x,
          z,
          ...(moving
            ? ease(Math.atan2(x - aheadX, z - aheadZ), -0.08, seconds)
            : { yaw: pose.yaw, pitch: pose.pitch }),
        };
        if (walked >= lengthOf(path)) state = 'looking';
      } else if (state === 'looking') {
        const { yaw, pitch } = aim(pose.x, pose.z, stops[index].look);
        pose = { ...pose, ...ease(yaw, pitch, seconds) };
        rested += seconds;
        if (rested >= DWELL) head(index + 1);
      }
      return pose;
    },
  };
};
export type Tour = ReturnType<typeof createTour>;
