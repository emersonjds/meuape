export type Finger = readonly [x: number, y: number];

export const distance = (from: Finger, to: Finger) => Math.hypot(from[0] - to[0], from[1] - to[1]);

export const twist = (pivot: Finger, before: Finger, after: Finger) => {
  const turn =
    Math.atan2(after[1] - pivot[1], after[0] - pivot[0]) -
    Math.atan2(before[1] - pivot[1], before[0] - pivot[0]);
  return Math.atan2(Math.sin(turn), Math.cos(turn));
};
