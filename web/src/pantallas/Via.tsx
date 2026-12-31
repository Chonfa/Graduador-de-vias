import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Archive, ArrowLeft, BadgeCheck, Check, CircleCheck, Maximize2, Pencil, Share, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Aviso, SinConexion } from '@/components/Aviso'
import { Consenso } from '@/components/Consenso'
import { Estrellas } from '@/components/Estrellas'
import { GradoOficial, Opinion } from '@/components/Etiquetas'
import { FormEncadene } from '@/components/FormEncadene'
import { Logo } from '@/components/Encabezado'
import { useDatos, useRefrescar } from '@/lib/datos'
import { elegirGimnasio, gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { conConsenso, promedio, textoEstilo, textoPresa, tituloVia } from '@/lib/grados'
import { estiloPresa } from '@/lib/colores'
import { medir } from '@/lib/medir'
import { useVolver } from '@/lib/navegacion'
import { useEsAdmin, usePuedeCargar } from '@/lib/permisos'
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
  const elegido = useGimnasioId()
  const { data, isFetching, isError, refetch } = useDatos()
  const via = data?.vias.find((x) => x.id === id)
  const g = data?.gimnasios.find((x) => x.id === via?.gimnasio_id)
  const v = useMemo(() => (via && data ? conConsenso(via, data.encadenes, g) : undefined), [via, data, g])

  // Abrir una vía (por ejemplo, desde un link) pasa a su gimnasio.
  useEffect(() => { if (via) elegirGimnasio(via.gimnasio_id) }, [via])

  if (!v) {
    // Puede ser una vía más nueva que la copia guardada: recién se da por perdida con los datos al día.
    if (isFetching) return <Skeleton className="-mx-4 -mt-4 h-[420px] rounded-none" />
    if (isError) return <SinConexion alReintentar={() => refetch()} />
    return <Aviso titulo={t('noEncontrada', gimnasioActual(data, elegido))} accion={<Button asChild><Link to="/">Ir al inicio</Link></Button>} />
  }
  return <Detalle key={v.id} v={v} g={g} />
}

// Opinar es un paso más en el historial, así el «atrás» del celular vuelve a la vía. No tiene dirección propia,
// y al recargar se vuelve a la vía (por eso se compara con esta carga de la página).
const ESTA_CARGA = performance.timeOrigin

function useOpinando() {
  const { state, key } = useLocation()
  const navegar = useNavigate()
  const [cerrado, setCerrado] = useState('')
  const opinando = state?.opinando === ESTA_CARGA && cerrado !== key
  // El formulario abre desde arriba; al cerrarlo, la vía queda donde estaba.
  const posicion = useRef(0)
  const antes = useRef(opinando)
  useLayoutEffect(() => {
    if (antes.current === opinando) return
    antes.current = opinando
    window.scrollTo(0, opinando ? 0 : posicion.current)
  }, [opinando])
  // Si se fue antes de que terminara el envío, al terminar no hay nada que cerrar (retrocedería de más).
  const abierto = useRef(false)
  useEffect(() => {
    abierto.current = opinando
    return () => { abierto.current = false }
  }, [opinando])
  return {
    opinando,
    abrir: () => { posicion.current = window.scrollY; navegar('.', { state: { opinando: ESTA_CARGA } }) },
    cerrar: () => { if (abierto.current) { setCerrado(key); navegar(-1) } },
  }
}

