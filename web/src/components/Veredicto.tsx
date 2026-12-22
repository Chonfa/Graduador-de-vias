import { ArrowDown, ArrowUp, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { fraseSensacion } from '@/lib/grados'
import type { ViaConDatos } from '@/lib/tipos'

const TEXTOS = {
  blanda: 'Parece más blanda',
  justa: 'Bien graduada',
  dura: 'Parece más dura',
}
// El sentido lo dan la flecha y el texto, no el color: en algunos gimnasios rojo, verde y azul son grados.
const ICONOS = { blanda: ArrowDown, justa: Check, dura: ArrowUp }

/** Qué opina la gente de la vía, en corto (o «Sin opiniones»). El grado y los votos van en la vía.
 *  Por sensación, si a la gente le parece normal no dice nada. */
export function Veredicto({ v }: { v: ViaConDatos }) {
  if (!v.votos || !v.veredicto) return <Badge variant="suave">Sin opiniones</Badge>
  const texto = v.sensacion ? fraseSensacion(v) : TEXTOS[v.veredicto]
  if (!texto) return null
  const Icono = ICONOS[v.veredicto]
  return <Badge><Icono />{texto}</Badge>
}
