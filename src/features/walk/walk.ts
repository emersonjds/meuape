import type { Blocked } from '../../shared/lib/grid-path';
import type { Solid } from '../../shared/scene/primitives';

export type Pose = { x: number; z: number; yaw: number; pitch: number };
export const keyMap = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'back',
  ArrowDown: 'back',
  KeyA: 'left',
  KeyD: 'right',
  ArrowLeft: 'turnLeft',
  ArrowRight: 'turnRight',
} as const;
export type Move = (typeof keyMap)[keyof typeof keyMap];

const BODY = 0.13;
const SPEED = 1.35;
const TURN = 1.7;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const NARROW = Math.tan((25 * Math.PI) / 180);

export const clampFov = (degrees: number) => clamp(degrees, 40, 85);

export const restingFov = (aspect: number) =>
  Math.max(70, clampFov((Math.atan(NARROW / aspect) * 360) / Math.PI));

export const pinchFov = (degrees: number, before: number, after: number) =>
  before && after ? clampFov((degrees * before) / after) : degrees;

export const blockedBy =
  (solids: readonly Solid[]): Blocked =>
  (x, z) =>
    x < 0 ||
    z < 0 ||
    solids.some(
      ([x0, x1, z0, z1]) => x > x0 - BODY && x < x1 + BODY && z > z0 - BODY && z < z1 + BODY,
    );

export const isMove = (code: string): code is keyof typeof keyMap => code in keyMap;

export const walk = (
  pose: Pose,
  moves: ReadonlySet<Move>,
  seconds: number,
  blocked: Blocked,
): Pose => {
  const held = (move: Move) => (moves.has(move) ? 1 : 0);
  const yaw = pose.yaw + (held('turnLeft') - held('turnRight')) * seconds * TURN;
  const forward = held('forward') - held('back'),
    side = held('right') - held('left'),
    step = seconds * SPEED;
  const nextX = pose.x + (-Math.sin(yaw) * forward + Math.cos(yaw) * side) * step,
    nextZ = pose.z + (-Math.cos(yaw) * forward - Math.sin(yaw) * side) * step;
  const stuck = blocked(pose.x, pose.z);
  const x = stuck || !blocked(nextX, pose.z) ? clamp(nextX, 0.15, 7.05) : pose.x;
  const z = stuck || !blocked(x, nextZ) ? clamp(nextZ, 0.15, 5.5) : pose.z;
  return { ...pose, x, z, yaw };
};
