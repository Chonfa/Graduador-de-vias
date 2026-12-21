import { ChartColumn, Mountain, Plus } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { useDatos } from '@/lib/datos'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { subir } from '@/lib/navegacion'
import { t } from '@/lib/textos'
import { usePuedeCargar } from '@/lib/permisos'

// Barra de secciones abajo. «Cargar» no aparece si el gimnasio solo deja cargar a sus admins,
// ni estando ya en la pantalla de cargar.
export function NavAbajo() {
  const { data } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  const { pathname } = useLocation()
  const puedeCargar = usePuedeCargar(g)
  const enLista = pathname === '/' || pathname.startsWith('/via/')
  const enCuenta = pathname.startsWith('/cuenta') || pathname.startsWith('/sugerencias')

  const item = 'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground'
  return (
    <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-2xl">
        <NavLink to="/" onClick={() => pathname === '/' && subir()} className={cn(item, enLista && 'text-foreground')} aria-current={enLista ? 'page' : undefined}>
          <Mountain className={cn('size-5', enLista && 'text-primary')} />{t('navVias', g)}
        </NavLink>
        {puedeCargar && pathname !== '/nueva' && (
          <NavLink to="/nueva" className={item} aria-label={t('cargar', g)}>
            <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/30 transition active:translate-y-px active:brightness-95">
              <Plus className="size-5" />
            </span>
            <span className="sr-only">Cargar</span>
          </NavLink>
        )}
        <NavLink to="/cuenta" onClick={() => pathname === '/cuenta' && subir()} className={cn(item, enCuenta && 'text-foreground')} aria-current={enCuenta ? 'page' : undefined}>
          <ChartColumn className={cn('size-5', enCuenta && 'text-primary')} />Mi escalada
        </NavLink>
      </div>
    </nav>
  )
}
