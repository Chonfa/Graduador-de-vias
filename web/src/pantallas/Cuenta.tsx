import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronRight, LogOut, Pencil, Share } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { COLOR_SERIE, Histograma, type Serie } from '@/components/Histograma'
import Compartir from '@/components/Compartir'
import { botonGoogle, entrarConRedireccion, guardarPerfil, salir, useCuenta } from '@/lib/cuenta'
import { useDatos } from '@/lib/datos'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { colorGrado, conConsenso, textoEstilo, tituloVia } from '@/lib/grados'
import { GradoOficial, Opinion } from '@/components/Etiquetas'
import { estiloPresa } from '@/lib/colores'
import { hace, t } from '@/lib/textos'
import { iniciales, tono } from '@/lib/yo'
import { cn } from '@/lib/utils'
import type { Encadene, Gimnasio, Via } from '@/lib/tipos'

export default function Cuenta() {
  const { data } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  const { listo, sesion, perfil } = useCuenta()

  return (
    <>
      <h1 className="font-heading text-3xl font-extrabold uppercase">Mi escalada</h1>
      <p className="mb-4 text-sm text-muted-foreground">Tu actividad en {g?.nombre || 'el gimnasio'}</p>
      {!listo ? <Skeleton className="h-40 rounded-xl" />
        : !sesion ? <Afuera g={g} />
        : (
          <div className="space-y-2">
            {perfil && <Actividad g={g} />}
            <div className={cn(perfil && 'pt-3')}><Perfil /></div>
          </div>
        )}
    </>
  )
}

function Afuera({ g }: { g?: Gimnasio }) {
  const contenedor = useRef<HTMLDivElement>(null)
  const [conGoogle, setConGoogle] = useState(true)
  const [error, setError] = useState('')

  // Botón propio de Google: el login pasa en esta página, sin ir por el dominio de Supabase.
  useEffect(() => {
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID || !contenedor.current) return setConGoogle(false)
    botonGoogle(contenedor.current, (e) => setError(e.message)).catch(() => setConGoogle(false))
  }, [])

  return (
    <Card><CardContent className="space-y-4">
      <p>{t('bajadaCuenta', g)}</p>
      <div ref={contenedor} className={cn('flex min-h-11 justify-center', !conGoogle && 'hidden')} />
      {!conGoogle && (
        <Button variant="outline" className="w-full" onClick={() => entrarConRedireccion().catch((e) => setError(e.message))}>
          <LogoGoogle />Entrar con Google
        </Button>
      )}
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <p className="text-center text-xs text-muted-foreground">
        Al entrar aceptás los <a href="./terminos.html" className="underline">términos</a> y la <a href="./privacidad.html" className="underline">política de privacidad</a>.
      </p>
      <Link to="/sugerencias" className="-mb-1 flex min-h-11 items-center justify-between border-t pt-1 text-sm font-medium">Mandar una sugerencia <ChevronRight className="size-4" /></Link>
    </CardContent></Card>
  )
}

function Perfil() {
  const { sesion, perfil } = useCuenta()
  const navegar = useNavigate()
  const meta = sesion?.user.user_metadata || {}
  const sugerido = perfil?.nombre || meta.given_name || String(meta.full_name || meta.name || '').split(' ')[0] || ''
  const [editando, setEditando] = useState(!perfil)
  const [nombre, setNombre] = useState(sugerido)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setGuardando(true)
    try {
      const primeraVez = !perfil
      await guardarPerfil(nombre)
      toast.success(primeraVez ? '¡Listo! Ya podés opinar con tu cuenta' : 'Nombre actualizado')
      setEditando(false)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Card><CardContent className="space-y-4">
      {!perfil && <p className="text-sm">Elegí cómo te van a ver los demás. Ese nombre queda reservado para vos.</p>}
      {perfil && !editando ? (
        <div className="flex items-center gap-3">
          <Avatar className="size-11"><AvatarFallback className="font-semibold text-white" style={{ background: `hsl(${tono(perfil.nombre)} 55% 45%)` }}>{iniciales(perfil.nombre)}</AvatarFallback></Avatar>
          <div className="mr-auto"><p className="font-semibold">{perfil.nombre}</p><p className="text-xs text-muted-foreground">Usuario</p></div>
          <Button variant="ghost" size="icon" aria-label="Cambiar usuario" onClick={() => { setNombre(perfil.nombre); setEditando(true) }}><Pencil /></Button>
        </div>
      ) : (
        <form onSubmit={enviar} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="usuario">Usuario</Label>
            <Input id="usuario" value={nombre} onChange={(e) => setNombre(e.target.value)} required maxLength={60} autoComplete="nickname" autoFocus={!!perfil} />
          </div>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" cargando={guardando && 'Guardando…'}>Guardar nombre</Button>
            {perfil && <Button type="button" variant="secondary" onClick={() => { setEditando(false); setError('') }}>Cancelar</Button>}
          </div>
        </form>
      )}
      <p className="text-xs text-muted-foreground">Entraste como {sesion?.user.email}.</p>
      <div className="-mb-1 divide-y border-t text-sm font-medium">
        <Link to="/sugerencias" className="flex min-h-11 items-center justify-between">Mandar una sugerencia <ChevronRight className="size-4" /></Link>
        <button type="button" className="flex min-h-11 w-full items-center gap-2 text-muted-foreground"
          onClick={async () => { await salir(); toast('Saliste de tu cuenta'); navegar('/') }}>
          <LogOut className="size-4" />Salir de la cuenta
        </button>
      </div>
    </CardContent></Card>
  )
}

