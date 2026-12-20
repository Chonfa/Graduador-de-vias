import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'

// Pantallas que todavía no se migraron: llevan a la misma pantalla de la app actual.
export function Pendiente() {
  const { pathname } = useLocation()
  return (
    <div className="py-16 text-center">
      <p className="mb-1 font-heading text-2xl font-extrabold uppercase">Todavía no está en la versión nueva</p>
      <p className="mb-6 text-muted-foreground">Mientras tanto, abrila en la app actual.</p>
      <Button asChild size="lg"><a href={`../#${pathname}`}>Abrir en la app actual</a></Button>
    </div>
  )
}
