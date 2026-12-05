'use strict';

const scope = self.registration.scope;
const cachePrefix = 'teshigoto:' + scope + ':';
// Increment after changing any file in the offline app so deployed updates replace the old cache.
const cacheName = cachePrefix + 'v1';
const home = new URL('./', scope).href;
const index = new URL('./index.html', scope).href;
const assets = [
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([index, ...assets].map(url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  url.search = '';
  const isHome = event.request.mode === 'navigate' && (url.href === home || url.href === index);
  if (!isHome && !assets.includes(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(isHome ? index : url.href) || fetch(event.request);
  })());
});
