import { useSyncExternalStore } from 'react'
import { leer, guardar } from './almacen'
import type { Orden } from './grados'

// Filtros de la lista: se mantienen al ir y volver de una vía (no se guardan al cerrar la app,
// salvo el orden, que se recuerda en el celular con la misma clave que la app anterior, y la vista).
export type Vista = 'lista' | 'galeria'

export interface Filtros {
  sector: string
  /** Dificultades elegidas (varias). Vacío = todas. */
  grados: string[]
  desmontadas: boolean
  sinEncadenar: boolean
  proyectos: boolean
  orden: Orden
  /** Cómo se muestran: en filas (lista) o en cuadrícula con fotos grandes (galería). No cambia los resultados. */
  vista: Vista
}

const ordenGuardado = leer('orden')
let estado: Filtros = {
  sector: '', grados: [], desmontadas: false, sinEncadenar: false, proyectos: false,
  vista: leer('vista') === 'galeria' ? 'galeria' : 'lista',
  orden: (['nuevas', 'viejas', 'encadenadas', 'puntaje'] as const).find((o) => o === ordenGuardado) || 'nuevas',
}
const avisar = new Set<() => void>()

export function cambiarFiltros(cambios: Partial<Filtros>) {
  estado = { ...estado, ...cambios }
  if (cambios.orden) guardar('orden', cambios.orden)
  if (cambios.vista) guardar('vista', cambios.vista)
  avisar.forEach((f) => f())
}

export function useFiltros() {
  return useSyncExternalStore((f) => (avisar.add(f), () => avisar.delete(f)), () => estado)
}
