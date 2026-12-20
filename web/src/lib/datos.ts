import { useQuery, useQueryClient } from '@tanstack/react-query'
import { leer, guardar } from './almacen'
import { supabase } from './supabase'
import type { Datos } from './tipos'

// La última copia de los datos queda guardada en el celular: las pantallas se dibujan al
// instante con ella y se actualizan cuando llega la respuesta nueva.
const CLAVE = 'datos-v3'

function leerGuardado(): Datos | undefined {
  try {
    return JSON.parse(leer(CLAVE) || 'null') ?? undefined
  } catch {
    return undefined
  }
}

async function traerDatos(): Promise<Datos> {
  const [gimnasios, vias, encadenes] = await Promise.all([
    supabase<Datos['gimnasios']>('/rest/v1/gimnasios?select=*&order=orden'),
    supabase<Datos['vias']>('/rest/v1/vias?select=*&order=creada'),
    supabase<Datos['encadenes']>('/rest/v1/encadenes?select=*&order=fecha'),
  ])
  const datos = { gimnasios, vias, encadenes }
  guardar(CLAVE, JSON.stringify(datos))
  return datos
}

export const CLAVE_DATOS = ['datos'] as const

export function useDatos() {
  return useQuery({
    queryKey: CLAVE_DATOS,
    queryFn: traerDatos,
    initialData: leerGuardado,
    // La copia guardada se muestra, pero se pide la nueva igual.
    initialDataUpdatedAt: 0,
  })
}

/** Para después de escribir: vuelve a pedir los datos. */
export function useRefrescar() {
  const cliente = useQueryClient()
  return () => cliente.invalidateQueries({ queryKey: CLAVE_DATOS })
}
