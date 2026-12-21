import { Link } from 'react-router'
import { Aviso } from '@/components/Aviso'
import { Button } from '@/components/ui/button'

export function NoEncontrada() {
  return <Aviso titulo="Página no encontrada" accion={<Button asChild><Link to="/">Ir al inicio</Link></Button>} />
}
