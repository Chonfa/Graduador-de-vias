import { t } from '@/lib/textos'
import type { Gimnasio } from '@/lib/tipos'

export type Serie = 'primero' | 'top'
export const COLOR_SERIE: Record<Serie, string> = { primero: '#e8590c', top: '#3b6fd8' }

/** Barras apiladas por grado (de primero abajo, de top arriba), con ejes. */
export function Histograma({ cuenta, visibles, g }: {
  cuenta: Record<string, Record<Serie, number>>; visibles: Record<Serie, boolean>; g?: Gimnasio
}) {
  const todos = g?.grados || []
  const indices = Object.keys(cuenta).map((x) => todos.indexOf(x))
  if (!indices.length) return null
  const escala = todos.slice(Math.min(...indices), Math.max(...indices) + 1)
  // La escala vertical no cambia al ocultar una serie, para poder comparar.
  const maxReal = Math.max(1, ...escala.map((x) => (cuenta[x]?.primero || 0) + (cuenta[x]?.top || 0)))
  const paso = maxReal <= 5 ? 1 : maxReal <= 10 ? 2 : Math.ceil(maxReal / 5)
  const max = Math.ceil(maxReal / paso) * paso
  const W = 320, H = 170, L = 24, R = 4, T = 8, B = 22, pw = W - L - R, ph = H - T - B
  const ancho = pw / escala.length, barra = Math.max(4, Math.min(28, ancho - 6))
  const Y = (n: number) => T + ph - (n / max) * ph
  const chico = escala.length > 12
  const guias = Array.from({ length: max / paso + 1 }, (_, i) => i * paso)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('graficoGrados', g)} className="w-full text-[10px]">
      {guias.map((n) => (
        <g key={n}>
          <line x1={L} x2={W - R} y1={Y(n)} y2={Y(n)} className="stroke-border" strokeDasharray={n ? '2 3' : undefined} />
          <text x={L - 6} y={Y(n) + 3.5} textAnchor="end" className="fill-muted-foreground">{n}</text>
        </g>
      ))}
      {escala.map((x, k) => {
        const cx = L + k * ancho + ancho / 2, x0 = cx - barra / 2
        const p = visibles.primero ? cuenta[x]?.primero || 0 : 0, tp = visibles.top ? cuenta[x]?.top || 0 : 0
        // Segmentos con 2px de separación; el de arriba con las puntas redondeadas.
        const tramos = ([['primero', 0, p], ['top', p, tp]] as [Serie, number, number][]).filter(([, , n]) => n)
        return (
          <g key={x}>
            {tramos.map(([serie, desde, n], i) => {
              const y0 = Y(desde) - (i ? 1 : 0), y1 = Y(desde + n) + (i < tramos.length - 1 ? 1 : 0)
              const r = i === tramos.length - 1 ? Math.min(4, barra / 2, y0 - y1) : 0
              return (
                <path key={serie} fill={COLOR_SERIE[serie]}
                  d={`M${x0},${y0} V${y1 + r} q0,${-r} ${r},${-r} H${x0 + barra - r} q${r},0 ${r},${r} V${y0} Z`}>
                  <title>{`${x} · ${serie === 'top' ? 'de top' : 'de primero'}: ${n}`}</title>
                </path>
              )
            })}
            {(!chico || k % 2 === 0) && <text x={cx} y={H - 6} textAnchor="middle" className="fill-muted-foreground">{x}</text>}
          </g>
        )
      })}
    </svg>
  )
}
