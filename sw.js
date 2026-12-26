// Guarda o app inteiro no aparelho para abrir sem internet.
const V = 'journal-5fbb4c126f-plano', FILES = ["./", "app.js", "art.js", "fontes.css", "figtree-latin-ext-wght-normal.woff2", "figtree-latin-wght-normal.woff2", "unbounded-latin-ext-wght-normal.woff2", "unbounded-latin-wght-normal.woff2", "180.png", "192.png", "512.png", "manifest.webmanifest", "offline.js", "recap.js", "store.js", "studio.js", "style.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('journal-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
