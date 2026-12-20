import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, Camera, Images } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Logo } from '@/components/Encabezado'
import { useDatos, useRefrescar } from '@/lib/datos'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { COLORES, COLORES_EXTRA, estiloPresa } from '@/lib/colores'
import { colorGrado } from '@/lib/grados'
import { comprimirFoto, subirFoto } from '@/lib/fotos'
import { guardar, leer } from '@/lib/almacen'
import { usePuedeCargar } from '@/lib/permisos'
import { rpc } from '@/lib/supabase'
import { normalizar, t } from '@/lib/textos'
import { cn } from '@/lib/utils'

const Opcional = () => <span className="font-normal text-muted-foreground">(opcional)</span>

export default function Nueva() {
  const { data } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  const puede = usePuedeCargar(g)
  const refrescar = useRefrescar()
  const navegar = useNavigate()
  const camara = useRef<HTMLInputElement>(null)
  const galeria = useRef<HTMLInputElement>(null)

  const [foto, setFoto] = useState<string | null>(null)
  const [nombre, setNombre] = useState('')
  const [color, setColor] = useState('')
  const [sector, setSector] = useState('')
  const [grado, setGrado] = useState('')
  const [armador, setArmador] = useState(leer('armador') || '')
  const [descripcion, setDescripcion] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  if (!g) return null
  if (!puede) {
    return (
      <div className="py-16 text-center">
        <Logo className="mx-auto mb-4 size-14 opacity-30" />
        <p className="mb-6 text-muted-foreground">En {g.nombre} las vías las carga el gimnasio.</p>
        <Button asChild><Link to="/">Volver</Link></Button>
      </div>
    )
  }

  const extra = COLORES_EXTRA.filter(([n]) => (g.config?.presas_extra || []).includes(n))
  const armadores = [...new Set((data?.vias || []).filter((v) => v.gimnasio_id === g.id).map((v) => v.armador).filter(Boolean))].sort()

  // Dos entradas: una abre la cámara y la otra la galería. Cualquiera reemplaza la foto elegida antes.
  async function elegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      setFoto(await comprimirFoto(file))
    } catch (err) {
      setFoto(null)
      setError((err as Error).message)
    }
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    // Sin nombre, el color es lo que permite reconocerla (el título se arma con él).
    if (!nombre.trim() && !color.trim()) return setError('Si no le ponés nombre, elegí el color de las presas')
    if (g!.sectores.length && !sector) return setError('Elegí el sector')
    if (!grado) return setError('Elegí el grado marcado')
    setGuardando(true)
    try {
      guardar('armador', armador.trim())
      const ruta = foto ? await subirFoto(foto) : ''
      const id = await rpc<string>('crear_via', { nombre, color, sector, grado, armador, descripcion, foto: ruta, gimnasio: g!.id })
      await refrescar()
      toast.success(t('cargada', g))
      navegar(`/via/${encodeURIComponent(id)}`)
    } catch (err) {
      setError((err as Error).message)
      setGuardando(false)
    }
  }

  return (
    <>
      <Button asChild variant="ghost" className="-ml-2 mb-1 text-muted-foreground">
        <Link to="/"><ArrowLeft />Volver</Link>
      </Button>
      <h1 className="mb-4 font-heading text-3xl font-extrabold uppercase">{t('cargar', g)}</h1>

      <form onSubmit={enviar} className="grid gap-5">
        <div className={cn('relative overflow-hidden rounded-xl border-2 border-dashed bg-muted/40', foto && 'border-solid')}>
          {foto
            ? <img src={foto} alt="" className="h-72 w-full object-cover" />
            : (
              <div className="flex flex-col items-center gap-1 px-4 pt-8 pb-20 text-center">
                <Camera className="mb-1 size-8 text-muted-foreground" />
                <b>Foto del inicio</b>
                <span className="text-sm text-muted-foreground">Que se vean las presas de salida</span>
              </div>
            )}
          <div className="absolute inset-x-3 bottom-3 flex gap-2">
            <Button type="button" className="flex-1" onClick={() => camara.current?.click()}><Camera />Sacar foto</Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={() => galeria.current?.click()}><Images />Galería</Button>
          </div>
          {/* Sin name a propósito: la foto se manda aparte, ya achicada. */}
          <input ref={camara} type="file" accept="image/*" capture="environment" hidden onChange={elegirFoto} />
          <input ref={galeria} type="file" accept="image/*" hidden onChange={elegirFoto} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="nombre">Nombre <Opcional /></Label>
          <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} placeholder="Si no tiene, se muestra el color y el sector" />
        </div>

        <div className="grid gap-2">
          <Label>Color de presas</Label>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Color de presas">
            {[...COLORES, ...extra].map(([n]) => {
              const elegido = normalizar(n) === normalizar(color)
              return (
                <button key={n} type="button" title={n} aria-label={n} aria-pressed={elegido} onClick={() => setColor(n)}
                  className={cn('size-10 rounded-full ring-1 ring-black/15 transition', elegido && 'ring-3 ring-foreground ring-offset-2')}
                  style={estiloPresa(n)} />
              )
            })}
          </div>
          <Input value={color} onChange={(e) => setColor(e.target.value)} maxLength={30} placeholder="U otro color…" aria-label="Color de presas" />
        </div>

        {g.sectores.length > 0 && (
          <div className="grid gap-2">
            <Label>Sector</Label>
            <Select value={sector} onValueChange={setSector}>
              <SelectTrigger className="h-10 w-full" aria-label="Sector"><SelectValue placeholder="Elegí…" /></SelectTrigger>
              <SelectContent>{g.sectores.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        <div className="grid gap-2">
          <Label>Grado marcado</Label>
          <Select value={grado} onValueChange={setGrado}>
            <SelectTrigger className="h-10 w-full" aria-label="Grado marcado"><SelectValue placeholder="Elegí…" /></SelectTrigger>
            <SelectContent>
              {g.grados.map((x) => (
                <SelectItem key={x} value={x}>
                  {colorGrado(g, x) && <span className="size-3 rounded-full ring-1 ring-black/15" style={{ background: colorGrado(g, x) }} />}
                  {x}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="armador">{t('armadaPor', g)} <Opcional /></Label>
          <Input id="armador" value={armador} onChange={(e) => setArmador(e.target.value)} maxLength={60} list="armadores"
            placeholder={t('quienArmo', g)} autoComplete="off" />
          <datalist id="armadores">{armadores.map((a) => <option key={a} value={a} />)}</datalist>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="descripcion">Descripción <Opcional /></Label>
          <Textarea id="descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} maxLength={1000}
            placeholder="Por dónde arranca, qué presas valen, etc." />
        </div>

        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="h-12 text-base" disabled={guardando}>{guardando ? 'Guardando…' : t('guardar', g)}</Button>
      </form>
    </>
  )
}
