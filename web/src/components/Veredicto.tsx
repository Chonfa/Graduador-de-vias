import { ArrowDown, ArrowUp, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ViaConDatos } from '@/lib/tipos'

const TEXTOS = {
  blanda: ['Parece más blanda', 'Se siente más suave'],
  justa: ['Bien graduada', 'Se siente normal'],
  dura: ['Parece más dura', 'Se siente más duro'],
}
const ESTILOS = {
  blanda: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  justa: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
  dura: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
}
const ICONOS = { blanda: ArrowDown, justa: Check, dura: ArrowUp }

/** Qué opina la gente de la vía (o «Sin opiniones»). */
export function Veredicto({ v, conGrado = true }: { v: ViaConDatos; conGrado?: boolean }) {
  if (!v.votos || !v.veredicto) return <Badge variant="secondary" className="font-medium text-muted-foreground">Sin opiniones</Badge>
  const Icono = ICONOS[v.veredicto]
  const extra = !conGrado ? '' : v.sensacion ? ` (${v.votos})` : ` · ${v.grado_consenso} (${v.votos})`
  return (
    <Badge className={ESTILOS[v.veredicto]}>
      <Icono />{TEXTOS[v.veredicto][v.sensacion ? 1 : 0]}{extra}
    </Badge>
  )
}
