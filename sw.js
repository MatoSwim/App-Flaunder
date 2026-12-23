/* Guarda la app para que abra sin internet y recibe las notificaciones. Los datos van aparte (Apps Script). */
const VERSION = 'flaunder-v6';
const ARCHIVOS = ['./', 'index.html', 'css/styles.css?v=6', 'js/config.js?v=6', 'js/logo.js?v=6', 'js/app.js?v=6', 'js/nube.js?v=6', 'js/aviso.js?v=6', 'aviso.html',
  'vendor/jspdf.umd.min.js', 'vendor/exceljs.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png', 'icons/icon-32.png'];

/* notificaciones: solo si ya se configuró Firebase en js/config.js */
try {
  importScripts('js/config.js?v=6');
  if (self.FIREBASE && self.FIREBASE.apiKey) {
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
    firebase.initializeApp(self.FIREBASE);
    firebase.messaging();
  }
} catch (e) { /* sin internet o sin configurar: la app sigue funcionando */ }

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // primero internet (para recibir actualizaciones); si no hay, lo guardado
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const copia = res.clone(); caches.open(VERSION).then(c => c.put(r, copia)); return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
