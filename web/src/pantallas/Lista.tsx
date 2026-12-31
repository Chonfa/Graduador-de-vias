import { useMemo } from 'react'
import { ArrowDownUp, Check, LayoutGrid, List, ListFilter, SlidersHorizontal, Star, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Aviso } from '@/components/Aviso'
import { DesmontarSector } from '@/components/DesmontarSector'
import { CeldaVia, TarjetaVia } from '@/components/TarjetaVia'
import { useDatos } from '@/lib/datos'
import { cambiarFiltros, useFiltros } from '@/lib/filtros'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { ORDENES, conConsenso, colorGrado, type Orden } from '@/lib/grados'
import { plural, t } from '@/lib/textos'
import { esMio, useQuien } from '@/lib/yo'
import { useCuenta } from '@/lib/cuenta'
import { cn } from '@/lib/utils'

/** Píldora de filtro (sectores, «Sin encadenar», «Desmontadas»). Elegida = negra, nunca naranja. */
function Chip({ activo, onClick, children, className }: { activo: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <Button size="sm" variant="outline" aria-pressed={activo} onClick={onClick}
      className={cn('shrink-0 rounded-full border-transparent', className)}>
      {children}
    </Button>
  )
}

export function Lista() {
  const { data, isPending } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  const filtro = useFiltros()
  const quien = useQuien()
  const { proyectos } = useCuenta()
  const conocido = !!(quien.usuarioId || quien.nombre)

  const vias = useMemo(
    () => (data && g ? data.vias.filter((v) => v.gimnasio_id === g.id).map((v) => conConsenso(v, data.encadenes, g)) : []),
    [data, g],
  )
  const mias = useMemo(() => new Set(data?.encadenes.filter((e) => esMio(e, quien)).map((e) => e.via_id)), [data, quien.usuarioId, quien.nombre]) // eslint-disable-line react-hooks/exhaustive-deps

  const galeria = filtro.vista === 'galeria'
  // Galería: 2 columnas en el celular y 3 desde 640 px (cada foto sigue midiendo unos 190 px o más).
  const grilla = galeria ? 'grid grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-3' : 'space-y-2'

  if (isPending || !g) {
    return <div className={grilla}>{Array.from({ length: galeria ? 6 : 4 }, (_, i) => <Skeleton key={i} className={cn('rounded-xl', galeria ? 'aspect-square' : 'h-[84px]')} />)}</div>
  }

  // Los sectores del gimnasio, más cualquier otro que haya quedado cargado a mano antes.
  const sectores = [...g.sectores, ...[...new Set(vias.map((v) => v.sector).filter((s) => s && !g.sectores.includes(s)))].sort()]
  // «Mis proyectos» aparece solo si hay alguno en este gimnasio.
  const conProyectos = vias.some((v) => proyectos.has(v.id))
  const soloProyectos = filtro.proyectos && conProyectos
  // Solo cuentan las dificultades de este gimnasio (cada uno tiene su escala).
  const elegidos = filtro.grados.filter((x) => g.grados.includes(x))
  const filtradas = vias
    .filter((v) => v.activa === !filtro.desmontadas &&
      (!filtro.sector || v.sector === filtro.sector) &&
      (!filtro.sinEncadenar || !conocido || !mias.has(v.id)) &&
      (!soloProyectos || proyectos.has(v.id)) &&
      (!elegidos.length || elegidos.includes(v.grado)))
    .sort(ORDENES[filtro.orden])
  // Todo lo que está filtrando, en una línea: aunque un filtro quede fuera de la vista, se sabe que está puesto.
  const activos = [
    soloProyectos && 'Mis proyectos', filtro.sinEncadenar && conocido && t('sinEncadenar', g), filtro.sector,
    ...g.grados.filter((x) => elegidos.includes(x)), filtro.desmontadas && t('desmontadas', g),
  ].filter(Boolean)
  const limpiar = () => cambiarFiltros({ grados: [], sector: '', proyectos: false, sinEncadenar: false, desmontadas: false })
  // Con un sector elegido, cuenta solo las de ese sector.
  const cuantos = (x: string) => vias.filter((v) => v.activa === !filtro.desmontadas && (!filtro.sector || v.sector === filtro.sector) && v.grado === x).length
  // En el menú, las dificultades que tienen alguna vía ahí (y las ya marcadas, aunque no queden).
  const conVias = g.grados.filter((x) => cuantos(x) > 0 || elegidos.includes(x))

  const ordenes: [Orden, string][] = [
    ['nuevas', t('masNuevas', g)], ['encadenadas', t('masEncadenadas', g)], ['puntaje', t('mejorPuntuadas', g)], ['viejas', t('masViejas', g)],
  ]

  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        {/* Con tres botones al lado, en celulares angostos el título completo no entra: queda «Vías» / «Bloques» (la cantidad sigue al lado). */}
        <h1 className="@container flex min-w-0 flex-1 items-center gap-2 font-heading text-3xl font-extrabold uppercase">
          <span className="truncate">
            <span className={cn('hidden', filtro.desmontadas ? '@[12.25rem]:inline' : g.tipo === 'boulder' ? '@[16rem]:inline' : '@[13rem]:inline')}>{t(filtro.desmontadas ? 'desmontadas' : 'actuales', g)}</span>
            <span className={filtro.desmontadas ? '@[12.25rem]:hidden' : g.tipo === 'boulder' ? '@[16rem]:hidden' : '@[13rem]:hidden'}>{t('vias', g)}</span>
          </span>
          <Badge title={plural(filtradas.length, t('via', g), t('vias', g))}>{filtradas.length}</Badge>
        </h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label={elegidos.length ? `Filtrar por dificultad (${elegidos.length})` : 'Filtrar por dificultad'}>
              <SlidersHorizontal />
              {elegidos.length > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-card" />}
            </Button>
          </DropdownMenuTrigger>
          {/* Se pueden marcar varias: el menú queda abierto al tocar cada una. */}
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Dificultad</DropdownMenuLabel>
            {conVias.map((x) => {
              const marcado = elegidos.includes(x)
              return (
                <DropdownMenuCheckboxItem key={x} checked={marcado} onSelect={(e) => e.preventDefault()}
                  onCheckedChange={() => cambiarFiltros({ grados: marcado ? elegidos.filter((y) => y !== x) : [...elegidos, x] })}
                  className="min-h-11 gap-2.5 pr-2 [&>[data-slot=dropdown-menu-checkbox-item-indicator]]:hidden">
                  <span className={cn('grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] border-input', marcado && 'border-foreground bg-foreground text-background')}>
                    {marcado && <Check className="size-3!" strokeWidth={3.5} style={{ stroke: "var(--background)" }} />}
                  </span>
                  {colorGrado(g, x)
                    ? <><span className="size-3.5 shrink-0 rounded-full ring-1 ring-foreground/15" style={{ background: colorGrado(g, x) }} />{x}</>
                    : <span className="font-heading text-lg leading-none font-extrabold">{x}</span>}
                  <span className="ml-auto text-xs text-muted-foreground">{cuantos(x)}</span>
                </DropdownMenuCheckboxItem>
              )
            })}
            {elegidos.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="min-h-11 font-medium" onSelect={() => cambiarFiltros({ grados: [] })}><X />Limpiar</DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label={filtro.orden !== 'nuevas' ? 'Ordenar (cambiado)' : 'Ordenar'}>
              <ArrowDownUp />
              {/* Un punto naranja avisa que no está en el orden de siempre. */}
              {filtro.orden !== 'nuevas' && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-card" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ordenar por</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={filtro.orden} onValueChange={(o) => cambiarFiltros({ orden: o as Orden })}>
              {ordenes.map(([o, texto]) => <DropdownMenuRadioItem key={o} value={o}>{texto}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Un solo botón alterna la vista; el ícono muestra a cuál se pasa. */}
        <Button variant="outline" size="icon" aria-label={galeria ? 'Ver en lista' : 'Ver en galería'} title={galeria ? 'Ver en lista' : 'Ver en galería'}
          onClick={() => cambiarFiltros({ vista: galeria ? 'lista' : 'galeria' })}>
          {galeria ? <List /> : <LayoutGrid />}
        </Button>
      </div>

      <div role="group" aria-label="Filtrar por sector" className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
        {conProyectos && (
          <Chip activo={soloProyectos} onClick={() => cambiarFiltros({ proyectos: !filtro.proyectos })}>
            <Star className={cn(!soloProyectos && 'text-estrella')} />Mis proyectos
          </Chip>
        )}
        {conocido && (
          <Chip activo={filtro.sinEncadenar} onClick={() => cambiarFiltros({ sinEncadenar: !filtro.sinEncadenar })}>
            {t('sinEncadenar', g)}
          </Chip>
        )}
        {sectores.map((s) => (
          // Tocar el sector elegido lo desmarca y vuelven a verse todas.
          <Chip key={s} activo={filtro.sector === s} onClick={() => cambiarFiltros({ sector: filtro.sector === s ? '' : s })}>{s}</Chip>
        ))}
        <Chip activo={filtro.desmontadas} onClick={() => cambiarFiltros({ desmontadas: !filtro.desmontadas })} className={cn(!filtro.desmontadas && 'text-muted-foreground')}>
          {t('desmontadas', g)}
        </Chip>
      </div>

      {activos.length > 0 && (
        <div className="-mt-1 mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <ListFilter className="size-3.5 shrink-0" />
          <b className="truncate font-semibold text-foreground">{activos.join(', ')}</b>
          {filtradas.length > 0 && <Button variant="ghost" size="xs" className="ml-auto text-foreground after:absolute after:-inset-2" onClick={limpiar}><X />Limpiar</Button>}
        </div>
      )}

      {filtro.sector && !filtro.desmontadas && (
        <DesmontarSector key={filtro.sector} g={g} sector={filtro.sector} activas={vias.filter((v) => v.activa && v.sector === filtro.sector)} visibles={filtradas.length} />
      )}

      {filtradas.length ? (
        // Mismos datos, filtros y orden en las dos vistas: solo cambia el componente de cada elemento.
        <ul className={grilla}>
          {filtradas.map((v) => {
            const Item = galeria ? CeldaVia : TarjetaVia
            return <li key={v.id} className="min-w-0"><Item v={v} g={g} hecha={conocido && mias.has(v.id)} proyecto={proyectos.has(v.id)} /></li>
          })}
        </ul>
      ) : (
        <Aviso titulo={!vias.length ? t('noHay', g) : activos.length === 1 && filtro.sinEncadenar && conocido ? t('todas', g) : t('noCoinciden', g)}
          accion={activos.length > 0 && <Button variant="outline" onClick={limpiar}><X />Limpiar filtros</Button>} />
      )}
    </>
  )
}
