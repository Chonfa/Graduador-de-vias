import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, BadgeCheck, Maximize2, Share, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Consenso } from '@/components/Consenso'
import { Estrellas } from '@/components/Estrellas'
import { FormEncadene } from '@/components/FormEncadene'
import { Logo } from '@/components/Encabezado'
import { useDatos, useRefrescar } from '@/lib/datos'
import { elegirGimnasio } from '@/lib/gimnasio'
import { colorGrado, conConsenso, promedio, textoEstilo, textoOpinion, textoSobre, tituloVia } from '@/lib/grados'
import { estiloPresa } from '@/lib/colores'
import { usePuedeCargar } from '@/lib/permisos'
import { rpc, urlFoto } from '@/lib/supabase'
import { hace, plural, t } from '@/lib/textos'
import { esMio, iniciales, tono, useQuien, type Quien } from '@/lib/yo'
import { proyectar, useCuenta } from '@/lib/cuenta'
import { cn } from '@/lib/utils'
import type { Encadene, Gimnasio, ViaConDatos } from '@/lib/tipos'

// La imagen para compartir se arma con un módulo aparte que se baja recién al usarlo.
const Compartir = lazy(() => import('@/components/Compartir'))

export function Via() {
  const { id = '' } = useParams()
  const { data, isPending } = useDatos()
  const via = data?.vias.find((x) => x.id === id)
  const g = data?.gimnasios.find((x) => x.id === via?.gimnasio_id)
  const v = useMemo(() => (via && data ? conConsenso(via, data.encadenes, g) : undefined), [via, data, g])

  // Abrir una vía (por ejemplo, desde un link) pasa a su gimnasio.
  useEffect(() => { if (via) elegirGimnasio(via.gimnasio_id) }, [via])

  if (!v) {
    if (isPending) return <Skeleton className="-mx-4 -mt-4 h-[420px] rounded-none" />
    return <p className="py-16 text-center text-muted-foreground">{t('noEncontrada', g)}</p>
  }
  return <Detalle key={v.id} v={v} g={g} />
}

function Detalle({ v, g }: { v: ViaConDatos; g?: Gimnasio }) {
  const [opinando, setOpinando] = useState(false)
  const [verFoto, setVerFoto] = useState(false)
  const [compartiendo, setCompartiendo] = useState<Encadene | null>(null)
  const quien = useQuien()
  const color = colorGrado(g, v.grado)
  const cuando = hace(v.creada)
  const armado = (v.armador ? `${t('armadaPor', g)} ${v.armador} · ` : `${t('armada', g)} `) + (/^\d/.test(cuando) ? `el ${cuando}` : cuando)

  useEffect(() => {
    if (opinando) document.getElementById('form-encadene')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [opinando])

  return (
    <article className="space-y-4">
      <div className="relative -mx-4 -mt-4 bg-neutral-900 text-white">
        {v.foto
          ? <button type="button" onClick={() => setVerFoto(true)} className="block w-full" aria-label="Ver la foto completa">
              <img src={urlFoto(v.foto)} alt={t('inicio', g)} className="h-[min(62vh,460px)] w-full object-cover" />
            </button>
          : <div className="grid h-56 place-items-center opacity-25"><Logo className="size-20" /></div>}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
        <Button asChild size="icon-lg" variant="secondary" className="absolute top-3 left-3 rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/60">
          <Link to="/" aria-label="Volver"><ArrowLeft /></Link>
        </Button>
        {v.foto && (
          <Button size="icon-lg" variant="secondary" onClick={() => setVerFoto(true)} aria-label="Ver la foto completa"
            className="absolute top-3 right-3 rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/60"><Maximize2 /></Button>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
          <div className="mr-auto min-w-0">
            {!v.activa && <Badge variant="secondary" className="mb-1.5 uppercase">{t('desmontada', g)}</Badge>}
            <h1 className="font-heading text-4xl leading-[.95] font-extrabold uppercase">{tituloVia(v, g)}</h1>
            {v.nombre && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
                {estiloPresa(v.color) && <span className="size-3 rounded-full ring-1 ring-white/50" style={estiloPresa(v.color)} />}
                {[v.color, v.sector].filter(Boolean).join(' · ')}
              </p>
            )}
            <p className="mt-0.5 text-sm text-white/70">{armado}</p>
          </div>
          <span className="shrink-0 rounded-xl px-3.5 py-1.5 font-heading text-3xl font-extrabold ring-3 ring-white/90"
            style={color ? { background: color, color: textoSobre(color) } : { background: '#fff', color: '#1d1b18' }}>
            {v.grado}
          </span>
        </div>
      </div>

      {v.descripcion.trim() && (
        <Card><CardContent>
          <p className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{t('sobre', g)}</p>
          <p className="whitespace-pre-line">{v.descripcion}</p>
        </CardContent></Card>
      )}

      <Consenso v={v} g={g} />

      {v.estrellas_votos > 0 && (
        <p className="flex items-center gap-2 text-sm">
          <Estrellas valor={v.estrellas} className="text-lg" /><b>{promedio(v)}</b>
          <span className="text-muted-foreground">· {plural(v.estrellas_votos, 'voto', 'votos')}</span>
        </p>
      )}

      {opinando
        ? <FormEncadene v={v} g={g} alCerrar={() => setOpinando(false)} alCompartir={setCompartiendo} />
        : (
          <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom)+.75rem)] z-10 flex gap-2">
            <Button size="lg" className="h-12 flex-1 text-base shadow-lg shadow-primary/25" onClick={() => setOpinando(true)}>
              ✓ {t('laEncadene', g)}
            </Button>
            {!v.encadenes.some((e) => esMio(e, quien)) && <BotonProyecto v={v} />}
          </div>
        )}

      <Encadenes v={v} g={g} quien={quien} alCompartir={setCompartiendo} />
      <Desmontar v={v} g={g} />

      {compartiendo && (
        <Suspense>
          <Compartir v={v} g={g} e={compartiendo} alCerrar={() => setCompartiendo(null)} />
        </Suspense>
      )}

      <Dialog open={verFoto} onOpenChange={setVerFoto}>
        <DialogContent className="max-w-[calc(100%-1rem)] border-0 bg-black p-0 sm:max-w-3xl" onClick={() => setVerFoto(false)}>
          <DialogTitle className="sr-only">{tituloVia(v, g)}</DialogTitle>
          {v.foto && <img src={urlFoto(v.foto, 2000)} alt={t('inicio', g)} className="max-h-[88vh] w-full rounded-lg object-contain" />}
        </DialogContent>
      </Dialog>
    </article>
  )
}

