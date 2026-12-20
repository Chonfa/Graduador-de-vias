// Cuentas con Google (opcionales). La sesión la maneja supabase-js, que se baja aparte al arrancar
// para no frenar la primera pantalla. Comparte la sesión con la app anterior (mismo sitio).
import { useSyncExternalStore } from 'react'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_URL, rpc, supabase, usarToken } from './supabase'

export interface EstadoCuenta {
  /** Ya se sabe si hay sesión o no. */
  listo: boolean
  sesion: Session | null
  /** El nombre con el que opina; null si todavía no lo eligió. */
  perfil: { nombre: string } | null
  /** Mis proyectos: id de la vía → desde cuándo. Son privados, no van en la caché. */
  proyectos: Map<string, string>
  /** Gimnasios de los que la cuenta es administradora. */
  adminDe: Set<string>
}

let estado: EstadoCuenta = { listo: false, sesion: null, perfil: null, proyectos: new Map(), adminDe: new Set() }
const avisar = new Set<() => void>()
function cambiar(cambios: Partial<EstadoCuenta>) {
  estado = { ...estado, ...cambios }
  avisar.forEach((f) => f())
}
export const useCuenta = () => useSyncExternalStore((f) => (avisar.add(f), () => avisar.delete(f)), () => estado)
export const cuentaActual = () => estado

let cliente: SupabaseClient | null = null
let iniciar: Promise<void> | null = null
// Se resuelve apenas se sabe si hay sesión (antes de leer el perfil, que ya usa el token).
let avisarSesion = () => {}
const sesionLista = new Promise<void>((listo) => (avisarSesion = listo))

// Los pedidos esperan a saber si hay sesión, para mandar el token cuando corresponde.
usarToken(async () => {
  if (iniciar) await sesionLista
  return estado.sesion?.access_token || null
})

async function cargarDeLaCuenta() {
  if (!estado.sesion) return cambiar({ perfil: null, proyectos: new Map(), adminDe: new Set() })
  // Si algo falla, la app sigue andando sin eso.
  const [perfiles, proyectos, admins] = await Promise.all([
    supabase<{ nombre: string }[]>('/rest/v1/perfiles?select=nombre').catch(() => []),
    supabase<{ via_id: string; creado: string }[]>('/rest/v1/proyectos?select=via_id,creado').catch(() => []),
    supabase<{ gimnasio_id: string }[]>('/rest/v1/admins?select=gimnasio_id').catch(() => []),
  ])
  cambiar({
    perfil: perfiles[0] || null,
    proyectos: new Map(proyectos.map((p) => [p.via_id, p.creado])),
    adminDe: new Set(admins.map((a) => a.gimnasio_id)),
  })
}

/** Arranca las cuentas. Devuelve a dónde ir si se vuelve del login de Google por redirección. */
export function iniciarCuentas() {
  iniciar ||= (async () => {
    try {
      const { createClient } = await import('@supabase/supabase-js')
      cliente = createClient(SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY, {
        auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
      })
      // Al volver de Google la URL trae ?code=…: la librería lo canjea por la sesión.
      const volviendo = new URLSearchParams(location.search).has('code')
      const sesion = (await cliente.auth.getSession()).data.session
      if (volviendo) {
        const destino = sessionStorage.getItem('volver-a') || '#/'
        sessionStorage.removeItem('volver-a')
        history.replaceState(null, '', location.pathname + destino)
      }
      estado = { ...estado, sesion }
      avisarSesion()
      await cargarDeLaCuenta()
      // Recién entrado y sin nombre elegido: a elegirlo.
      if (volviendo && sesion && !estado.perfil) location.hash = '#/cuenta'
      cliente.auth.onAuthStateChange((_evento, nueva) => {
        const cambio = (nueva?.user.id || null) !== (estado.sesion?.user.id || null)
        estado = { ...estado, sesion: nueva }
        if (cambio) cargarDeLaCuenta()
        else avisar.forEach((f) => f())
      })
    } catch (err) {
      console.error('No se pudo iniciar el login', err)
      cliente = null
    }
    avisarSesion()
    cambiar({ listo: true })
  })()
  return iniciar
}

/** Login por redirección (si el botón de Google no carga). */
export async function entrarConRedireccion() {
  if (!cliente) throw new Error('Las cuentas todavía no están activadas.')
  sessionStorage.setItem('volver-a', location.hash || '#/')
  const { error } = await cliente.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })
  if (error) throw error
}

let scriptGoogle: Promise<void> | null = null
function cargarScriptGoogle() {
  scriptGoogle ||= new Promise<void>((listo, fallo) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.onload = () => listo()
    s.onerror = () => {
      scriptGoogle = null
      fallo(new Error('No se pudo cargar el login de Google'))
    }
    document.head.append(s)
  })
  return scriptGoogle
}

// Google firma un token con el usuario y Supabase lo canjea por la sesión. El nonce evita que
// alguien reuse un token ajeno: a Google va su hash y a Supabase el original.
export async function botonGoogle(contenedor: HTMLElement, alFallar: (e: Error) => void) {
  await iniciar
  if (!cliente) throw new Error('Las cuentas todavía no están activadas.')
  await cargarScriptGoogle()
  const nonce = crypto.randomUUID()
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))
  const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
  const google = (window as unknown as { google: GoogleId }).google
  google.accounts.id.initialize({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    nonce: hash,
    callback: async ({ credential }) => {
      const { error } = await cliente!.auth.signInWithIdToken({ provider: 'google', token: credential, nonce })
      if (error) alFallar(error)
    },
  })
  google.accounts.id.renderButton(contenedor, {
    theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'filled_black' : 'outline', size: 'large', shape: 'pill',
    text: 'continue_with', locale: 'es', width: Math.min(400, contenedor.clientWidth || 300),
  })
}
interface GoogleId {
  accounts: { id: {
    initialize(o: { client_id: string; nonce: string; callback: (r: { credential: string }) => void }): void
    renderButton(el: HTMLElement, o: Record<string, unknown>): void
  } }
}

export async function salir() {
  await cliente?.auth.signOut()
  cambiar({ sesion: null, perfil: null, proyectos: new Map(), adminDe: new Set() })
}

export async function guardarPerfil(nombre: string) {
  await rpc('guardar_perfil', { nombre })
  await cargarDeLaCuenta()
}

// Optimista: cambia en el momento y, si la base falla, vuelve a como estaba.
export async function proyectar(viaId: string, si: boolean) {
  const antes = estado.proyectos
  const proyectos = new Map(antes)
  if (si) proyectos.set(viaId, new Date().toISOString())
  else proyectos.delete(viaId)
  cambiar({ proyectos })
  try {
    await rpc('proyectar', { via_id: viaId, si })
  } catch (err) {
    cambiar({ proyectos: antes })
    throw err
  }
}

/** Al encadenar, la base saca la vía de los proyectos: acá también. */
export function sacarProyecto(viaId: string) {
  if (!estado.proyectos.has(viaId)) return
  const proyectos = new Map(estado.proyectos)
  proyectos.delete(viaId)
  cambiar({ proyectos })
}
