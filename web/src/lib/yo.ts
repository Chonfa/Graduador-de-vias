import { leer } from './almacen'
import { normalizar } from './textos'
import type { Encadene } from './tipos'

// Quién es la persona en este celular. Sin cuenta, por el nombre que usó al opinar
// (misma clave que la app anterior). TODO (fase de cuentas): con cuenta, por usuario_id.
export const nombreGuardado = () => leer('escalador')

/** Una opinión es "mía" si la hice con el nombre que usé en este celular. */
export function esMio(e: Encadene, nombre = nombreGuardado()) {
  return !e.usuario_id && !!nombre && normalizar(e.escalador) === normalizar(nombre)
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
