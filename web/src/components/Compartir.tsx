import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useDatos } from '@/lib/datos'
import { FORMATOS, baseApp, esPrimeroDelGrado, imagenHistoria, nombreCitado, type Formato } from '@/lib/historia'
import { nombreGrado, textoEstilo } from '@/lib/grados'
import { guardar, leer } from '@/lib/almacen'
import { medir } from '@/lib/medir'
import { cn } from '@/lib/utils'
import type { Encadene, Gimnasio, ViaConDatos } from '@/lib/tipos'

const NOMBRES: Record<Formato, string> = { oscura: 'Oscura', foto: 'Foto', tarjeta: 'Tarjeta' }

// Texto que acompaña la imagen: [el primero del grado, cualquier otro] × [vías, boulder].
const TEXTOS = [
  ['¡Mi primer {grado}! Encadené {via}{estilo} en {lugar} 💪', 'Encadené {via} ({grado}){estilo} en {lugar} 💪'],
  ['¡Mi primer {grado}! Le hice top a {via} en {lugar} 💪', 'Le hice top a {via} ({grado}) en {lugar} 💪'],
]

interface ParaCompartir { archivo: File; texto: string; url: string; vista: string }

/** Diálogo para compartir un encadene: elige el diseño, arma la imagen y abre el menú de compartir. */
export default function Compartir({ v, g, e, alCerrar }: { v: ViaConDatos; g?: Gimnasio; e: Encadene; alCerrar: () => void }) {
  const { data } = useDatos()
  const guardado = leer('formato-historia') as Formato
  const [formato, setFormato] = useState<Formato>(FORMATOS.includes(guardado) ? guardado : 'oscura')
  const [lista, setLista] = useState<ParaCompartir | null>(null)
  const [error, setError] = useState('')

  // Arma la imagen con el formato elegido. Si se cambia de formato mientras se arma, gana el último.
  useEffect(() => {
    if (!data) return
    let vigente = true
    setLista(null)
    setError('')
    imagenHistoria(v, e, formato, { g, datos: data }).then((blob) => {
      if (!vigente) return
      const primero = esPrimeroDelGrado(v, e, data)
      const estilo = e.estilo ? ` ${textoEstilo(e.estilo).toLowerCase()}` : ''
      setLista({
        archivo: new File([blob], `encadene-${v.id}.png`, { type: 'image/png' }),
        texto: TEXTOS[g?.tipo === 'boulder' ? 1 : 0][primero ? 0 : 1]
          .replace('{via}', nombreCitado(v, g)).replace('{grado}', nombreGrado(v, g))
          .replace('{estilo}', estilo).replace('{lugar}', g?.nombre || ''),
        url: `${location.origin}${baseApp()}#/via/${v.id}?de=compartir`,
        vista: URL.createObjectURL(blob),
      })
    }).catch((err) => vigente && setError(err.message))
    return () => { vigente = false }
  }, [v, g, e, formato, data])

  useEffect(() => () => { if (lista) URL.revokeObjectURL(lista.vista) }, [lista])

  async function compartir() {
    if (!lista) return
    const { archivo, texto, url } = lista
    const datos = { files: [archivo], text: `${texto} ${url}` }
    try {
      if (navigator.canShare?.(datos)) {
        await navigator.share(datos)
      } else {
        // Sin menú de compartir con archivos (la compu): baja la imagen y copia el texto.
        const a = document.createElement('a')
        a.href = URL.createObjectURL(archivo)
        a.download = archivo.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
        await navigator.clipboard?.writeText(`${texto} ${url}`).catch(() => {})
        toast.success('Imagen descargada y texto copiado')
      }
      medir('Compartió', g?.id, !!e.usuario_id)
      alCerrar()
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError((err as Error).message)
    }
  }

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && alCerrar()}>
      <DialogContent className="max-w-[calc(100%-1.5rem)] gap-3 sm:max-w-md">
        <DialogHeader><DialogTitle className="font-heading text-2xl font-extrabold uppercase">
          {g?.tipo === 'boulder' ? 'Compartí tu top' : 'Compartí tu encadene'}
        </DialogTitle></DialogHeader>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1" role="group" aria-label="Diseño de la imagen">
          {FORMATOS.map((f) => (
            <button key={f} type="button" aria-pressed={f === formato}
              onClick={() => { setFormato(f); guardar('formato-historia', f) }}
              className={cn('h-9 rounded-md text-sm font-medium text-muted-foreground', f === formato && 'bg-card text-foreground')}>
              {NOMBRES[f]}
            </button>
          ))}
        </div>
        <div className="mx-auto aspect-[9/16] h-[min(52vh,440px)] overflow-hidden rounded-lg bg-muted">
          {lista ? <img src={lista.vista} alt="Imagen para compartir" className="size-full object-cover" /> : <Skeleton className="size-full" />}
        </div>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <DialogFooter className="flex-row gap-2">
          <Button variant="secondary" onClick={alCerrar}>Cancelar</Button>
          <Button className="flex-1" cargando={!lista && !error && 'Armando imagen…'} disabled={!lista} onClick={compartir}>Compartir</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
