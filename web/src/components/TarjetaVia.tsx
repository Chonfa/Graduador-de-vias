import { Link } from 'react-router'
import { CircleCheck, Sparkles, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Logo } from '@/components/Encabezado'
import { GradoOficial, Personal } from '@/components/Etiquetas'
import { Veredicto } from '@/components/Veredicto'
import { colorGrado, esNueva, tituloVia } from '@/lib/grados'
import { estiloPresa } from '@/lib/colores'
import { urlFoto } from '@/lib/supabase'
import { t } from '@/lib/textos'
import type { Gimnasio, ViaConDatos } from '@/lib/tipos'

// Sobre la foto va solo el grado; el estado y el veredicto, al costado (así no tapan la presa de salida).
export function TarjetaVia({ v, g, hecha, proyecto }: { v: ViaConDatos; g?: Gimnasio; hecha: boolean; proyecto?: boolean }) {
  const color = colorGrado(g, v.grado)
  const subtitulo = [v.nombre && v.sector, v.nombre && v.color, v.armador && `por ${v.armador}`].filter(Boolean).join(' · ')
  return (
    <Link to={`/via/${encodeURIComponent(v.id)}`}
      className="flex overflow-hidden rounded-xl bg-card transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px active:brightness-[.97]">
      <div className="relative size-[84px] shrink-0 self-stretch bg-muted" style={{ minHeight: 84 }}>
        {v.foto
          ? <img src={urlFoto(v.foto, 320)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          : <div className="absolute inset-0 grid place-items-center opacity-30"><Logo className="size-8" /></div>}
        {color
          // Dificultad por color: triángulo en la esquina (el nombre, para lectores de pantalla).
          ? <span className="grado-esquina absolute right-0 bottom-0 size-9" style={{ '--c': color } as React.CSSProperties} title={v.grado}>
              <span className="sr-only">{v.grado}</span>
            </span>
          : <GradoOficial g={g} grado={v.grado} tam="m" sobreFoto className="absolute right-1.5 bottom-1.5" />}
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
          {v.estrellas_votos > 0 && <span className="text-xs font-semibold text-estrella">★ {String(Math.round(v.estrellas * 10) / 10).replace('.', ',')}</span>}
        </div>
      </div>
    </Link>
  )
}

function datosColor(nombre: string) {
  const estilo = estiloPresa(nombre)
  return estilo ? <span className="mt-1 size-2.5 shrink-0 rounded-full ring-1 ring-foreground/20 dark:ring-foreground/50" style={estilo} aria-hidden="true" /> : null
}
