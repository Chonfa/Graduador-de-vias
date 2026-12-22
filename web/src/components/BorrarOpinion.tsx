import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useRefrescar } from '@/lib/datos'
import { rpc } from '@/lib/supabase'
import { claveCelular } from '@/lib/yo'
import type { Encadene } from '@/lib/tipos'

/** Borrar la opinión propia. No se puede deshacer, así que pregunta antes. */
export function BorrarOpinion({ e, alBorrar }: { e: Encadene; alBorrar: () => void }) {
  const refrescar = useRefrescar()
  const [abierto, setAbierto] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState('')

  async function borrar() {
    setError('')
    setBorrando(true)
    try {
      await rpc('borrar_encadene', { encadene_id: e.id, clave: claveCelular() })
    } catch (err) {
      setError((err as Error).message)
      return setBorrando(false)
    }
    // Ya está borrada: si falla la actualización, no es un error de borrar.
    await Promise.resolve(refrescar()).catch(() => {})
    toast.success('Listo, borramos tu opinión')
    alBorrar()
  }

  return (
    <>
      <Button type="button" variant="ghost" className="mt-2 w-full text-muted-foreground" onClick={() => { setError(''); setAbierto(true) }}>
        <Trash2 />Borrar mi opinión
      </Button>
      <Dialog open={abierto} onOpenChange={(x) => !borrando && setAbierto(x)}>
        <DialogContent showCloseButton={false} className="max-w-[calc(100%-1.5rem)] gap-3 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl leading-none font-extrabold uppercase">¿Borrar tu opinión?</DialogTitle>
            <DialogDescription>Se borra todo lo que cargaste acá y deja de figurar en tu historial. No se puede deshacer.</DialogDescription>
          </DialogHeader>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter className="flex-row gap-2">
            <Button variant="secondary" className="flex-1" disabled={borrando} onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button variant="outline" className="flex-1 text-destructive hover:text-destructive" cargando={borrando && 'Borrando…'} onClick={borrar}>Sí, borrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