function Detalle({ v, g }: { v: ViaConDatos; g?: Gimnasio }) {
  const { opinando, abrir, cerrar } = useOpinando()
  const [verFoto, setVerFoto] = useState(false)
  const [compartiendo, setCompartiendo] = useState<Encadene | null>(null)
  const [, redibujar] = useReducer((n: number) => n + 1, 0)
  const quien = useQuien()
  const { link } = useVolver()
  // Si ya la encadenó, en vez del botón naranja se ve lo suyo (para compartirlo o editarlo).
  const mia = v.encadenes.find((e) => esMio(e, quien))
  const cuando = hace(v.creada)
  const armado = (v.armador ? `${t('armadaPor', g)} ${v.armador} · ` : `${t('armada', g)} `) + (/^\d/.test(cuando) ? `el ${cuando}` : cuando)

  // Al opinar se ve solo el formulario: lo que dijo el resto no distrae ni influye.
  if (opinando) {
    return (
      <>
        <Button variant="ghost" className="-ml-2 mb-1 text-muted-foreground" onClick={cerrar}><ArrowLeft />Volver</Button>
        <div className="mb-3 flex items-center gap-3">
          {v.foto && <img src={urlFoto(v.foto, 320)} alt="" className="size-14 shrink-0 rounded-lg object-cover" />}
          <div className="mr-auto min-w-0">
            <h1 className="line-clamp-2 font-heading text-2xl leading-none font-extrabold uppercase">{tituloVia(v, g)}</h1>
            {v.nombre && <p className="mt-1 truncate text-sm text-muted-foreground">{[textoPresa(v.color, g), v.sector].filter(Boolean).join(' · ')}</p>}
          </div>
          <GradoOficial g={g} grado={v.grado} />
        </div>
        <FormEncadene key={mia ? 'editar' : 'nueva'} v={v} g={g} inicial={mia} alCerrar={cerrar} alCompartir={setCompartiendo} alDescartar={redibujar} />
      </>
    )
  }

  return (
    <article className="space-y-2">
      <div className="relative -mx-4 -mt-4 mb-2 bg-neutral-900 text-white">
        {v.foto
          ? <button type="button" onClick={() => setVerFoto(true)} className="block w-full" aria-label="Ver la foto completa">
              <img src={urlFoto(v.foto)} alt={t('inicio', g)} className="h-[min(62vh,460px)] w-full object-cover" />
            </button>
          : <div className="grid h-56 place-items-center opacity-25"><Logo className="size-20" /></div>}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
        <Button asChild size="icon" variant="secondary" className="absolute top-3 left-3 rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/60">
          <Link {...link} aria-label="Volver"><ArrowLeft /></Link>
        </Button>
        {v.foto && (
          <Button size="icon" variant="secondary" onClick={() => setVerFoto(true)} aria-label="Ver la foto completa"
            className="absolute top-3 right-3 rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/60"><Maximize2 /></Button>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
          <div className="mr-auto min-w-0">
            {!v.activa && <Badge className="mb-1.5"><Archive />{t('desmontada', g)}</Badge>}
            <h1 className="font-heading text-4xl leading-[.95] font-extrabold uppercase">{tituloVia(v, g)}</h1>
            {v.nombre && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
                {estiloPresa(v.color) && <span className="size-3 rounded-full ring-1 ring-white/50" style={estiloPresa(v.color)} />}
                {[textoPresa(v.color, g), v.sector].filter(Boolean).join(' · ')}
              </p>
            )}
            <p className="mt-0.5 text-sm text-white/70">{armado}</p>
          </div>
          <GradoOficial g={g} grado={v.grado} tam="l" sobreFoto />
        </div>
      </div>

      {v.descripcion.trim() && (
        <Card><CardContent>
          <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{t('sobre', g)}</p>
          <p className="whitespace-pre-line">{v.descripcion}</p>
        </CardContent></Card>
      )}

      {mia && <TuEncadene e={mia} g={g} alEditar={abrir} alCompartir={() => setCompartiendo(mia)} />}

      <Consenso v={v} g={g} />

      {v.estrellas_votos > 0 && (
        <p className="flex items-center gap-2 px-1 text-sm">
          <Estrellas valor={v.estrellas} className="text-lg" /><b>{promedio(v)}</b>
          <span className="text-muted-foreground">· {plural(v.estrellas_votos, 'voto', 'votos')}</span>
        </p>
      )}

      {!mia && (
        <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom)+.75rem)] z-10 flex gap-2 pt-2">
          <Button size="hero" className="flex-1 max-[359px]:px-3 ring-4 ring-background" onClick={() => { medir('Empezó a opinar', g?.id, !!quien.usuarioId); abrir() }}>
            <Check strokeWidth={3} />{t('laEncadene', g)}
          </Button>
          <BotonProyecto v={v} />
        </div>
      )}

      <Encadenes v={v} g={g} quien={quien} />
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

