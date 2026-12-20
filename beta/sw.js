// Reemplaza al service worker de la versión de prueba (/beta/): se da de baja, borra lo que había
// guardado y manda a quien la tenga abierta (o instalada) a la app de siempre.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.includes('/beta/')) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate('../');
  })());
});
