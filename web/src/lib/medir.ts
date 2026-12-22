import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { tituloVia } from './grados'
import type { Datos, Gimnasio } from './tipos'

// Cuánta gente usa la app y qué hace, en Umami (cloud.umami.is). Sin cookies ni nada guardado en el celular.
// A propósito no se carga su script: mandaría la dirección completa (que al volver de Google trae el código
// del login) y correría código ajeno al lado de la sesión. Acá sale solo lo que está escrito en este archivo:
// nunca nombres de personas, mails ni comentarios. Lo que se mide está contado en privacidad.html.
const SITIO = 'e5011c3c-8c77-4835-8a66-c4f71823b941' // es público
const DESTINO = 'https://gateway.umami.is/api/send'
const activo = location.hostname === 'chonfa.github.io' // en desarrollo y en las pruebas no se mide

type Accion = 'Empezó a opinar' | 'Envió su opinión' | 'Compartió' | 'Agregó un proyecto'

let pantalla = { url: '/', title: '' }
let visita: string | undefined // lo devuelve Umami para no recalcular la visita en cada envío; se pierde al cerrar

function enviar(extra: Record<string, unknown>) {
  if (!activo) return
  fetch(DESTINO, {
    method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json', ...(visita && { 'x-umami-cache': visita }) },
    body: JSON.stringify({ type: 'event', payload: {
      website: SITIO, hostname: location.hostname, language: navigator.language, screen: `${screen.width}x${screen.height}`,
      ...pantalla, ...extra,
    } }),
  }).then((r) => r.json()).then((r) => { visita = r?.cache }).catch(() => {}) // sin señal o bloqueado: no importa
}

/** Anota una acción, con el gimnasio y si tiene cuenta (no cuál). */
export function medir(accion: Accion, gimnasio: string | undefined, conCuenta: boolean) {
  enviar({ name: accion, data: { gimnasio: gimnasio || '', cuenta: conCuenta ? 'sí' : 'no' } })
}

// De dónde vino, solo para la primera pantalla: el QR del cartel, un link compartido desde la app, un link con
// ?utm_source=… o la página anterior (solo su dominio). Al volver del login no se vino de ningún lado.
const parametros = new URLSearchParams(location.search)
const volviendo = parametros.has('code')
let origen: string | null = volviendo ? null
  : parametros.get('utm_source') || ( // primero: un link propio puede llevar al mismo lugar que el cartel
    location.hash.startsWith('#/gimnasio/') ? 'cartel'
    : /[?&]de=compartir\b/.test(location.hash) ? 'compartido' : null)
let desde = ''
try {
  const u = new URL(document.referrer)
  if (!volviendo && u.origin !== location.origin) desde = u.origin
} catch { /* sin página anterior */ }

const SECCIONES: Record<string, string> = { '/': 'lista', '/cuenta': 'mi-escalada', '/nueva': 'cargar', '/sugerencias': 'sugerencias' }

/** Anota cada pantalla que se ve, como /<gimnasio>/<pantalla>. */
export function useMedirPantallas(datos: Datos | undefined, g: Gimnasio | undefined) {
  const { pathname } = useLocation()
  const [, , id, editar] = pathname.startsWith('/via/') ? pathname.split('/') : []
  const via = id ? datos?.vias.find((v) => v.id === decodeURIComponent(id)) : undefined
  const suGimnasio = via ? datos?.gimnasios.find((x) => x.id === via.gimnasio_id) : g
  const nombre = via ? (editar ? 'editar' : `via/${via.id}`) : SECCIONES[pathname]
  const url = suGimnasio && nombre ? `/${suGimnasio.id}/${nombre}` : ''
  const title = via ? tituloVia(via, suGimnasio) : nombre
  useEffect(() => {
    if (!url) return
    // La espera junta los pasos intermedios (por ejemplo, cambiar de gimnasio y volver a la lista).
    const espera = setTimeout(() => {
      if (pantalla.url === url) return
      pantalla = { url, title }
      enviar({ url: origen ? `${url}?utm_source=${encodeURIComponent(origen.slice(0, 50))}` : url, ...(desde && { referrer: desde }) })
      origen = null
      desde = ''
    }, 300)
    return () => clearTimeout(espera)
  }, [url, title])
}
