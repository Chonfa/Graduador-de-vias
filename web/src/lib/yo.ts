import { leer } from './almacen'
import { normalizar } from './textos'
import { useCuenta } from './cuenta'
import type { Encadene } from './tipos'

// Quién es la persona en este celular: con cuenta, por usuario_id; sin cuenta, por el nombre
// que usó al opinar (misma clave que la app anterior).
export const nombreGuardado = () => leer('escalador')

export interface Quien { usuarioId: string | null; nombre: string | null }

/** Una opinión es "mía" si la hice con mi cuenta o, sin cuenta, con el nombre que usé en este celular. */
export function esMio(e: Encadene, q: Quien) {
  if (q.usuarioId) return e.usuario_id === q.usuarioId
  return !e.usuario_id && !!q.nombre && normalizar(e.escalador) === normalizar(q.nombre)
}

export function useQuien(): Quien {
  const { sesion } = useCuenta()
  return { usuarioId: sesion?.user.id || null, nombre: nombreGuardado() }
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
