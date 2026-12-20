import { useMemo, useState } from 'react'
import { ArrowDownUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TarjetaVia } from '@/components/TarjetaVia'
import { useDatos } from '@/lib/datos'
import { cambiarFiltros, useFiltros } from '@/lib/filtros'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { ORDENES, conConsenso, colorGrado, textoSobre, type Orden } from '@/lib/grados'
import { normalizar, plural, t } from '@/lib/textos'
import { leer } from '@/lib/almacen'
import { cn } from '@/lib/utils'
import type { Encadene } from '@/lib/tipos'

/** Botón tipo pastilla para los filtros (sectores, «Sin encadenar», «Desmontadas»). */
function Chip({ activo, onClick, children, className }: { activo: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <Button size="sm" variant={activo ? 'default' : 'outline'} aria-pressed={activo} onClick={onClick}
      className={cn('h-8 shrink-0 rounded-full px-3.5', activo && 'bg-foreground text-background hover:bg-foreground/90', className)}>
      {children}
    </Button>
  )
}

// Una opinión es "mía" si la hice con el nombre que usé en este celular.
// TODO (fase de cuentas): con cuenta, comparar por usuario_id.
function esMio(e: Encadene, nombre: string | null) {
  return !e.usuario_id && !!nombre && normalizar(e.escalador) === normalizar(nombre)
}

export function Lista() {
  const { data, isPending } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  const filtro = useFiltros()
  const [verColores, setVerColores] = useState(!!filtro.grado)
  const nombre = leer('escalador')
  const conocido = !!nombre

  const vias = useMemo(
    () => (data && g ? data.vias.filter((v) => v.gimnasio_id === g.id).map((v) => conConsenso(v, data.encadenes, g)) : []),
    [data, g],
  )
  const mias = useMemo(() => new Set(data?.encadenes.filter((e) => esMio(e, nombre)).map((e) => e.via_id)), [data, nombre])

  if (isPending || !g) {
    return <div className="space-y-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[115px] rounded-xl" />)}</div>
  }

  const activas = vias.filter((v) => v.activa)
  // Los sectores del gimnasio, más cualquier otro que haya quedado cargado a mano antes.
  const sectores = [...g.sectores, ...[...new Set(vias.map((v) => v.sector).filter((s) => s && !g.sectores.includes(s)))].sort()]
  const colores = g.config?.colores
  const grado = colores && g.grados.includes(filtro.grado) ? filtro.grado : ''
  const filtradas = vias
    .filter((v) => v.activa === !filtro.desmontadas &&
      (!filtro.sector || v.sector === filtro.sector) &&
      (!filtro.sinEncadenar || !conocido || !mias.has(v.id)) &&
      (!grado || v.grado === grado))
    .sort(ORDENES[filtro.orden])
  const cuantos = (x: string) => vias.filter((v) => v.activa === !filtro.desmontadas && v.grado === x).length

  const ordenes: [Orden, string][] = [
    ['nuevas', t('masNuevas', g)], ['encadenadas', t('masEncadenadas', g)], ['puntaje', t('mejorPuntuadas', g)], ['viejas', t('masViejas', g)],
  ]

  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <h1 className="mr-auto flex min-w-0 items-center gap-2 font-heading text-3xl font-extrabold uppercase">
          <span className="truncate">{t('actuales', g)}</span>
          <Badge className="bg-foreground text-background" title={plural(activas.length, t('activa', g), t('activas', g))}>{activas.length}</Badge>
        </h1>
        {colores && (
          // Filtro por color: abre una fila con un círculo por grado. Cerrarla saca el filtro,
          // para que no queden bloques ocultos sin que se note.
          <Button variant="outline" size="icon-lg" aria-pressed={verColores} aria-label={grado ? `Filtrando: ${grado}` : 'Filtrar por color'}
            onClick={() => { if (verColores) cambiarFiltros({ grado: '' }); setVerColores(!verColores) }}>
            <span className="size-5 rounded-full ring-2 ring-background ring-offset-1 ring-offset-border"
              style={{ background: grado ? colores[grado] : `conic-gradient(${g.grados.map((x, i) => `${colores[x]} ${(i / g.grados.length) * 100}% ${((i + 1) / g.grados.length) * 100}%`).join(', ')})` }} />
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-lg" aria-label="Ordenar" className={cn(filtro.orden !== 'nuevas' && 'bg-foreground text-background')}>
              <ArrowDownUp />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ordenar por</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={filtro.orden} onValueChange={(o) => cambiarFiltros({ orden: o as Orden })}>
              {ordenes.map(([o, texto]) => <DropdownMenuRadioItem key={o} value={o}>{texto}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {colores && verColores && (
        <div role="group" aria-label="Filtrar por color" className="-mx-1 mb-2 flex gap-2.5 overflow-x-auto px-1 py-1">
          {g.grados.map((x) => {
            const hex = colorGrado(g, x) || '#ccc'
            const elegido = x === grado
            return (
              <button key={x} type="button" aria-pressed={elegido} title={x} aria-label={`${x}: ${cuantos(x)}`}
                onClick={() => cambiarFiltros({ grado: elegido ? '' : x })}
                className={cn('grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ring-1 ring-black/10 transition-opacity',
                  elegido && 'ring-3 ring-foreground ring-offset-2', grado && !elegido && 'opacity-35')}
                style={{ background: hex, color: textoSobre(hex) }}>
                {cuantos(x)}
              </button>
            )
          })}
        </div>
      )}

      <div role="group" aria-label="Filtrar por sector" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {conocido && (
          <Chip activo={filtro.sinEncadenar} onClick={() => cambiarFiltros({ sinEncadenar: !filtro.sinEncadenar })}
            className={cn(filtro.sinEncadenar && 'bg-primary text-primary-foreground hover:bg-primary/90')}>
            {t('sinEncadenar', g)}
          </Chip>
        )}
        {sectores.map((s) => (
          // Tocar el sector elegido lo desmarca y vuelven a verse todas.
          <Chip key={s} activo={filtro.sector === s} onClick={() => cambiarFiltros({ sector: filtro.sector === s ? '' : s })}>{s}</Chip>
        ))}
        <Chip activo={filtro.desmontadas} onClick={() => cambiarFiltros({ desmontadas: !filtro.desmontadas })} className="text-muted-foreground">
          {t('desmontadas', g)}
        </Chip>
      </div>

      {filtradas.length ? (
        <ul className="space-y-3">
          {filtradas.map((v) => <li key={v.id}><TarjetaVia v={v} g={g} hecha={conocido && mias.has(v.id)} /></li>)}
        </ul>
      ) : (
        <p className="py-16 text-center text-muted-foreground">
          {!vias.length ? t('noHay', g) : filtro.sinEncadenar && !grado && !filtro.desmontadas ? t('todas', g) : t('noCoinciden', g)}
        </p>
      )}
    </>
  )
}
