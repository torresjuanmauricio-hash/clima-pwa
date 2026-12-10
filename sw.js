// Nombre de la caché. Cámbialo (clima-v2, clima-v3...) si quieres forzar una actualización.
const CACHE = 'clima-v1';

// Archivos de la app que se guardan en el dispositivo
const FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

// Al instalar: guarda los archivos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())
  );
});

// Al activar: borra cachés viejas
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Al pedir un archivo: primero internet, y si falla, la caché
self.addEventListener('fetch', event => {

  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Las llamadas a Open-Meteo (otro dominio) no se tocan.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))
      )
  );
});
