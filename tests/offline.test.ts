import { beforeEach, expect, test, vi } from 'vitest';

const origin = 'https://meuape.test';
const absolute = (target: string | { url: string }) =>
  new URL(typeof target === 'string' ? target : target.url, origin).href;

const startWorker = async (files: string[], stored: string[] = []) => {
  vi.resetModules();
  const saved = new Map(stored.map((path) => [absolute(path), `saved ${path}`]));
  const downloads: string[] = [];
  const add = async (target: string | { url: string }) => {
    downloads.push(new URL(absolute(target)).pathname);
    saved.set(absolute(target), `new ${new URL(absolute(target)).pathname}`);
  };
  const cache = {
    keys: async () => [...saved.keys()].map((url) => ({ url })),
    add,
    addAll: async (targets: string[]) => {
      for (const target of targets) await add(target);
    },
    match: async (target: string | { url: string }) => saved.get(absolute(target)),
    delete: async (target: string | { url: string }) => saved.delete(absolute(target)),
  };
  const listeners = new Map<string, (event: object) => void>();
  vi.stubGlobal('__FILES__', files);
  vi.stubGlobal('caches', { open: async () => cache });
  vi.stubGlobal(
    'Request',
    class {
      url: string;
      constructor(path: string) {
        this.url = absolute(path);
      }
    },
  );
  vi.stubGlobal('fetch', async (request: { url: string }) => `network ${request.url}`);
  vi.stubGlobal('self', {
    location: { origin },
    clients: { claim: async () => {} },
    addEventListener: (type: string, listener: (event: object) => void) =>
      listeners.set(type, listener),
  });
  await import('../src/app/service-worker');
  const emit = async (type: string) => {
    let work: Promise<unknown> | undefined;
    listeners.get(type)?.({
      waitUntil: (promise: Promise<unknown>) => {
        work = promise;
      },
    });
    await work;
  };
  const request = async (path: string, mode = 'cors', method = 'GET') => {
    let answer: Promise<unknown> | undefined;
    listeners.get('fetch')?.({
      request: { url: absolute(path), mode, method },
      respondWith: (promise: Promise<unknown>) => {
        answer = promise;
      },
    });
    return answer;
  };
  const paths = () => [...saved.keys()].map((url) => new URL(url).pathname).sort();
  return { emit, request, paths, downloads };
};

beforeEach(() => {
  vi.unstubAllGlobals();
});

test('installing downloads every file and the page last', async () => {
  const worker = await startWorker(['/assets/sofa.glb', '/assets/wood.webp']);
  await worker.emit('install');
  expect(worker.downloads).toEqual(['/assets/sofa.glb', '/assets/wood.webp', '/']);
});

test('an update downloads only what changed and removes what is no longer used', async () => {
  const worker = await startWorker(
    ['/assets/sofa.glb', '/assets/new.js'],
    ['/', '/assets/sofa.glb', '/assets/old.js'],
  );
  await worker.emit('install');
  expect(worker.downloads).toEqual(['/assets/new.js', '/']);
  expect(worker.paths()).toContain('/assets/old.js');
  await worker.emit('activate');
  expect(worker.paths()).toEqual(['/', '/assets/new.js', '/assets/sofa.glb']);
});

test('a shared link with tracking parameters opens the saved page', async () => {
  const worker = await startWorker([], ['/']);
  expect(await worker.request('/?utm_source=whatsapp', 'navigate')).toBe('saved /');
});

test('saved files are answered from the device and the rest from the network', async () => {
  const worker = await startWorker(['/assets/sofa.glb'], ['/assets/sofa.glb']);
  expect(await worker.request('/assets/sofa.glb')).toBe('saved /assets/sofa.glb');
  expect(await worker.request('/other.png')).toBe(`network ${origin}/other.png`);
  expect(await worker.request('/assets/sofa.glb', 'cors', 'POST')).toBeUndefined();
});
