const CACHE_NAME = 'xiaodongzi-ai-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting(); // Force the waiting service worker to become the active service worker
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Try to cache core assets, but don't fail if some missing
      return cache.addAll(URLS_TO_CACHE).catch(err => console.warn('Cache addAll failed', err));
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Network first strategy for API and dynamic content
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone response to cache it if valid
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        // Optional: Cache successful GET requests
        // const responseToCache = response.clone();
        // caches.open(CACHE_NAME).then((cache) => {
        //   cache.put(event.request, responseToCache);
        // });
        return response;
      })
      .catch(() => {
        // Fallback to cache if network fails
        return caches.match(event.request);
      })
  );
});