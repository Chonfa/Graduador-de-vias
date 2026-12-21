import { Button } from '@/components/ui/button'
import { Logo } from '@/components/Encabezado'

/** Lo que se muestra cuando no hay nada para ver (vacío, sin conexión, no encontrado): igual en toda la app. */
export function Aviso({ titulo, children, accion }: { titulo: string; children?: React.ReactNode; accion?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <Logo className="mb-4 size-14 opacity-30" />
      <p className="font-heading text-2xl leading-tight font-extrabold uppercase">{titulo}</p>
      {children && <p className="mt-1.5 text-sm text-muted-foreground">{children}</p>}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  )
}

export function SinConexion({ alReintentar }: { alReintentar: () => void }) {
  return (
    <Aviso titulo="No pudimos cargar los datos" accion={<Button onClick={alReintentar}>Reintentar</Button>}>
      Revisá la señal y probá de nuevo.
    </Aviso>
  )
}
