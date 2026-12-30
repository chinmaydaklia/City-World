// Writes the offline worker, listing every file of the web build.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = 'docs', files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f !== 'sw.js' && !f.startsWith('.')) files.push(p); } };
walk(root);
const hash = createHash('sha256');
for (const f of files.sort()) hash.update(f).update(readFileSync(f));
const list = ['./', ...files.map((f) => `./${relative(root, f).replaceAll('\\', '/')}`)];
writeFileSync(join(root, 'sw.js'), `const NAME = 'city-world-${hash.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(list)};
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('city-world-') && n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const stored = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? caches.match('./'));
  // The page itself comes from the network when there is one, so updates show up; everything else is stored.
  if (e.request.mode === 'navigate') e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 3000))]).then((r) => (r.ok ? r : stored()), stored));
  else e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? fetch(e.request)));
});
`);
console.log(`sw.js covers ${list.length} files`);
