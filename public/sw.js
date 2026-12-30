// Ula Service Worker — App Shell, Auto-Cached Opened Stops & Offline Saved Plans
// Policy: NEVER prefetch or scrape tile.openstreetmap.org or auto-cache OpenFreeMap tiles.
// Never precache or runtime-cache the lazy-loaded ~1 MB maplibre-gl chunk.

const SHELL_CACHE = 'ula-shell-v5';
const SAVED_CACHE = 'ula-saved-v1';
const RUNTIME_CACHE = 'ula-runtime-v1';
const HERO_CACHE = 'ula-hero-v1';
const MAX_RUNTIME_ENTRIES = 40;
const MAX_HERO_ENTRIES = 12;

const SHELL_URLS = [
  '/',
  '/itinerary/',
  '/saved/',
  '/qr/',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
];

const KEEP_CACHES = new Set([SHELL_CACHE, SAVED_CACHE, RUNTIME_CACHE, HERO_CACHE]);

function isHtmlRequest(req, url) {
  if (req.mode === 'navigate') return true;
  const accept = req.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  // Astro <ClientRouter /> fetches same-origin HTML routes without mode="navigate"
  if (url.pathname.endsWith('/')) return true;
  const lastSegment = url.pathname.split('/').pop() || '';
  return lastSegment !== '' && !lastSegment.includes('.');
}

function shouldRuntimeCacheHtml(url) {
  return (
    url.pathname.startsWith('/places/') ||
    url.pathname.startsWith('/districts/') ||
    url.pathname === '/itinerary' ||
    url.pathname === '/itinerary/'
  );
}

function normalizeCacheKey(url) {
  const path = url.pathname === '/' ? '/' : url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  return path;
}

function cacheLookupCandidates(url) {
  const path = url.pathname;
  if (path === '/') return ['/'];
  if (path.endsWith('/')) return [path, path.slice(0, -1)];
  return [path, `${path}/`];
}

async function matchFromCache(cacheName, url) {
  const cache = await caches.open(cacheName);
  for (const candidate of cacheLookupCandidates(url)) {
    const hit = await cache.match(candidate);
    if (hit) return hit;
  }
  return null;
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !KEEP_CACHES.has(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept or cache external map tiles, weather, or font APIs blindly
  if (url.origin !== self.location.origin) return;

  // Never auto-cache the heavy MapLibre chunk
  if (url.pathname.includes('maplibre-gl')) return;

  // Full document navigations AND Astro <ClientRouter /> soft HTML fetches:
  // network-first, auto-caching opened stop/district/itinerary pages in a capped runtime cache.
  // When offline: SAVED_CACHE -> RUNTIME_CACHE -> SHELL_CACHE -> offline fallback HTML.
  if (isHtmlRequest(req, url)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && shouldRuntimeCacheHtml(url)) {
            const copy = res.clone();
            const key = normalizeCacheKey(url);
            caches
              .open(RUNTIME_CACHE)
              .then(async (cache) => {
                await cache.put(key, copy);
                await trimCache(cache, MAX_RUNTIME_ENTRIES);
              })
              .catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const savedHit = await matchFromCache(SAVED_CACHE, url);
          if (savedHit) return savedHit;
          const runtimeHit = await matchFromCache(RUNTIME_CACHE, url);
          if (runtimeHit) return runtimeHit;
          const shellHit = await matchFromCache(SHELL_CACHE, url);
          if (shellHit) return shellHit;
          const homeHit = await matchFromCache(SHELL_CACHE, new URL('/', self.location.origin));
          return (
            homeHit ||
            new Response(
              '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — Ula</title></head><body style="font-family:sans-serif;padding:2rem;max-width:34rem;margin:auto"><h1>You are offline</h1><p>This page has not been opened or saved offline yet. Return to <a href="/saved/">Saved Places</a> to view offline stops and saved itineraries.</p></body></html>',
              { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
            )
          );
        }),
    );
    return;
  }

  // Static hero WebP images: dedicated small runtime cache ONLY (never precached in SHELL_URLS)
  if (url.pathname.startsWith('/images/hero/')) {
    event.respondWith(
      caches.open(HERO_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) {
          cache.put(req, res.clone()).then(() => trimCache(cache, MAX_HERO_ENTRIES)).catch(() => {});
        }
        return res;
      }),
    );
    return;
  }

  // Static same-origin CSS/JS/SVG/PNG: cache-first then network
  if (
    url.pathname.startsWith('/_astro/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/favicon.svg' ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(SHELL_CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
