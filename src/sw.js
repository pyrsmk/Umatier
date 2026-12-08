import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

const UMAS_CACHE = 'umatier-umas-2'

cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/api\//] }))

registerRoute(
  ({ url }) => url.pathname.startsWith('/umas/'),
  new CacheFirst({
    cacheName: UMAS_CACHE,
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 2000 })],
  }),
)

registerRoute(
  ({ url, request }) => url.pathname.startsWith('/api/') && request.method === 'GET',
  new NetworkFirst({
    cacheName: 'umatier-api',
    networkTimeoutSeconds: 6,
    plugins: [new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 30 * 24 * 3600 })],
  }),
)

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  const stale = caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('umatier-umas') && key !== UMAS_CACHE).map((key) => caches.delete(key))))
  event.waitUntil(stale.then(() => self.clients.claim()))
})
