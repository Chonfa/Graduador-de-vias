import { useEffect, useReducer, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BorrarOpinion } from '@/components/BorrarOpinion'
import { GradoOficial } from '@/components/Etiquetas'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CLAVE_DATOS, useRefrescar } from '@/lib/datos'
import { SENSACIONES, nombreGrado, textoEstilo, textoOpinion } from '@/lib/grados'
import { guardar } from '@/lib/almacen'
import { medir } from '@/lib/medir'
import { rpc } from '@/lib/supabase'
import { hace, plural, t } from '@/lib/textos'
import { ajenas, claveCelular, nombreGuardado, propias } from '@/lib/yo'
import { sacarProyecto, useCuenta } from '@/lib/cuenta'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import type { Datos, Encadene, Gimnasio, ViaConDatos } from '@/lib/tipos'

const Opcional = () => <span className="font-normal text-muted-foreground">(opcional)</span>

/** Botón de una sola opción (estilo, grado, sensación). Elegido = negro. */
function Opcion({ activo, onClick, children, className }: { activo: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <Button type="button" variant="outline" aria-pressed={activo} onClick={onClick}
      className={cn('flex-1', className)}>
      {children}
    </Button>
  )
}

/** Aviso debajo del nombre cuando alguien ya opinó con el mismo. */
function NombreRepetido({ e, tipo, alConfirmar, alNegar }: { e: Encadene; tipo: 'vieja' | 'otra'; alConfirmar: () => void; alNegar: () => void }) {
  return (
    <div role="status" className="rounded-lg bg-secondary p-3 text-sm">
      <p className="font-semibold">{tipo === 'vieja' ? `Ya hay una opinión de ${e.escalador}` : `Otra persona ya opinó como ${e.escalador}`}</p>
      <p className="text-muted-foreground">
        {tipo === 'vieja' ? `Es ${/^\d/.test(hace(e.fecha)) ? 'del' : 'de'} ${hace(e.fecha)}. ¿La hiciste vos?` : `Agregale algo a tu nombre para distinguirte. Por ejemplo, «${e.escalador} G.»`}
      </p>
      {tipo === 'vieja' && (
        <div className="mt-3 flex gap-2">
          <Button type="button" variant="outline" className="flex-1 px-2" onClick={alConfirmar}>Sí, cambiarla</Button>
          <Button type="button" variant="outline" className="flex-1 px-2" onClick={alNegar}>No es mía</Button>
        </div>
      )}
    </div>
  )
}

