import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NoEncontrada() {
  return (
    <div className="py-16 text-center">
      <p className="mb-6 font-heading text-2xl font-extrabold uppercase">Página no encontrada</p>
      <Button asChild size="lg"><Link to="/">Ir al inicio</Link></Button>
    </div>
  )
}