/** Lo que la persona ya cargó de esta vía: compartir es la acción principal; editar, la alternativa. */
function TuEncadene({ e, g, alEditar, alCompartir }: { e: Encadene; g?: Gimnasio; alEditar: () => void; alCompartir: () => void }) {
  return (
    <Card id="tu-encadene" className="gap-2.5">
      <CardContent className="space-y-2.5">
        <p className="flex items-center gap-2">
          <CircleCheck className="size-5 text-ok" strokeWidth={2.5} aria-hidden="true" />
          <b className="font-semibold">{t('encadenada', g)}</b>
          <span className="ml-auto text-xs text-muted-foreground">{hace(e.fecha)}</span>
        </p>
        {(e.estilo || Number(e.estrellas) > 0 || e.grado_sugerido) && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {e.estilo && <Badge>{textoEstilo(e.estilo)}</Badge>}
            {Number(e.estrellas) > 0 && <Estrellas valor={Number(e.estrellas)} />}
            {e.grado_sugerido && <span className="flex items-center gap-1.5">Opinaste <Opinion g={g} valor={e.grado_sugerido} /></span>}
          </div>
        )}
        {e.comentario && <p className="text-sm">{e.comentario}</p>}
        <div className="flex gap-2">
          <Button className="flex-1" onClick={alCompartir}><Share />Compartir</Button>
          <Button variant="outline" onClick={alEditar}><Pencil />Editar</Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Proyecto: se marca y desmarca al toque (solo con cuenta). Si ya la encadenó, no aparece.
// Cambia en el momento, sin «Guardando»: si la base falla, vuelve atrás y avisa.
function BotonProyecto({ v }: { v: ViaConDatos }) {
  const { listo, sesion, proyectos } = useCuenta()
  const navegar = useNavigate()
  if (!listo) return null
  const es = proyectos.has(v.id)
  async function tocar() {
    if (!sesion) {
      toast('Entrá con tu cuenta para guardar proyectos', { action: { label: 'Entrar', onClick: () => navegar('/cuenta') } })
      return
    }
    try {
      await proyectar(v.id, !es)
      if (!es) medir('Agregó un proyecto', v.gimnasio_id, true)
    } catch (err) {
      toast.error(`No se pudo ${es ? 'sacar de' : 'agregar a'} tus proyectos: ${(err as Error).message}`)
    }
  }
  return (
    <Button size="hero" variant="outline" aria-pressed={es} onClick={tocar}
      title={es ? 'Sacar de mis proyectos' : 'Marcar como proyecto'}
      className="px-4 max-[359px]:px-3 font-sans text-[15px] font-medium tracking-normal normal-case ring-4 ring-background">
      <Star className={cn('size-[18px]!', es ? 'fill-estrella text-estrella' : 'text-estrella')} />Proyecto
    </Button>
  )
}

function Encadenes({ v, g, quien }: { v: ViaConDatos; g?: Gimnasio; quien: Quien }) {
  return (
    <section className="pt-3">
      <h2 className="mb-2 font-heading text-2xl font-extrabold uppercase">
        {t('encadenes', g)} {v.encadenes.length > 0 && <span className="text-muted-foreground">({v.encadenes.length})</span>}
      </h2>
      {v.encadenes.length ? (
        <Card className="gap-0 py-0"><ul className="divide-y">
          {v.encadenes.map((e) => <FilaEncadene key={e.id} e={e} g={g} mio={esMio(e, quien)} />)}
        </ul></Card>
      ) : <Card><CardContent><p className="text-sm text-muted-foreground">{t('sinEncadenes', g)}</p></CardContent></Card>}
      {v.encadenes.some((e) => e.usuario_id) && (
        <p className="mt-2 flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
          <BadgeCheck className="size-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />Opinó con su cuenta de Google
        </p>
      )}
    </section>
  )
}

function FilaEncadene({ e, g, mio }: { e: Encadene; g?: Gimnasio; mio: boolean }) {
  const h = tono(e.escalador)
  return (
    <li className="flex gap-3 p-3">
      <Avatar className="size-9">
        <AvatarFallback className="font-semibold" style={{ background: `hsl(${h} 55% 88%)`, color: `hsl(${h} 45% 30%)` }}>{iniciales(e.escalador)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-semibold">
          {e.escalador}
          {mio && <Badge>Vos</Badge>}
          {e.usuario_id && <BadgeCheck className="size-4 text-sky-600 dark:text-sky-400" aria-label="Opinó con su cuenta de Google" />}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {e.estilo && <Badge>{textoEstilo(e.estilo)}</Badge>}
          {Number(e.estrellas) > 0 && <Estrellas valor={Number(e.estrellas)} />}
          <span>{hace(e.fecha)}</span>
        </div>
        {e.comentario && <p className="mt-1 text-sm">{e.comentario}</p>}
      </div>
      {e.grado_sugerido && <Opinion g={g} valor={e.grado_sugerido} className="mt-0.5" />}
    </li>
  )
}

/** Editar (solo admins) y marcar como desmontada o volver a activar. Solo si el gimnasio lo permite a esta persona. */
function Desmontar({ v, g }: { v: ViaConDatos; g?: Gimnasio }) {
  const refrescar = useRefrescar()
  const puede = usePuedeCargar(g)
  const esAdmin = useEsAdmin(g)
  const [enviando, setEnviando] = useState(false)
  if (!puede) return null
  // Se hace en un toque; si fue sin querer, el aviso permite deshacerlo.
  async function cambiar(activa: boolean) {
    setEnviando(true)
    try {
      await rpc('cambiar_activa', { via_id: v.id, activa })
      await refrescar()
      toast.success(activa ? t('activadaDeNuevo', g) : t('marcadaDesmontada', g), activa ? undefined : {
        duration: 7000, action: { label: 'Deshacer', onClick: () => cambiar(true) },
      })
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }
  return (
    <div className="flex flex-wrap justify-center gap-x-2 pt-3">
      {esAdmin && (
        <Button asChild variant="ghost" className="text-muted-foreground">
          <Link to={`/via/${encodeURIComponent(v.id)}/editar`}><Pencil />{t('editar', g)}</Link>
        </Button>
      )}
      <Button variant="ghost" className="text-muted-foreground" cargando={enviando && 'Guardando…'} onClick={() => cambiar(!v.activa)}>
        <Archive />{v.activa ? t('marcarDesmontada', g) : 'Volver a activar'}
      </Button>
    </div>
  )
}
