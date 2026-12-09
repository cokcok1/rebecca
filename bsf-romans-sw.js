const offlineCache = 'rebecca-bsf-romans-pwa-v1';
const root = new URL(self.registration.scope);
const homepage = new URL('index.html', root).href;
const assets = ['index.html', 'bsf-romans.webmanifest', 'bsf-romans-192.png', 'bsf-romans-512.png'].map(path => new URL(path, root).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(offlineCache);
    await cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== root.origin) return;
  const isHome = event.request.mode === 'navigate' &&
    (url.pathname === root.pathname || url.pathname === new URL(homepage).pathname);
  url.search = '';
  if (!isHome && !assets.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(offlineCache);
    const key = isHome ? homepage : url.href;
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        await cache.put(key, response.clone()).catch(() => {});
        return response;
      }
      return await cache.match(key) || response;
    } catch {
      return await cache.match(key) || Response.error();
    }
  })());
});
