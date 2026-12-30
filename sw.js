/* Service worker de la app Música: permite instalarla, abrirla sin conexión y recibir vídeos compartidos. */
const CACHE = 'musica-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* primero internet (siempre la última versión); si no hay conexión, la copia guardada */
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok){ const copy = r.clone(); caches.open(CACHE).then(c => c.put(u.pathname, copy)).catch(() => {}); }
      return r;
    }).catch(() => caches.match(u.pathname).then(r => r || caches.match('./index.html')))
  );
});
