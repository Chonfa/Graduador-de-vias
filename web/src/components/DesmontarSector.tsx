import { useState } from 'react'
import { Archive } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useRefrescar } from '@/lib/datos'
import { useEsAdmin } from '@/lib/permisos'
import { rpc } from '@/lib/supabase'
import { plural, t } from '@/lib/textos'
import type { Gimnasio, Via } from '@/lib/tipos'

/**
 * Desmontar de una vez todo lo activo de un sector. Solo admins, en los gimnasios que lo tienen habilitado
 * (la base lo vuelve a chequear). Se manda un solo pedido: se desmontan todas o ninguna.
 */
export function DesmontarSector({ g, sector, activas, visibles }: { g: Gimnasio; sector: string; activas: Via[]; visibles: number }) {
  const refrescar = useRefrescar()
  const esAdmin = useEsAdmin(g)
  const [abierto, setAbierto] = useState(false)
  // Las que había al abrir: lo que se confirma es lo que se manda, aunque la lista se actualice atrás.
  const [ids, setIds] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  if (!esAdmin || !g.config?.desmontar_sector || (!activas.length && !abierto)) return null

  const cantidad = plural(ids.length, t('via', g), t('vias', g))
  const s = ids.length === 1 ? '' : 's'
  const cambiar = (activa: boolean) => rpc('cambiar_activa_sector', { gimnasio: g.id, sector, via_ids: ids, activa })
  // Ya está guardado: si falla la actualización, no es un error de desmontar.
  const actualizar = () => Promise.resolve(refrescar()).catch(() => {})

  async function deshacer() {
    try {
      await cambiar(true)
      await actualizar()
      toast.success(`${sector}: ${cantidad} ${t('activadaN', g)}${s} de nuevo`)
    } catch (err) {
      toast.error((err as Error).message, { duration: 10000, action: { label: 'Reintentar', onClick: deshacer } })
    }
  }

  async function desmontar() {
    setError('')
    setEnviando(true)
    try {
      await cambiar(false)
    } catch (err) {
      setError((err as Error).message)
      setEnviando(false)
      return void actualizar()
    }
    await actualizar()
    setEnviando(false)
    setAbierto(false)
    toast.success(`${sector}: ${cantidad} ${t('desmontadaN', g)}${s}`, {
      duration: 10000, action: { label: 'Deshacer', onClick: deshacer },
    })
  }

  return (
    <>
      <Button variant="ghost" className="mb-2 w-full text-muted-foreground"
        onClick={() => { setIds(activas.map((v) => v.id)); setError(''); setAbierto(true) }}>
        <Archive />Desmontar todo el sector
      </Button>
      <Dialog open={abierto} onOpenChange={(x) => !enviando && setAbierto(x)}>
        <DialogContent showCloseButton={false} className="max-w-[calc(100%-1.5rem)] gap-3 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl leading-none font-extrabold uppercase">¿Desmontar {sector}?</DialogTitle>
            <DialogDescription>
              Vas a desmontar <b className="font-semibold text-foreground">{cantidad}</b> de {sector}, en {g.nombre}
              {visibles < ids.length && ' (todo el sector, también lo que ahora no ves por los filtros)'}. Las opiniones se conservan.
            </DialogDescription>
          </DialogHeader>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter className="flex-row gap-2">
            <Button variant="secondary" className="flex-1" disabled={enviando} onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button variant="outline" className="flex-1" cargando={enviando && 'Guardando…'} onClick={desmontar}>Sí, desmontar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
