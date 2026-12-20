// Guarda los archivos de la página para que abra al instante, incluso con mala señal.
// Los datos (Supabase) y las fotos (Supabase) no pasan por acá: siempre van a la red.
// Después de subir cambios, cada celular los ve a partir de la segunda vez que abre la app.
// Si se agrega o se saca un archivo de ARCHIVOS, subí VERSION para borrar lo guardado antes.
const VERSION = 'v3';
const ARCHIVOS = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'config.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' saltea la caché del navegador (GitHub la guarda 10 min) para no mezclar versiones.
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Responde con lo guardado y en paralelo baja la versión nueva para la próxima vez.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // La versión nueva (web/, en /beta/) tiene su propio manejo de caché: no se toca acá.
  if (url.pathname.includes('/beta/')) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const guardado = await cache.match(e.request, { ignoreSearch: true });
      // 'no-cache' pregunta siempre al servidor: así index.html y app.js se actualizan juntos.
      const red = fetch(e.request, { cache: 'no-cache' })
        .then((res) => {
          if (res.ok) cache.put(e.request, res.clone());
          return res;
        })
        .catch(() => guardado);
      if (guardado) {
        e.waitUntil(red);
        return guardado;
      }
      return red;
    })
  );
});