// Con «inicial» edita lo que ya cargó: arranca con sus datos y el nombre no se cambia
// (la base reemplaza la opinión de ese nombre en esta vía).
export function FormEncadene({ v, g, inicial, alCerrar, alCompartir, alDescartar }: {
  v: ViaConDatos; g?: Gimnasio; inicial?: Encadene; alCerrar: () => void; alCompartir: (e: Encadene) => void; alDescartar?: () => void
}) {
  const refrescar = useRefrescar()
  const cliente = useQueryClient()
  const { listo, sesion, perfil } = useCuenta()
  const [nombre, setNombre] = useState(inicial?.escalador || nombreGuardado() || '')
  // El nombre se compara al dejar de escribir, no con cada letra («Lau» de camino a «Laura»). No al salir
  // del campo: el aviso correría el formulario justo al tocar un botón, y el toque se perdería.
  const [nombreVisto, setNombreVisto] = useState(nombre)
  useEffect(() => {
    const espera = setTimeout(() => setNombreVisto(nombre), 600)
    return () => clearTimeout(espera)
  }, [nombre])
  const [, redibujar] = useReducer((n: number) => n + 1, 0)
  const [confirmada, setConfirmada] = useState('')
  const [estilo, setEstilo] = useState(inicial?.estilo || '')
  const [grado, setGrado] = useState(inicial?.grado_sugerido || '')
  const [estrellas, setEstrellas] = useState(Number(inicial?.estrellas) || 0)
  const [comentario, setComentario] = useState(inicial?.comentario || '')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const estilos = g?.estilos || []
  const grados = g?.grados || []
  // Botones con los 7 grados alrededor del marcado; el resto queda en el desplegable.
  // Si el gimnasio pide la sensación, son tres botones: Suave, Normal, Duro.
  const i = grados.indexOf(v.grado)
  const desde = Math.max(0, Math.min(i - 3, grados.length - 7))
  const cercanos = v.sensacion ? Object.keys(SENSACIONES) : grados.slice(desde, desde + 7)
  const otros = v.sensacion ? [] : grados.filter((x) => !cercanos.includes(x))

  // ¿Ya hay en esta vía una opinión sin cuenta con el mismo nombre, que no se sabe si es de este celular?
  // «vieja»: de antes de las claves, se pregunta. «otra»: es de otra persona, hay que usar otro nombre.
  // Con cuenta, las de otra persona no molestan: quedan las dos.
  function repetida(como: string) {
    const igual = (x: string) => x.trim().toLowerCase() === como.trim().toLowerCase()
    const e = inicial?.usuario_id ? undefined : v.encadenes.find((x) => !x.usuario_id && igual(x.escalador))
    if (!e || propias.ids.has(e.id) || confirmada === e.id) return null
    if (e.con_clave || ajenas.ids.has(e.id)) return sesion ? null : { e, tipo: 'otra' as const }
    return { e, tipo: 'vieja' as const }
  }
  const choque = repetida(perfil?.nombre || nombreVisto)

  function noEsMia(e: Encadene) {
    ajenas.anotar(e.id)
    setError('')
    if (inicial) return alDescartar?.() // sigue como opinión nueva
    redibujar()
    if (!sesion) document.getElementById('escalador')?.focus()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    // Con cuenta, el nombre sale del perfil y no se pregunta.
    if (sesion && !perfil) return setError('Para opinar con tu cuenta, primero elegí tu nombre')
    const escalador = perfil?.nombre || nombre.trim()
    if (!escalador) return setError('Falta tu nombre')
    setNombreVisto(nombre)
    const r = repetida(escalador)
    if (r?.tipo === 'vieja') return setError(`Antes de enviar, contanos si la opinión de ${r.e.escalador} es tuya`)
    if (r && ajenas.ids.has(r.e.id)) return setError('Agregale algo a tu nombre para distinguirte')
    if (estilos.length && !estilo) return setError(`Elegí ${t('comoEncadenaste', g).slice(1, -1).toLowerCase()}`)
    setEnviando(true)
    try {
      if (!sesion) guardar('escalador', escalador)
      const id = await rpc<string | null>('encadenar', {
        via_id: v.id, escalador, estilo: estilo || null,
        grado_sugerido: grado, estrellas: estrellas || null, comentario,
        clave: claveCelular(), reemplazar: !!confirmada,
      })
      if (id && !sesion) propias.anotar(id)
      if (!inicial) medir('Envió su opinión', g?.id, !!sesion)
      sacarProyecto(v.id) // la base ya la sacó de los proyectos
      await refrescar()
      // Recién opinó: el aviso ofrece compartirlo, sin interrumpir.
      const datos = cliente.getQueryData<Datos>(CLAVE_DATOS)
      const mia = datos?.encadenes.find((x) => x.id === id)
      toast.success(inicial ? 'Listo, tu opinión quedó actualizada' : '¡Gracias! Tu opinión quedó guardada', mia && !inicial ? {
        duration: 7000, action: { label: 'Compartir', onClick: () => alCompartir(mia) },
      } : undefined)
      alCerrar()
    } catch (err) {
      setError((err as Error).message)
      refrescar() // por si alguien opinó mientras tanto con el mismo nombre
      setEnviando(false)
    }
  }

  return (
    <Card id="form-encadene" className="scroll-mt-20 gap-4">
      <CardHeader><CardTitle className="font-heading text-2xl leading-none font-extrabold uppercase">{inicial ? 'Editar tu opinión' : '¡Bien ahí! Contanos'}</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={enviar} className="grid gap-5">
          {inicial && !perfil ? (
            <p className="text-sm text-muted-foreground">Opinás como <b className="text-foreground">{inicial.escalador}</b></p>
          ) : perfil ? (
            <p className="text-sm text-muted-foreground">
              Opinás como <b className="text-foreground">{perfil.nombre}</b> · <Link to="/cuenta" className="text-enlace underline-offset-4 hover:underline">cambiar</Link>
            </p>
          ) : sesion ? (
            <p className="text-sm text-muted-foreground">
              Para opinar con tu cuenta, primero <Link to="/cuenta" className="text-enlace underline-offset-4 hover:underline">elegí tu nombre</Link>.
            </p>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="escalador">Tu nombre</Label>
              <Input id="escalador" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} autoComplete="nickname" autoFocus={!nombre} />
              {choque && <NombreRepetido {...choque} alConfirmar={() => { setConfirmada(choque.e.id); setError('') }} alNegar={() => noEsMia(choque.e)} />}
              {listo && (
                <p className="text-xs text-muted-foreground">
                  ¿Querés que nadie más pueda usar tu nombre? <Link to="/cuenta" className="text-enlace underline-offset-4 hover:underline">Entrá con Google</Link> (es opcional).
                </p>
              )}
            </div>
          )}

          {choque && (inicial || sesion) && <NombreRepetido {...choque} alConfirmar={() => { setConfirmada(choque.e.id); setError('') }} alNegar={() => noEsMia(choque.e)} />}

          {estilos.length > 0 && (
            <div className="grid gap-2">
              <Label>{t('comoEncadenaste', g)}</Label>
              <div className="flex gap-2" role="radiogroup">
                {estilos.map((x) => <Opcion key={x} activo={estilo === x} onClick={() => { setEstilo(x); setError('') }}>{textoEstilo(x)}</Opcion>)}
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label>{v.sensacion ? `¿Cómo te pareció para ser un ${nombreGrado(v, g)}?` : '¿Qué grado pensás que es?'} <Opcional /></Label>
            {!v.sensacion && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">{t('estaMarcada', g)} <GradoOficial g={g} grado={v.grado} /></p>
            )}
            <div className={cn('grid gap-2', v.sensacion ? 'grid-cols-3' : 'grid-cols-4')}>
              {cercanos.map((x) => (
                // Tocar otra vez el elegido lo borra (es opcional).
                <Opcion key={x} activo={grado === x} onClick={() => setGrado(grado === x ? '' : x)}
                  className="font-heading text-lg font-extrabold">
                  {textoOpinion(g, x)}
                </Opcion>
              ))}
              {otros.length > 0 && (
                <Select value={otros.includes(grado) ? grado : ''} onValueChange={setGrado}>
                  <SelectTrigger className="w-full gap-0.5 px-2 font-medium max-[379px]:justify-center max-[379px]:[&_svg]:hidden" aria-label="Otro grado"><SelectValue placeholder="Otro…" /></SelectTrigger>
                  <SelectContent>{otros.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                </Select>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>{t('queTePareció', g)} <Opcional /></Label>
            <div className="flex gap-1" role="group" aria-label="Puntaje de 1 a 5 estrellas">
              {[1, 2, 3, 4, 5].map((n) => (
                // Tocar la misma estrella otra vez borra el puntaje.
                <button key={n} type="button" aria-label={plural(n, 'estrella', 'estrellas')} aria-pressed={n === estrellas}
                  onClick={() => setEstrellas(estrellas === n ? 0 : n)}
                  className={cn('size-11 text-4xl leading-none transition-colors', n <= estrellas ? 'text-estrella' : 'text-muted-foreground/25')}>★</button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="comentario">Comentario <Opcional /></Label>
            <Input id="comentario" value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={500}
              placeholder="Ej: el crux es mucho más duro que el resto" />
          </div>

          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" className="max-[359px]:px-2.5" onClick={alCerrar}>Cancelar</Button>
            <Button type="submit" className="flex-1 max-[359px]:px-2" cargando={enviando && (inicial ? 'Guardando…' : 'Enviando…')}>{inicial ? 'Guardar cambios' : 'Enviar opinión'}</Button>
          </div>
        </form>
        {/* Las de antes de las claves no se sabe de quién son: se pueden borrar después de guardarlas como propias. */}
        {inicial && (inicial.usuario_id || propias.ids.has(inicial.id)) && <BorrarOpinion e={inicial} alBorrar={alCerrar} />}
      </CardContent>
    </Card>
  )
}
