import { guardar, leer } from './almacen'
import { normalizar } from './textos'
import { useCuenta } from './cuenta'
import type { Encadene } from './tipos'

// Quién es la persona en este celular: con cuenta, por usuario_id; sin cuenta, por el nombre
// que usó al opinar (misma clave que la app anterior).
export const nombreGuardado = () => leer('escalador')

// Lo que se opina sin cuenta queda atado a este celular con una clave al azar, que se crea sola.
let clave: string | null = null
export function claveCelular() {
  clave ||= leer('clave-celular')
  if (!clave) guardar('clave-celular', (clave = crypto.randomUUID()))
  return clave
}

/** Ids de opiniones anotados en este celular. */
function anotadas(donde: string) {
  let ids: Set<string>
  try {
    ids = new Set(JSON.parse(leer(donde) || '[]'))
  } catch {
    ids = new Set()
  }
  return { ids, anotar: (id: string) => guardar(donde, JSON.stringify([...ids.add(id)])) }
}
/** Las que se hicieron desde acá. */
export const propias = anotadas('opiniones-propias')
/** Las que tienen el mismo nombre, pero dijo que no son suyas. */
export const ajenas = anotadas('opiniones-ajenas')

export interface Quien { usuarioId: string | null; nombre: string | null; propias?: Set<string>; ajenas?: Set<string> }

/** Una opinión es "mía" si la hice con mi cuenta o, sin cuenta, desde este celular.
 *  Las de antes de las claves no se sabe de quién son: se reconocen por el nombre. */
export function esMio(e: Encadene, q: Quien) {
  if (q.usuarioId) return e.usuario_id === q.usuarioId
  if (e.usuario_id) return false
  if (q.propias?.has(e.id)) return true
  return !e.con_clave && !q.ajenas?.has(e.id) && !!q.nombre && normalizar(e.escalador) === normalizar(q.nombre)
}

export function useQuien(): Quien {
  const { sesion } = useCuenta()
  return { usuarioId: sesion?.user.id || null, nombre: nombreGuardado(), propias: propias.ids, ajenas: ajenas.ids }
}

export function iniciales(nombre: string) {
  return nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')
}

/** Color estable por persona para el avatar. */
export function tono(nombre: string) {
  let h = 0
  for (const c of normalizar(nombre)) h = (h * 31 + c.charCodeAt(0)) % 360
  return h
}
