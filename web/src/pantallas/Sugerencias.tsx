import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCuenta } from '@/lib/cuenta'
import { useGimnasioId } from '@/lib/gimnasio'
import { nombreGuardado } from '@/lib/yo'
import { useVolver } from '@/lib/navegacion'
import { rpc } from '@/lib/supabase'

export default function Sugerencias() {
  const { perfil } = useCuenta()
  const gimnasio = useGimnasioId()
  const { volver, link } = useVolver('/cuenta')
  const [texto, setTexto] = useState('')
  const [nombre, setNombre] = useState(perfil?.nombre || nombreGuardado() || '')
  const [error, setError] = useState('')
  const [mandando, setMandando] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMandando(true)
    try {
      // Las sugerencias no cambian nada de lo que se muestra: no hace falta refrescar.
      await rpc('sugerir', { texto, nombre, gimnasio })
      toast.success('¡Gracias! Ya nos llegó tu sugerencia')
      volver()
    } catch (err) {
      setError((err as Error).message)
      setMandando(false)
    }
  }

  return (
    <>
      <Button asChild variant="ghost" className="-ml-2 mb-1 text-muted-foreground"><Link {...link}><ArrowLeft />Volver</Link></Button>
      <h1 className="font-heading text-3xl font-extrabold uppercase">Sugerencias</h1>
      <p className="mb-5 text-sm text-muted-foreground">¿Qué le agregarías o cambiarías a la app? ¿Algo no anda? Contanos.</p>
      <form onSubmit={enviar} className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="texto">Tu sugerencia</Label>
          <Textarea id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} required maxLength={2000}
            placeholder="Ej: estaría bueno que avise cuando hay algo nuevo" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="nombre">Tu nombre <span className="font-normal text-muted-foreground">(opcional)</span></Label>
          <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} autoComplete="nickname" />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" size="hero" cargando={mandando && 'Enviando…'}>Mandar sugerencia</Button>
      </form>
    </>
  )
}