// Proyecto: se marca y desmarca al toque (solo con cuenta). Si ya la encadenó, no aparece.
function BotonProyecto({ v }: { v: ViaConDatos }) {
  const { listo, sesion, proyectos } = useCuenta()
  const navegar = useNavigate()
  const [ocupado, setOcupado] = useState(false)
  if (!listo) return null
  const es = proyectos.has(v.id)
  async function tocar() {
    if (!sesion) {
      toast('Entrá con tu cuenta para guardar proyectos', { action: { label: 'Entrar', onClick: () => navegar('/cuenta') } })
      return
    }
    setOcupado(true)
    try {
      await proyectar(v.id, !es)
      toast.success(es ? 'Sacado de tus proyectos' : 'Agregado a tus proyectos')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setOcupado(false)
    }
  }
  return (
    <Button size="lg" variant="outline" aria-pressed={es} disabled={ocupado} onClick={tocar}
      title={es ? 'Sacar de mis proyectos' : 'Marcar como proyecto'}
      className={cn('h-12 bg-background shadow-lg', es && 'border-amber-500 text-amber-600 dark:text-amber-400')}>
      <Star className={cn(es ? 'fill-amber-500 text-amber-500' : 'text-amber-500')} />Proyecto
    </Button>
  )
}

function Encadenes({ v, g, quien, alCompartir }: { v: ViaConDatos; g?: Gimnasio; quien: Quien; alCompartir: (e: Encadene) => void }) {
  return (
    <section>
      <h2 className="mb-2 font-heading text-2xl font-extrabold uppercase">
        {t('encadenes', g)} {v.encadenes.length > 0 && <span className="text-muted-foreground">({v.encadenes.length})</span>}
      </h2>
      {v.encadenes.length ? (
        <Card className="gap-0 py-0"><ul className="divide-y">
          {v.encadenes.map((e) => <FilaEncadene key={e.id} e={e} g={g} mio={esMio(e, quien)} alCompartir={alCompartir} />)}
        </ul></Card>
      ) : <p className="text-muted-foreground">{t('sinEncadenes', g)}</p>}
    </section>
  )
}

function FilaEncadene({ e, g, mio, alCompartir }: { e: Encadene; g?: Gimnasio; mio: boolean; alCompartir: (e: Encadene) => void }) {
  const h = tono(e.escalador)
  return (
    <li className="flex gap-3 p-3.5">
      <Avatar className="size-10">
        <AvatarFallback className="font-semibold" style={{ background: `hsl(${h} 55% 88%)`, color: `hsl(${h} 45% 30%)` }}>{iniciales(e.escalador)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-semibold">
          {e.escalador}
          {e.usuario_id && <BadgeCheck className="size-4 text-sky-600" aria-label="Opinó con su cuenta de Google" />}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {e.estilo && <Badge variant="secondary">{textoEstilo(e.estilo)}</Badge>}
          {Number(e.estrellas) > 0 && <Estrellas valor={Number(e.estrellas)} />}
          <span>{hace(e.fecha)}</span>
        </div>
        {e.comentario && <p className="mt-1 text-sm">{e.comentario}</p>}
      </div>
      {e.grado_sugerido && (
        <span className={cn('h-fit shrink-0 rounded-md bg-foreground px-2 py-0.5 font-heading text-lg font-bold text-background')}>
          {textoOpinion(g, e.grado_sugerido)}
        </span>
      )}
      {mio && (
        <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground" aria-label="Compartir" onClick={() => alCompartir(e)}>
          <Share />
        </Button>
      )}
    </li>
  )
}

/** Marcar como desmontada (o volver a activar). Solo si el gimnasio lo permite a esta persona. */
function Desmontar({ v, g }: { v: ViaConDatos; g?: Gimnasio }) {
  const refrescar = useRefrescar()
  const puede = usePuedeCargar(g)
  const [enviando, setEnviando] = useState(false)
  if (!puede) return null
  async function cambiar() {
    setEnviando(true)
    try {
      await rpc('cambiar_activa', { via_id: v.id, activa: !v.activa })
      await refrescar()
      toast.success(v.activa ? t('marcadaDesmontada', g) : t('activadaDeNuevo', g))
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }
  return (
    <div className="pt-2 text-center">
      <Button variant="link" className="text-muted-foreground" disabled={enviando} onClick={cambiar}>
        {v.activa ? t('marcarDesmontada', g) : 'Volver a activar'}
      </Button>
    </div>
  )
}
