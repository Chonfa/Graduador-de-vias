import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Logo } from '@/components/Encabezado'
import { colorGrado, esNueva, tituloVia } from '@/lib/grados'
import { estiloPresa } from '@/lib/colores'
import { urlFoto } from '@/lib/supabase'
import { t } from '@/lib/textos'
import type { Gimnasio, ViaConDatos } from '@/lib/tipos'
import { Veredicto } from '@/components/Veredicto'

export function TarjetaVia({ v, g, hecha, proyecto }: { v: ViaConDatos; g?: Gimnasio; hecha: boolean; proyecto?: boolean }) {
  const color = colorGrado(g, v.grado)
  const subtitulo = [v.nombre && v.sector, v.nombre && v.color, v.armador && `por ${v.armador}`].filter(Boolean).join(' · ')
  return (
    <Link to={`/via/${encodeURIComponent(v.id)}`}
      className="flex overflow-hidden rounded-xl border bg-card shadow-xs transition-colors active:bg-muted">
      <div className="relative w-[115px] shrink-0 self-stretch bg-muted" style={{ minHeight: 115 }}>
        {v.foto
          ? <img src={urlFoto(v.foto, 320)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          : <div className="absolute inset-0 grid place-items-center opacity-30"><Logo className="size-9" /></div>}
        {hecha
          ? <Badge className="absolute top-1.5 left-1.5 bg-emerald-600 text-[10px] uppercase">✓ {t('encadenada', g)}</Badge>
          : proyecto ? <Badge className="absolute top-1.5 left-1.5 bg-amber-500 text-[10px] uppercase">★ Proyecto</Badge>
          : esNueva(v) && <Badge className="absolute top-1.5 left-1.5 text-[10px] uppercase">{t('nueva', g)}</Badge>}
        {color
          // Dificultad por color: triángulo en la esquina (el nombre, para lectores de pantalla).
          ? <span className="grado-esquina absolute right-0 bottom-0 size-10" style={{ '--c': color } as React.CSSProperties} title={v.grado}>
              <span className="sr-only">{v.grado}</span>
            </span>
          : <span className="absolute right-1.5 bottom-1.5 rounded-md bg-foreground/85 px-2 py-0.5 font-heading text-lg leading-none font-bold text-background">{v.grado}</span>}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-1.5 p-3">
        <p className="flex items-start gap-2 font-semibold leading-snug">
          {datosColor(v.color)}
          <span className="line-clamp-2">{tituloVia(v, g)}</span>
        </p>
        {subtitulo && <p className="truncate text-xs text-muted-foreground">{subtitulo}</p>}
        <div className="flex flex-wrap items-center gap-1.5">
          <Veredicto v={v} />
          {v.estrellas_votos > 0 && <span className="text-xs font-semibold text-amber-500">★ {String(Math.round(v.estrellas * 10) / 10).replace('.', ',')}</span>}
        </div>
      </div>
    </Link>
  )
}

function datosColor(nombre: string) {
  const estilo = estiloPresa(nombre)
  return estilo ? <span className="mt-1 size-3 shrink-0 rounded-full ring-1 ring-black/15" style={estilo} aria-hidden="true" /> : null
}
