import { afterEach, expect, test, vi } from 'vitest';
import { createScreenLock } from '../src/shared/lib/awake';

afterEach(() => {
  vi.unstubAllGlobals();
});

const stubPage = (request?: () => Promise<{ released: boolean; release: () => Promise<void> }>) => {
  const page = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal('document', page);
  vi.stubGlobal('navigator', request ? { wakeLock: { request } } : {});
  return page;
};
const settled = () => new Promise((resolve) => setTimeout(resolve));

test('holds the screen on during the tour, again after a break, and lets go at the end', async () => {
  const locks: { released: boolean; release: () => Promise<void> }[] = [];
  const page = stubPage(async () => {
    const lock = {
      released: false,
      release: async () => {
        lock.released = true;
      },
    };
    locks.push(lock);
    return lock;
  });
  const keepScreenOn = createScreenLock();
  keepScreenOn(true);
  keepScreenOn(true);
  await settled();
  expect(locks).toHaveLength(1);

  locks[0].released = true;
  page.dispatchEvent(new Event('visibilitychange'));
  await settled();
  expect(locks).toHaveLength(2);

  keepScreenOn(false);
  await settled();
  expect(locks[1].released).toBe(true);
});

test('releases a lock that arrives after the tour was closed', async () => {
  const release = vi.fn(async () => {});
  stubPage(async () => ({ released: false, release }));
  const keepScreenOn = createScreenLock();
  keepScreenOn(true);
  keepScreenOn(false);
  await settled();
  expect(release).toHaveBeenCalledOnce();
});

test('carries on when the browser refuses or lacks the feature', async () => {
  stubPage(async () => {
    throw new Error('low battery');
  });
  createScreenLock()(true);
  stubPage();
  createScreenLock()(true);
  await expect(settled()).resolves.toBeUndefined();
});