// Solo lo del gimnasio elegido: cada uno tiene su escala.
function Actividad({ g }: { g?: Gimnasio }) {
  const { data } = useDatos()
  const { sesion, proyectos } = useCuenta()
  const [visibles, setVisibles] = useState<Record<Serie, boolean>>({ primero: true, top: true })
  const [compartiendo, setCompartiendo] = useState<Encadene | null>(null)

  const { vias, mios } = useMemo(() => {
    const vias = new Map((data?.vias || []).filter((v) => v.gimnasio_id === g?.id).map((v) => [v.id, v]))
    const mios = (data?.encadenes || [])
      .filter((e) => e.usuario_id === sesion?.user.id && vias.has(e.via_id))
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
    return { vias, mios }
  }, [data, g, sesion])
  if (!g) return null

  // Si el gimnasio no pregunta el estilo, todo va en una sola serie y no se muestran los botones.
  const conEstilos = g.estilos.length > 0
  const serie = (e: Encadene): Serie => (e.estilo === 'top' ? 'top' : 'primero')
  // El grado más alto encadenado; en vías cuenta solo de primero, si hay alguno.
  const deMios = (lista: Encadene[]) => lista.map((e) => vias.get(e.via_id)).filter((v): v is Via => !!v && g.grados.includes(v.grado))
  const dePrimero = conEstilos ? deMios(mios.filter((e) => serie(e) === 'primero')) : []
  const max = (dePrimero.length ? dePrimero : deMios(mios)).sort((a, b) => g.grados.indexOf(b.grado) - g.grados.indexOf(a.grado))[0]
  const misProyectos = [...vias.values()].filter((v) => proyectos.has(v.id))
    .sort((a, b) => proyectos.get(b.id)!.localeCompare(proyectos.get(a.id)!))
  const cuenta: Record<string, Record<Serie, number>> = {}
  for (const e of mios) {
    const grado = vias.get(e.via_id)?.grado
    if (!grado || !g.grados.includes(grado)) continue
    cuenta[grado] ||= { primero: 0, top: 0 }
    cuenta[grado][serie(e)]++
  }
  const n = (s: Serie) => mios.filter((e) => serie(e) === s).length
  const alternar = (s: Serie) => {
    const otra: Serie = s === 'top' ? 'primero' : 'top'
    // Siempre queda al menos una serie visible.
    if (visibles[s] && !visibles[otra]) return
    setVisibles({ ...visibles, [s]: !visibles[s] })
  }

  return (
    <>
      {/* Los tres totales iguales: se destacan por el número, no por el color. */}
      <div className="grid grid-cols-3 gap-2">
        <Card><CardContent>
          <p className="flex h-9 items-end font-heading text-4xl leading-none font-extrabold">{mios.length}</p><p className="mt-1.5 text-xs text-muted-foreground">{t('encadenes', g)}</p>
        </CardContent></Card>
        <Card><CardContent>
          <p className="flex h-9 items-end">
            {max ? <span className="flex h-9 items-center"><GradoOficial g={g} grado={max.grado} tam={colorGrado(g, max.grado) ? 'm' : 'l'}
              className={colorGrado(g, max.grado) && 'max-[359px]:h-5 max-[359px]:text-base'} /></span> : <span className="font-heading text-4xl leading-none font-extrabold">–</span>}
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">{dePrimero.length ? 'Máximo de primero' : 'Máximo'}</p>
        </CardContent></Card>
        <Card><CardContent>
          <p className="flex h-9 items-end font-heading text-4xl leading-none font-extrabold">{misProyectos.length}</p><p className="mt-1.5 text-xs text-muted-foreground">Proyectos</p>
        </CardContent></Card>
      </div>

      {mios.length > 0 && (
        <Card><CardContent className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-extrabold uppercase">Tu progreso</h2>
            {conEstilos && (
              <div className="flex gap-1.5" role="group" aria-label="Qué mostrar en el gráfico">
                {(['primero', 'top'] as Serie[]).map((s) => (
                  <button key={s} type="button" aria-pressed={visibles[s]} onClick={() => alternar(s)}
                    className={cn('flex h-9 items-center gap-1.5 rounded-full border border-input px-3 text-xs font-medium', !visibles[s] && 'opacity-45')}>
                    <i className="size-2.5 rounded-full" style={{ background: COLOR_SERIE[s] }} />
                    {s === 'top' ? 'De top' : 'De primero'} <b>{n(s)}</b>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Histograma cuenta={cuenta} visibles={conEstilos ? visibles : { primero: true, top: true }} g={g} />
        </CardContent></Card>
      )}

      <section className="pt-3">
        <h2 className="mb-2 font-heading text-2xl font-extrabold uppercase">Tus proyectos {misProyectos.length > 0 && <span className="text-muted-foreground">({misProyectos.length})</span>}</h2>
        {misProyectos.length
          ? <ul className="divide-y rounded-xl bg-card">
              {misProyectos.map((v) => (
                <Fila key={v.id} v={v} g={g}
                  meta={[v.sector, `desde ${hace(proyectos.get(v.id)!)}`, !v.activa && t('desmontada', g)].filter(Boolean).join(' · ')}
                  derecha={<GradoOficial g={g} grado={v.grado} className="mr-1" />} />
              ))}
            </ul>
          : <p className="rounded-xl bg-card p-3 text-sm text-muted-foreground">{t('sinProyectos', g)}</p>}
      </section>

      <section className="pt-3">
        <h2 className="mb-2 font-heading text-2xl font-extrabold uppercase">{t('tusEncadenes', g)} {mios.length > 0 && <span className="text-muted-foreground">({mios.length})</span>}</h2>
        {mios.length
          ? <ul className="divide-y rounded-xl bg-card">
              {mios.map((e) => {
                const v = vias.get(e.via_id)!
                return (
                  <Fila key={e.id} v={v} g={g} grado={v.grado} meta={[g.tipo === 'boulder' && v.sector, textoEstilo(e.estilo), hace(e.fecha)].filter(Boolean).join(' · ')}
                    derecha={<>
                      {e.grado_sugerido && <Opinion g={g} valor={e.grado_sugerido} />}
                      <Button variant="ghost" size="icon" className="text-muted-foreground" aria-label="Compartir"
                        onClick={(ev) => { ev.preventDefault(); setCompartiendo(e) }}><Share /></Button>
                    </>} />
                )
              })}
            </ul>
          : <p className="rounded-xl bg-card p-3 text-sm text-muted-foreground">Todavía no opinaste con tu cuenta.</p>}
      </section>

      {compartiendo && data && (
        <Compartir v={conConsenso(vias.get(compartiendo.via_id)!, data.encadenes, g)} g={g} e={compartiendo} alCerrar={() => setCompartiendo(null)} />
      )}
    </>
  )
}

// En oscuro la pastilla resalta demasiado en una lista larga: queda el punto de color y el nombre, en letra común.
const PUNTO_Y_TEXTO = 'dark:mr-1 dark:gap-1.5 dark:bg-transparent dark:px-0 dark:font-sans dark:text-xs dark:font-medium dark:ring-0'

// En boulder el nombre ya dice el color de las tomas: va sin el punto (al lado de la dificultad, que también es
// un color, confundiría) y sin el sector, que está abajo.
function Fila({ v, g, meta, derecha, grado }: { v: Via; g: Gimnasio; meta: string; derecha: React.ReactNode; grado?: string }) {
  const boulder = g.tipo === 'boulder'
  return (
    <li className="flex items-center gap-2 pr-1.5">
      <Link to={`/via/${encodeURIComponent(v.id)}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-3">
        {!boulder && <span className="size-2.5 shrink-0 rounded-full ring-1 ring-foreground/20 dark:ring-foreground/50" style={estiloPresa(v.color) || { background: 'var(--muted)' }} />}
        <span className="min-w-0">
          <span className="block truncate font-semibold">{tituloVia(boulder ? { ...v, sector: '' } : v, g)}</span>
          {/* Con la etiqueta el renglón es más largo: si no entra, sigue abajo en vez de cortarse. */}
          <span className={cn('block text-xs text-muted-foreground', grado ? 'mt-0.5 leading-5' : 'truncate')}>
            {grado && <GradoOficial g={g} grado={grado} className={cn('mr-1.5 h-[18px] align-middle text-sm', colorGrado(g, grado) && PUNTO_Y_TEXTO)} />}
            {grado && colorGrado(g, grado) && <span className="mr-1 hidden align-middle dark:inline" aria-hidden="true">·</span>}
            <span className={cn(grado && 'align-middle')}>{meta}</span>
          </span>
        </span>
      </Link>
      {derecha}
    </li>
  )
}

function LogoGoogle() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z" />
    </svg>
  )
}
