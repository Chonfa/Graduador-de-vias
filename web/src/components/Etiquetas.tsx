import { ArrowDown, ArrowUp, Minus, type LucideIcon } from 'lucide-react'
import { colorGrado, porSensacion, textoOpinion } from '@/lib/grados'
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
const PUNTOS: Record<Tamano, string> = { s: 'size-2.5', m: 'size-3', l: 'size-4' }
const BASE = 'inline-flex shrink-0 items-center gap-0.5 rounded-sm font-heading leading-none font-extrabold whitespace-nowrap'

/** El grado marcado: negro (crema en oscuro) o, si el gimnasio usa colores, una pastilla neutra con un punto del color.
 *  La letra es la misma en todos los colores. Blanca, salvo en oscuro fuera de las fotos, donde encandila. */
export function GradoOficial({ g, grado, tam = 's', sobreFoto, className }: {
  g?: Gimnasio; grado: string; tam?: Tamano; sobreFoto?: boolean; className?: string
}) {
  const color = colorGrado(g, grado)
  return (
    <span className={cn(BASE, TAMANOS[tam], color ? 'bg-white text-[#1d1b18]' : 'bg-foreground text-background',
      color && (tam === 'l' ? 'gap-2' : 'gap-1'),
      sobreFoto ? 'ring-2 ring-white' : color && 'ring-1 ring-black/20 ring-inset dark:bg-muted dark:text-foreground dark:ring-white/10', className)}>
      {color && <span className={cn('shrink-0 rounded-full', PUNTOS[tam], !sobreFoto && 'dark:ring-1 dark:ring-white/35')} style={{ background: color }} aria-hidden="true" />}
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
