self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('fish-farm-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/manifest.json',
        '/store_icon.png'
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});