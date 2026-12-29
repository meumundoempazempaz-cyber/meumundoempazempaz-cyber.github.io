const C = 'mpaz-offline-v1';
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(C).then(function (c) {
      return c.addAll(['./', './index.html']);
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copia = r.clone();
      caches.open(C).then(function (c) { c.put(e.request, copia); });
      return r;
    }).catch(function () {
      return caches.match(e.request).then(function (r) {
        return r || caches.match(self.registration.scope + 'index.html');
      });
    })
  );
});
