// Service worker: maakt de app volledig offline bruikbaar.
// Bij elke nieuwe versie van de app: verhoog CACHE_VERSION.
// Leergegevens staan in IndexedDB en worden door de service worker NOOIT aangeraakt.

const CACHE_VERSION = 'v1.0.0';
const CACHE = `mon-francais-${CACHE_VERSION}`;

const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/answer.js',
  './js/backup.js',
  './js/csv.js',
  './js/db.js',
  './js/fsrs.js',
  './js/session.js',
  './js/store.js',
  './js/data/seed.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' zodat we nooit een verouderde kopie uit de browsercache opslaan.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mon-francais-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Altijd de app-schil uit de cache: start direct, ook zonder internet.
    event.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => cached || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    })),
  );
});
