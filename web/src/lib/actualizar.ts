import { registerSW } from 'virtual:pwa-register'
import { toast } from 'sonner'

// Registra el service worker. Cuando hay una versión nueva se avisa con un botón para pasar a
// ella al toque (sin «cerrá y volvé a abrir»). No se recarga sola para no cortar un formulario a medias.
export function iniciarActualizaciones() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return
  const actualizar = registerSW({
    onNeedRefresh() {
      toast('Hay una versión nueva de la app', {
        duration: Infinity,
        action: { label: 'Actualizar', onClick: () => actualizar(true) },
      })
    },
    onRegisteredSW(_url, registro) {
      // Al volver a la app (estaba en segundo plano) se fija si hay versión nueva.
      if (registro) document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && registro.update())
    },
  })
}
