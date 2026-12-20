import { ArrowDown, ArrowUp, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ViaConDatos } from '@/lib/tipos'

const TEXTOS = {
  blanda: ['Parece más blanda', 'Se siente más suave'],
  justa: ['Bien graduada', 'Se siente normal'],
  dura: ['Parece más dura', 'Se siente más duro'],
}
// El sentido lo dan la flecha y el texto, no el color: en algunos gimnasios rojo, verde y azul son grados.
const ICONOS = { blanda: ArrowDown, justa: Check, dura: ArrowUp }

/** Qué opina la gente de la vía, en corto (o «Sin opiniones»). El grado y los votos van en la vía. */
export function Veredicto({ v }: { v: ViaConDatos }) {
  if (!v.votos || !v.veredicto) return <Badge variant="suave">Sin opiniones</Badge>
  const Icono = ICONOS[v.veredicto]
  return <Badge><Icono />{TEXTOS[v.veredicto][v.sensacion ? 1 : 0]}</Badge>
}
