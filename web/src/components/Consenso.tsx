import { Card, CardContent } from '@/components/ui/card'
import { Veredicto } from '@/components/Veredicto'
import { GradoOficial } from '@/components/Etiquetas'
import { SENSACIONES, fraseSensacion, textoDiferencia } from '@/lib/grados'
import { plural } from '@/lib/textos'
import { cn } from '@/lib/utils'
import type { Gimnasio, ViaConDatos } from '@/lib/tipos'

/** Barras con cuántos votos tiene cada opción: la del consenso en negro y el grado marcado, lleno abajo. */
function Barras({ barras, consenso, marcado, g }: { barras: [string, string, number][]; consenso?: string; marcado?: string; g?: Gimnasio }) {
  const max = Math.max(...barras.map(([, , n]) => n), 1)
  return (
    <div className="mt-3 flex h-28 items-end gap-1.5" aria-label="Votos por opinión">
      {barras.map(([clave, texto, n]) => (
        <div key={clave} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="text-xs font-semibold text-muted-foreground">{n || ''}</span>
          <div className={cn('w-full max-w-10 rounded-t-sm bg-muted', n && 'bg-foreground/25', texto === consenso && 'bg-foreground')}
            style={{ height: `${Math.max((n / max) * 100, n ? 6 : 3)}%` }} />
          {clave === marcado
            ? <GradoOficial g={g} grado={texto} />
            : <span className="flex h-5 items-center text-xs font-medium">{texto}</span>}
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
// Por sensación, si a la gente le parece normal no aparece: solo avisa cuando hay algo distinto.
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
  const frase = v.sensacion ? fraseSensacion(v) : v.grado_consenso
  if (!frase) return null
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
    <Card>
      <CardContent>
        <div className="flex items-start gap-3">
          <div className="mr-auto">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">La gente dice</p>
            {!v.sensacion && <p className="mt-0.5 font-heading text-5xl leading-none font-extrabold">{frase}</p>}
          </div>
          <div className="flex flex-col items-end gap-1 text-right">
            {!v.sensacion && <Veredicto v={v} />}
            <span className="text-xs text-muted-foreground">
              {v.diferencia && !v.sensacion ? `${textoDiferencia(v.diferencia)} · ` : ''}{plural(v.votos, 'opinión', 'opiniones')}
            </span>
          </div>
        </div>
        {/* La frase es más larga que un grado: va en su propio renglón. */}
        {v.sensacion && <p className="mt-1 font-heading text-3xl leading-none font-extrabold uppercase">{frase}</p>}
        {distintos > 1 && <Barras barras={barras} consenso={v.grado_consenso} marcado={v.sensacion ? undefined : v.grado} g={g} />}
        {distintos > 1 && !v.sensacion && (
          <p className="mt-2 text-xs text-muted-foreground">El grado lleno es el marcado.</p>
        )}
      </CardContent>
    </Card>
  )
}
