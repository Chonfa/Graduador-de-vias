import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { LoaderCircle } from "lucide-react"

// Sistema visual (web/DISENO.md):
// - Un significado por variante: principal (la acción de la pantalla), borde (alternativas),
//   gris (cancelar), sin fondo (íconos y acciones de poca prioridad), rojo (solo lo irreversible).
// - Elegido (aria-pressed) = relleno invertido, nunca naranja.
// - Cargando = mismo color, ruedita y texto; no se puede volver a tocar.
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-[15px] font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px active:brightness-95 disabled:pointer-events-none disabled:opacity-50 aria-busy:opacity-100 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90 aria-pressed:hover:text-background",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "border-input bg-card hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-enlace underline-offset-4 hover:underline",
      },
      size: {
        // 44 px: el mínimo para tocar con el pulgar.
        default: "h-11 gap-1.5 px-4",
        lg: "h-11 gap-1.5 px-4",
        // El botón héroe: uno por pantalla.
        hero: "h-14 gap-2 px-5 font-heading text-xl font-extrabold tracking-wide uppercase [&_svg:not([class*='size-'])]:size-5",
        // Filtros: 36 px a la vista, 44 para el dedo.
        sm: "h-9 gap-1 px-3.5 text-[13px] after:absolute after:inset-x-0 after:-inset-y-1 [&_svg:not([class*='size-'])]:size-4",
        xs: "h-7 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-11",
        "icon-lg": "size-11",
        "icon-sm": "size-9 after:absolute after:-inset-1",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    // El naranja con texto blanco necesita letra grande y pesada para leerse bien (3,6:1).
    compoundVariants: [
      { variant: "default", size: ["default", "lg"], className: "font-heading text-xl font-extrabold tracking-wide uppercase" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  cargando,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Texto mientras trabaja («Guardando…»). Mantiene el color y bloquea otro toque. */
    cargando?: string | false
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || !!cargando}
      aria-busy={cargando ? true : undefined}
      {...props}
    >
      {cargando ? <><LoaderCircle className="animate-spin" />{cargando}</> : children}
    </Comp>
  )
}

export { Button, buttonVariants }
