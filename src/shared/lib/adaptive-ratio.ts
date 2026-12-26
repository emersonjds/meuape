const SLOW_FRAME = 22;
const FAST_FRAME = 17.5;
const HITCH = 400;
const SAMPLE = 8;
const STEP = 0.25;
const MAX_RAISES = 2;

// Lowers the pixel ratio while frames are slow; two attempts to climb back, so it never oscillates.
export const createAdaptiveRatio = (full: number, floor = 0.75) => {
  let ratio = full,
    total = 0,
    count = 0,
    raises = 0;
  return {
    current: () => ratio,
    sample: (milliseconds: number) => {
      if (milliseconds > HITCH) return ratio;
      total += milliseconds;
      count++;
      if (count < SAMPLE) return ratio;
      const average = total / count;
      total = count = 0;
      if (average > SLOW_FRAME) ratio = Math.max(floor, ratio - STEP);
      else if (average < FAST_FRAME && ratio < full && raises < MAX_RAISES) {
        ratio = Math.min(full, ratio + STEP);
        raises++;
      }
      return ratio;
    },
  };
};
