// Keeps a copy of the page, so that it still opens when GitHub cannot be reached for a moment.
// The newest page is used whenever GitHub answers within 4 seconds.
var PAGE = self.registration.scope, STORE = 'ee-send';
function fresh(ms) {
  return fetch(PAGE, { cache: 'no-cache', signal: AbortSignal.timeout(ms) }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var copy = r.clone();
    return caches.open(STORE).then(function (c) { return c.put(PAGE, copy); }).then(function () { return r; });
  });
}
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(fresh(30000)); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fresh(4000).catch(function () {
    return caches.match(PAGE).then(function (r) { return r || fetch(PAGE); });
  }));
});
