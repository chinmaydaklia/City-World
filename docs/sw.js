const NAME = 'city-world-aa746478810b';
const FILES = ["./","./assets/index-DDctr4rB.css","./assets/index-qcLuYK2R.js","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('city-world-') && n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const stored = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? caches.match('./'));
  // The page itself comes from the network when there is one, so updates show up; everything else is stored.
  if (e.request.mode === 'navigate') e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 3000))]).then((r) => (r.ok ? r : stored()), stored));
  else e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? fetch(e.request)));
});
