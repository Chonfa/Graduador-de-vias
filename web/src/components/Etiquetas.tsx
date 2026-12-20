import { ArrowDown, ArrowUp, Minus, type LucideIcon } from 'lucide-react'
import { colorGrado, porSensacion, textoOpinion, textoSobre } from '@/lib/grados'
import { cn } from '@/lib/utils'
import type { Gimnasio } from '@/lib/tipos'

// El grado tiene una sola forma en toda la app (web/DISENO.md):
// lo oficial va lleno y lo que opina una persona, con borde.
const TAMANOS = {
  s: 'h-5 px-1.5 text-base',
  m: 'h-6 px-1.5 text-lg',
  l: 'h-9 px-2.5 text-[28px]',
}
type Tamano = keyof typeof TAMANOS
const BASE = 'inline-flex shrink-0 items-center gap-0.5 rounded-sm font-heading leading-none font-extrabold whitespace-nowrap'

/** El grado marcado: negro (crema en oscuro) o, si el gimnasio usa colores, del color del grado. */
export function GradoOficial({ g, grado, tam = 's', sobreFoto, className }: {
  g?: Gimnasio; grado: string; tam?: Tamano; sobreFoto?: boolean; className?: string
}) {
  const color = colorGrado(g, grado)
  return (
    <span className={cn(BASE, TAMANOS[tam], !color && 'bg-foreground text-background', sobreFoto && 'ring-2 ring-white', className)}
      style={color ? { background: color, color: textoSobre(color) } : undefined}>
      {grado}
    </span>
  )
}

const FLECHAS: Record<string, LucideIcon> = { dura: ArrowUp, normal: Minus, suave: ArrowDown }

/** Lo que opinó una persona: el grado con borde o, por sensación, la flecha y la palabra («↑ Duro»). */
export function Opinion({ g, valor, className }: { g?: Gimnasio; valor: string; className?: string }) {
  const Flecha = porSensacion(g) ? FLECHAS[valor] : undefined
  return (
    <span className={cn(BASE, TAMANOS.s, 'border-[1.5px] border-foreground text-foreground', Flecha && 'pl-1', className)}>
      {Flecha && <Flecha className="size-3.5" strokeWidth={3} aria-hidden="true" />}
      {textoOpinion(g, valor)}
    </span>
  )
}

/** Lo tuyo («Hice top», «Proyecto»): texto fuerte con un ícono de color, sin fondo. */
export function Personal({ icono: Icono, color, children }: { icono: LucideIcon; color: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap">
      <Icono className={cn('size-[15px]', color)} strokeWidth={2.5} aria-hidden="true" />{children}
    </span>
  )
}
