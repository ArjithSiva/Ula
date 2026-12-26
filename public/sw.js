// Ula Service Worker — Offline Saved Places & App Shell
// Policy: NEVER prefetch or scrape tile.openstreetmap.org or auto-cache OpenFreeMap tiles.
// Never precache the lazy-loaded ~1 MB maplibre-gl chunk.

const SHELL_CACHE = 'ula-shell-v1';
const SAVED_CACHE = 'ula-saved-v1';
const SHELL_URLS = ['/', '/saved', '/qr', '/favicon.svg', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== SAVED_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept or cache external map tiles or font APIs blindly
  if (url.origin !== self.location.origin) return;

  // Never auto-cache the heavy MapLibre chunk
  if (url.pathname.includes('maplibre-gl')) return;

  // Navigation requests: network-first, falling back to saved cache, then shell cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => res)
        .catch(async () => {
          const savedHit = await caches.match(req, { cacheName: SAVED_CACHE });
          if (savedHit) return savedHit;
          const shellHit = await caches.match(req, { cacheName: SHELL_CACHE });
          if (shellHit) return shellHit;
          const homeHit = await caches.match('/', { cacheName: SHELL_CACHE });
          return (
            homeHit ||
            new Response(
              '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — Ula</title></head><body style="font-family:sans-serif;padding:2rem;max-width:34rem;margin:auto"><h1>You are offline</h1><p>This page has not been saved for offline reading yet. Return to <a href="/saved">Saved Places</a> to view offline stops.</p></body></html>',
              { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
            )
          );
        }),
    );
    return;
  }

  // Saved audio files or static same-origin CSS/JS/SVG: cache-first then network
  if (
    url.pathname.startsWith('/_astro/') ||
    url.pathname.startsWith('/audio/') ||
    url.pathname === '/favicon.svg' ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok && !url.pathname.startsWith('/audio/')) {
              const copy = res.clone();
              caches.open(SHELL_CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
