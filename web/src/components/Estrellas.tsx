import { cn } from '@/lib/utils'

/** Cinco estrellas pintadas hasta el valor (admite decimales, p. ej. 4,3). */
export function Estrellas({ valor, className }: { valor: number; className?: string }) {
  const n = String(Math.round(valor * 10) / 10).replace('.', ',')
  return (
    <span role="img" aria-label={`${n} de 5 estrellas`} className={cn('relative inline-block leading-none tracking-wider', className)}>
      <span className="text-muted-foreground/30">★★★★★</span>
      <span className="absolute inset-0 overflow-hidden text-amber-500" style={{ width: `${(valor / 5) * 100}%` }}>★★★★★</span>
    </span>
  )
}
