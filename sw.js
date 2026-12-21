// Service worker: l'app si apre anche senza campo e si aggiorna da sola
const CACHE = 'mdb-v2';
const SHELL = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'icons/icon-192.png',
  'js/app.js', 'js/config.js', 'js/data.js', 'js/db.js', 'js/demo.js', 'js/router.js', 'js/store.js', 'js/ui.js', 'js/util.js',
  'js/views/soci.js', 'js/views/planning.js', 'js/views/aziende.js', 'js/views/compito.js', 'js/views/altro.js', 'js/views/preventivi.js', 'js/views/dipendente.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata se manca il campo
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '#/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) { c.navigate ? c.navigate(c.url.split('#')[0] + url) : null; return c.focus(); } }
    return self.clients.openWindow('./' + url);
  }));
});
