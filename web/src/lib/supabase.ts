// Pedidos a la API REST de Supabase. La clave "publishable" es pública a propósito:
// lo que se puede leer o escribir lo deciden las reglas de la base, no la clave.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY as string

/** Devuelve el token de la sesión (si hay cuenta). Lo configura el módulo de cuentas. */
let obtenerToken: () => Promise<string | null> = async () => null
export function usarToken(fn: () => Promise<string | null>) {
  obtenerToken = fn
}

export async function supabase<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  // Con cuenta se manda también el token: la base lo usa para saber quién es (auth.uid()).
  const token = await obtenerToken()
  // fetch solo falla si no hubo conexión, y su mensaje viene en inglés («Failed to fetch»).
  const res = await fetch(`${SUPABASE_URL}${ruta}`, {
    ...opciones,
    headers: {
      apikey: SUPABASE_KEY,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opciones.headers,
    },
  }).catch(() => { throw new Error('No hay conexión. Revisá la señal y probá de nuevo.') })
  const texto = await res.text()
  const data = texto ? JSON.parse(texto) : null
  if (!res.ok) throw new Error(data?.message || data?.error || `Error ${res.status}`)
  return data as T
}

/** Las escrituras van por las funciones de la base, que validan los datos. */
export function rpc<T = void>(funcion: string, parametros: Record<string, unknown>) {
  return supabase<T>(`/rest/v1/rpc/${funcion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parametros),
  })
}

/** Las fotos están en Storage ("fotos/xxx.jpg"), con una copia chica ("fotos/xxx-chica.jpg") para la lista. */
export function urlFoto(foto: string, ancho = 1280) {
  const archivo = ancho <= 640 ? foto.replace(/\.jpg$/, '-chica.jpg') : foto
  return `${SUPABASE_URL}/storage/v1/object/public/${archivo}`
}
