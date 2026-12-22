/* Guarda la app para que abra sin internet. Los datos van aparte (Apps Script). */
const VERSION = 'flaunder-v1';
const ARCHIVOS = ['./', 'index.html', 'css/styles.css?v=1', 'js/config.js?v=1', 'js/logo.js?v=1', 'js/app.js?v=1', 'js/nube.js?v=1',
  'vendor/jspdf.umd.min.js', 'vendor/exceljs.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png', 'icons/icon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // primero internet (para recibir actualizaciones); si no hay, lo guardado
  e.respondWith(fetch(r).then(res => { const copia = res.clone(); caches.open(VERSION).then(c => c.put(r, copia)); return res; })
    .catch(() => caches.match(r, { ignoreSearch: false }).then(m => m || caches.match('index.html'))));
});
