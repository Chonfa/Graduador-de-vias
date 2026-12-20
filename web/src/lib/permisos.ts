import type { Gimnasio } from './tipos'

// Algunos gimnasios (config.carga = 'admins') solo dejan cargar y desmontar a sus administradores.
// La base lo vuelve a chequear: esto es solo para no mostrar botones que no van a andar.
// TODO (fase de cuentas): leer de qué gimnasios es admin la cuenta (tabla admins).
const adminDe = new Set<string>()

export function usePuedeCargar(g?: Gimnasio) {
  return !!g && (g.config?.carga !== 'admins' || adminDe.has(g.id))
}
