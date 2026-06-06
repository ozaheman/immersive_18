// Self-unregistering service worker
// This file exists solely to clear any previously registered stale service workers.
// Once activated, it unregisters itself so no further FetchEvent errors occur.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.registration.unregister().then(() => {
      console.log('[SW] Stale service worker unregistered successfully.');
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Pass through all fetch requests to the network
  event.respondWith(fetch(event.request));
});
