import { useCuenta } from './cuenta'
import type { Gimnasio } from './tipos'

// Algunos gimnasios (config.carga = 'admins') solo dejan cargar y desmontar a sus administradores.
// La base lo vuelve a chequear: esto es solo para no mostrar botones que no van a andar.
export function usePuedeCargar(g?: Gimnasio) {
  const { adminDe } = useCuenta()
  return !!g && (g.config?.carga !== 'admins' || adminDe.has(g.id))
}

/** Editar lo ya cargado es solo de los administradores del gimnasio, aunque cargar pueda cualquiera. */
export function useEsAdmin(g?: Gimnasio) {
  const { adminDe } = useCuenta()
  return !!g && adminDe.has(g.id)
}
