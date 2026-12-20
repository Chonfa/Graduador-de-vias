import { Card, CardContent } from '@/components/ui/card'
import { Veredicto } from '@/components/Veredicto'
import { SENSACIONES, textoDiferencia } from '@/lib/grados'
import { plural } from '@/lib/textos'
import { cn } from '@/lib/utils'
import type { Gimnasio, ViaConDatos } from '@/lib/tipos'

const FONDOS = { blanda: 'border-l-emerald-500', justa: 'border-l-sky-500', dura: 'border-l-red-500' }

/** Barras con cuántos votos tiene cada opción. */
function Barras({ barras, marcado }: { barras: [string, string, number][]; marcado?: string }) {
  const max = Math.max(...barras.map(([, , n]) => n), 1)
  return (
    <div className="mt-4 flex h-28 items-end gap-1.5" aria-label="Votos por opinión">
      {barras.map(([clave, texto, n]) => (
        <div key={clave} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="text-xs font-semibold text-muted-foreground">{n || ''}</span>
          <div className={cn('w-full rounded-t-md bg-muted', n && 'bg-foreground/70', clave === marcado && 'bg-primary')}
            style={{ height: `${Math.max((n / max) * 100, n ? 6 : 3)}%` }} />
          <span className={cn('text-xs font-medium', clave === marcado && 'text-primary')}>{texto}</span>
        </div>
      ))}
    </div>
  )
}

function contar(v: ViaConDatos, validas: string[]) {
  const cuenta: Record<string, number> = {}
  v.encadenes.filter((e) => validas.includes(e.grado_sugerido)).forEach((e) => (cuenta[e.grado_sugerido] = (cuenta[e.grado_sugerido] || 0) + 1))
  return cuenta
}

// El grado marcado ya está en la foto: acá va solo lo que dice la gente.
// El gráfico aparece solo si no todos opinan lo mismo.
export function Consenso({ v, g }: { v: ViaConDatos; g?: Gimnasio }) {
  if (!v.votos || !v.veredicto) {
    return (
      <Card><CardContent>
        <p className="font-semibold">Todavía nadie opinó</p>
        <p className="text-sm text-muted-foreground">
          {v.sensacion ? 'Si hiciste top, contá si te pareció suave, normal o duro para su color.' : 'Si la encadenaste, contá qué grado te pareció.'}
        </p>
      </CardContent></Card>
    )
  }
  const grados = g?.grados || []
  const cuenta = contar(v, v.sensacion ? Object.keys(SENSACIONES) : grados)
  let barras: [string, string, number][]
  if (v.sensacion) {
    barras = Object.entries(SENSACIONES).map(([s, texto]) => [s, texto, cuenta[s] || 0])
  } else {
    // De un grado abajo a uno arriba del rango votado (incluyendo el marcado).
    const indices = [v.grado, ...Object.keys(cuenta)].map((x) => grados.indexOf(x)).filter((i) => i >= 0)
    const desde = Math.max(0, Math.min(...indices) - 1)
    const hasta = Math.min(grados.length - 1, Math.max(...indices) + 1)
    barras = grados.slice(desde, hasta + 1).map((x) => [x, x, cuenta[x] || 0])
  }
  const distintos = Object.keys(cuenta).length
  return (
    <Card className={cn('border-l-4', FONDOS[v.veredicto])}>
      <CardContent>
        <div className="flex items-start gap-3">
          <div className="mr-auto">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">La gente dice</p>
            <p className={cn('font-heading text-4xl leading-none font-extrabold', v.sensacion && 'uppercase')}>{v.grado_consenso}</p>
          </div>
          <div className="flex flex-col items-end gap-1 text-right">
            <Veredicto v={v} conGrado={false} />
            <span className="text-xs text-muted-foreground">
              {v.diferencia && !v.sensacion ? `${textoDiferencia(v.diferencia)} · ` : ''}{plural(v.votos, 'opinión', 'opiniones')}
            </span>
          </div>
        </div>
        {distintos > 1 && <Barras barras={barras} marcado={v.sensacion ? undefined : v.grado} />}
        {distintos > 1 && !v.sensacion && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><span className="size-2.5 rounded-sm bg-primary" />Grado marcado</p>
        )}
      </CardContent>
    </Card>
  )
}
