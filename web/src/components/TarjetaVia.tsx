import { Link } from 'react-router'
import { CircleCheck, Sparkles, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Logo } from '@/components/Encabezado'
import { GradoOficial, Personal } from '@/components/Etiquetas'
import { Veredicto } from '@/components/Veredicto'
import { colorGrado, esNueva, textoPresa, tituloVia } from '@/lib/grados'
import { cn } from '@/lib/utils'
import { estiloPresa } from '@/lib/colores'
import { urlFoto } from '@/lib/supabase'
import { t } from '@/lib/textos'
import type { Gimnasio, ViaConDatos } from '@/lib/tipos'

type PropsVia = { v: ViaConDatos; g?: Gimnasio; hecha: boolean; proyecto?: boolean }

// Sobre la foto va solo el grado; el estado y el veredicto, al costado (así no tapan la presa de salida).
export function TarjetaVia({ v, g, hecha, proyecto }: PropsVia) {
  const subtitulo = [v.nombre && v.sector, v.nombre && textoPresa(v.color, g), v.armador && `por ${v.armador}`].filter(Boolean).join(' · ')
  return (
    <Link to={`/via/${encodeURIComponent(v.id)}`}
      className="flex overflow-hidden rounded-xl bg-card transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px active:brightness-[.97]">
      <div className="relative size-[84px] shrink-0 self-stretch bg-muted" style={{ minHeight: 84 }}>
        <FotoVia v={v} g={g} ancho={320} />
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-1 px-3 py-2.5">
        <p className="flex items-start gap-1.5 text-sm font-semibold leading-snug">
          {datosColor(v.color)}
          <span className="line-clamp-2">{tituloVia(v, g)}</span>
        </p>
        {subtitulo && <p className="truncate text-xs text-muted-foreground">{subtitulo}</p>}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {hecha
            ? <Personal icono={CircleCheck} color="text-ok">{t('encadenada', g)}</Personal>
            : proyecto ? <Personal icono={Star} color="text-estrella">Proyecto</Personal>
            : esNueva(v) && <Badge><Sparkles />{t('nueva', g)}</Badge>}
          <Veredicto v={v} />
          {v.estrellas_votos > 0 && <span className="text-xs font-semibold"><span className="text-estrella">★</span> {String(Math.round(v.estrellas * 10) / 10).replace('.', ',')}</span>}
        </div>
      </div>
    </Link>
  )
}

/** La misma vía en la galería: foto cuadrada grande, el grado sobre la foto y el nombre en una línea.
 *  Lo tuyo va como un círculo chico arriba a la izquierda (el grado ocupa la esquina de abajo). */
export function CeldaVia({ v, g, hecha, proyecto }: PropsVia) {
  const estado = hecha ? { Icono: CircleCheck, color: 'text-ok', texto: t('encadenada', g) }
    : proyecto ? { Icono: Star, color: 'text-estrella', texto: 'Proyecto' } : null
  // En boulder el sector va abajo: al lado de «Tomas amarillas» no entra y quedaría cortado.
  const aparte = g?.tipo === 'boulder' && !!v.sector
  return (
    <Link to={`/via/${encodeURIComponent(v.id)}`}
      className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px active:brightness-[.97]">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        <FotoVia v={v} g={g} ancho={640} grande />
        {estado && (
          <span className="absolute top-1.5 left-1.5 grid size-7 place-items-center rounded-full bg-card/90" title={estado.texto}>
            <estado.Icono className={cn('size-[18px]', estado.color)} strokeWidth={2.5} aria-hidden="true" />
            <span className="sr-only">{estado.texto}</span>
          </span>
        )}
      </div>
      <p className={cn('mt-1.5 flex items-center gap-1.5 px-0.5 text-sm font-semibold leading-snug', !aparte && 'mb-1')}>
        {datosColor(v.color, 'mt-0')}
        <span className="truncate">{tituloVia(aparte ? { ...v, sector: '' } : v, g)}</span>
      </p>
      {aparte && <p className="mb-1 truncate px-0.5 text-xs text-muted-foreground">{v.sector}</p>}
    </Link>
  )
}

/** La foto (o el logo si no hay) con el grado encima, abajo a la derecha. */
function FotoVia({ v, g, ancho, grande }: { v: ViaConDatos; g?: Gimnasio; ancho: number; grande?: boolean }) {
  return (
    <>
      {v.foto
        ? <img src={urlFoto(v.foto, ancho)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        : <div className="absolute inset-0 grid place-items-center opacity-30"><Logo className={grande ? 'size-12' : 'size-8'} /></div>}
      {/* En la foto chica de la fila, «Amarillo» con su punto solo entra en el tamaño chico. */}
      <GradoOficial g={g} grado={v.grado} tam={!grande && colorGrado(g, v.grado) ? 's' : 'm'} sobreFoto
        className={cn('absolute', grande ? 'right-2 bottom-2' : colorGrado(g, v.grado) ? 'right-1 bottom-1' : 'right-1.5 bottom-1.5')} />
    </>
  )
}

function datosColor(nombre: string, className = 'mt-1') {
  const estilo = estiloPresa(nombre)
  return estilo ? <span className={cn(className, 'size-2.5 shrink-0 rounded-full ring-1 ring-foreground/20 dark:ring-foreground/50')} style={estilo} aria-hidden="true" /> : null
}
