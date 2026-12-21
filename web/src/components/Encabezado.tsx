import { ChevronDown, Check } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useDatos } from '@/lib/datos'
import { subir } from '@/lib/navegacion'
import { elegirGimnasio, gimnasioActual, gimnasiosActivos, useGimnasioId } from '@/lib/gimnasio'

/** El logo: una presa naranja. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M6 22c-2-6 2-14 9-15 6-1 12 3 11 9-1 5-5 6-8 9-3 3-10 3-12-3z" className="fill-primary" />
      <circle cx="15" cy="15" r="3" fill="#fff" />
    </svg>
  )
}

// El nombre del gimnasio (la última palabra en naranja) y, si hay más de uno, el menú para cambiar.
export function Encabezado() {
  const { data } = useDatos()
  const id = useGimnasioId()
  const g = gimnasioActual(data, id)
  const activos = gimnasiosActivos(data)
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const palabras = (g?.nombre || '').split(' ')
  const ultima = palabras.length > 1 ? palabras.pop() : ''

  const nombre = (
    <span className="font-heading text-xl font-extrabold uppercase tracking-wide">
      {palabras.join(' ')} {ultima && <span className="text-primary">{ultima}</span>}
    </span>
  )

  return (
    <header className="sticky top-0 z-20 bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-2 px-4">
        <Link to="/" aria-label="Inicio" onClick={() => pathname === '/' && subir()} className="-mx-2 grid size-11 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><Logo className="size-7" /></Link>
        {activos.length < 2 ? nombre : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="-ml-1 gap-1 px-2" aria-label="Cambiar de gimnasio">
                {nombre}
                {/* La flecha apunta hacia arriba con el menú abierto. */}
                <ChevronDown className="text-muted-foreground transition-transform duration-200 group-aria-expanded/button:rotate-180" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-56">
              <DropdownMenuLabel>Gimnasio</DropdownMenuLabel>
              {activos.map((x) => (
                // Cambiar de gimnasio siempre lleva a su lista de vías.
                <DropdownMenuItem key={x.id} onSelect={() => { elegirGimnasio(x.id); navegar('/') }}>
                  <div className="flex flex-col">
                    <span className="font-medium">{x.nombre}</span>
                    <span className="text-xs text-muted-foreground">{x.tipo === 'boulder' ? 'Boulder' : 'Vías con cuerda'}</span>
                  </div>
                  {x.id === g?.id && <Check className="ml-auto" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  )
}
