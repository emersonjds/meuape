import * as THREE from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { applyLook, mergeLooks, palette } from '../src/entities/look/palette';
import { styles, yearColors } from '../src/entities/look/styles';
import { choiceHash, looksOf, readChoice } from '../src/features/switch-look/choice';
import { createAdaptiveRatio } from '../src/shared/lib/adaptive-ratio';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('layers the year colour over the style and the style over the decor', () => {
  const finishes = mergeLooks(
    ...looksOf({ decor: 'modulados', style: 'japandi', color: 'aqua-splash' }),
  );
  expect(finishes.accentWall.color).toBe(0x85ced1);
  expect(finishes.wall.color).toBe(0xe9e1d3);
  expect(finishes.white.color).toBe(0xeeeeec);
});

it('keeps the choice in the address', () => {
  const choice = { decor: 'alto-padrao', style: 'boho', color: 'pedra-natural' } as const;
  expect(readChoice(choiceHash(choice).slice(1).split(','))).toEqual(choice);
  expect(readChoice(['sala'])).toEqual({ decor: 'noturno', style: 'original', color: 'sem-cor' });
  expect(looksOf({ decor: 'prata', style: 'x', color: 'y' })).toEqual([{}, {}, {}]);
});

it('gives every style and colour its own id', () => {
  const ids = [...styles, ...yearColors].map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
});

it('applies only the latest look, once its textures arrive', async () => {
  vi.spyOn(THREE.ImageBitmapLoader.prototype, 'loadAsync').mockResolvedValue({
    width: 1,
    height: 1,
    close: () => undefined,
  });
  const [older, newer] = await Promise.all([
    applyLook({ wall: { color: 0x111111 } }),
    applyLook({ wall: { color: 0x222222 } }),
  ]);
  expect([older, newer]).toEqual([false, true]);
  expect(palette.wall.color.getHex()).toBe(0x222222);
  expect(palette.stone.map).not.toBeNull();
});

it('retries a texture that failed', async () => {
  const load = vi
    .spyOn(THREE.ImageBitmapLoader.prototype, 'loadAsync')
    .mockRejectedValue(new Error('offline'));
  const look = { wall: { surface: 'Travertine009', metres: 9 } };
  await expect(applyLook(look)).rejects.toThrow('offline');
  load.mockResolvedValue({ width: 1, height: 1, close: () => undefined });
  await expect(applyLook(look)).resolves.toBe(true);
  await expect(applyLook({ wall: { surface: 'unknown' } })).rejects.toThrow('Missing asset');
});

it('uploads one image for every size a surface is used in and frees it afterwards', async () => {
  const close = vi.fn();
  const load = vi
    .spyOn(THREE.ImageBitmapLoader.prototype, 'loadAsync')
    .mockResolvedValue({ width: 1, height: 1, close });
  await applyLook({
    wall: { surface: 'Marble012', metres: 5 },
    tile: { surface: 'Marble012', metres: 7 },
  });
  const { wall, tile } = palette;
  expect(load.mock.calls.filter(([url]) => url.includes('Marble012-color'))).toHaveLength(1);
  expect(wall.map?.repeat.x).toBeCloseTo(1 / 5);
  expect(tile.map?.repeat.x).toBeCloseTo(1 / 7);
  expect(tile.map?.source).toBe(wall.map?.source);
  expect(wall.map?.source.version).toBe(1);
  if (wall.map) wall.map.onUpdate?.(wall.map);
  expect(close).toHaveBeenCalledOnce();
});

it('starts below full sharpness when asked and climbs while frames are fast', () => {
  const ratio = createAdaptiveRatio(2, 1.25);
  expect(ratio.current()).toBe(1.25);
  for (let i = 0; i < 80; i++) ratio.sample(8);
  expect(ratio.current()).toBe(1.75);
  const touch = createAdaptiveRatio(2, 1.5, 1);
  for (let i = 0; i < 80; i++) touch.sample(40);
  expect(touch.current()).toBe(1);
  expect(createAdaptiveRatio(1, 1.5).current()).toBe(1);
});

it('lowers the pixel ratio on slow frames and tries full sharpness again', () => {
  const ratio = createAdaptiveRatio(2);
  const feed = (milliseconds: number, frames = 8) => {
    for (let i = 0; i < frames; i++) ratio.sample(milliseconds);
  };
  feed(40);
  expect(ratio.current()).toBe(1.75);
  feed(8);
  expect(ratio.current()).toBe(2);
  feed(40, 80);
  expect(ratio.current()).toBe(0.75);
  feed(8, 80);
  expect(ratio.current()).toBe(1);
  feed(5000);
  expect(ratio.current()).toBe(1);
});
