import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'

// Las secciones de la barra de abajo recuerdan por dónde iban; el resto de las pantallas abre desde arriba.
const SECCIONES = ['/', '/cuenta']

/** Al ir y volver de una vía, la lista y «Mi escalada» quedan donde estaban. Al cambiar de gimnasio, se empieza de nuevo. */
export function useRecordarPosicion(pathname: string, gimnasio: string) {
  const posiciones = useRef(new Map<string, number>())
  const actual = useRef({ pathname, gimnasio })
  useLayoutEffect(() => {
    // Al abrir o recargar la app, de la posición se ocupa el navegador.
    const antes = actual.current
    if (antes.pathname === pathname && antes.gimnasio === gimnasio) return
    if (antes.gimnasio !== gimnasio) posiciones.current.clear()
    actual.current = { pathname, gimnasio }
    window.scrollTo(0, (SECCIONES.includes(pathname) && posiciones.current.get(pathname)) || 0)
  }, [pathname, gimnasio])
  useLayoutEffect(() => {
    const anotar = () => { posiciones.current.set(actual.current.pathname, window.scrollY) }
    window.addEventListener('scroll', anotar, { passive: true })
    return () => window.removeEventListener('scroll', anotar)
  }, [])
}

/** Para los links «Volver»: va a la pantalla anterior o, si se entró por un link directo, a la indicada. */
export function useVolver(porDefecto = '/') {
  const navegar = useNavigate()
  // React Router numera las pantallas visitadas: 0 (o nada) es la primera.
  const volver = () => { if (window.history.state?.idx > 0) navegar(-1); else navegar(porDefecto, { replace: true }) }
  return { volver, link: { to: porDefecto, onClick: (e: MouseEvent) => { e.preventDefault(); volver() } } }
}

/** Tocar la sección en la que ya se está sube al principio. */
export const subir = () => window.scrollTo({ top: 0, behavior: 'smooth' })
