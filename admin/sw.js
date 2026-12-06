// Small service worker: makes the app installable and keeps working with weak signal.
// App files: cache-first. Map tiles: cache as you go (so routes viewed once work offline).
const APP_CACHE = 'easynav-app-v2'
const TILE_CACHE = 'easynav-tiles-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(['./', './index.html'])))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET') return
  if (url.hostname.includes('basemaps.cartocdn.com')) {
    e.respondWith(
      caches.open(TILE_CACHE).then(async (c) => {
        const hit = await c.match(e.request)
        if (hit) return hit
        const res = await fetch(e.request)
        if (res.ok) c.put(e.request, res.clone())
        return res
      })
    )
    return
  }
  if (url.origin === location.origin) {
    // network first, fall back to cache
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone()
          caches.open(APP_CACHE).then((c) => c.put(e.request, copy))
          return res
        })
        .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
    )
  }
})
