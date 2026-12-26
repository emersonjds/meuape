type LifecycleEvent = Event & { waitUntil: (work: Promise<unknown>) => void };
type RequestEvent = Event & {
  request: Request;
  respondWith: (answer: Promise<Response>) => void;
};
declare const self: {
  location: Location;
  clients: { claim: () => Promise<void> };
  addEventListener: {
    (type: 'install' | 'activate', listener: (event: LifecycleEvent) => void): void;
    (type: 'fetch', listener: (event: RequestEvent) => void): void;
  };
};
declare const __FILES__: string[];

const page = '/';
const openStore = () => caches.open('meuape');
const pathOf = ({ url }: { url: string }) => new URL(url).pathname;

const download = async () => {
  const store = await openStore();
  const saved = new Set((await store.keys()).map(pathOf));
  await store.addAll(__FILES__.filter((path) => !saved.has(path)));
  await store.add(new Request(page, { cache: 'reload' }));
};

const removeUnused = async () => {
  const store = await openStore();
  const used = new Set([page, ...__FILES__]);
  const unused = (await store.keys()).filter((request) => !used.has(pathOf(request)));
  await Promise.all(unused.map((request) => store.delete(request)));
  await self.clients.claim();
};

const answer = async (request: Request) => {
  const store = await openStore();
  const opensPage = request.mode === 'navigate' && pathOf(request) === page;
  const saved = await store.match(opensPage ? page : request, { ignoreVary: true });
  return saved ?? fetch(request);
};

self.addEventListener('install', (event) => event.waitUntil(download()));
self.addEventListener('activate', (event) => event.waitUntil(removeUnused()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method === 'GET' && new URL(request.url).origin === self.location.origin)
    event.respondWith(answer(request));
});

export {};
