import { useSyncExternalStore } from 'react'
import { leer, guardar } from './almacen'
import { cambiarFiltros } from './filtros'
import type { Datos, Gimnasio } from './tipos'

// El gimnasio elegido se recuerda en este celular (misma clave que la app anterior).
let elegido = leer('gimnasio') || 'v11'
const avisar = new Set<() => void>()

export function elegirGimnasio(id: string) {
  if (id === elegido) return
  elegido = id
  guardar('gimnasio', id)
  // Las dificultades y los sectores son de cada gimnasio: al cambiar, se borran.
  cambiarFiltros({ grados: [], sector: '' })
  avisar.forEach((f) => f())
}

export function useGimnasioId() {
  return useSyncExternalStore(
    (f) => (avisar.add(f), () => avisar.delete(f)),
    () => elegido,
  )
}

export const gimnasiosActivos = (d?: Datos) => (d?.gimnasios || []).filter((g) => g.activo)

/** El gimnasio elegido; si ya no existe, el primero activo. */
export function gimnasioActual(d: Datos | undefined, id: string): Gimnasio | undefined {
  return d?.gimnasios.find((g) => g.id === id) || gimnasiosActivos(d)[0]
}

export const esBoulder = (g?: Gimnasio) => g?.tipo === 'boulder'
