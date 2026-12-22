import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, Camera, Images } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useDatos, useRefrescar } from '@/lib/datos'
import { coloresDelGimnasio, estiloPresa } from '@/lib/colores'
import { colorGrado } from '@/lib/grados'
import { comprimirFoto, subirFoto } from '@/lib/fotos'
import { guardar, leer } from '@/lib/almacen'
import { useVolver } from '@/lib/navegacion'
import { rpc, urlFoto } from '@/lib/supabase'
import { normalizar, t } from '@/lib/textos'
import { cn } from '@/lib/utils'
import type { Gimnasio, Via } from '@/lib/tipos'

const Opcional = () => <span className="font-normal text-muted-foreground">(opcional)</span>

/** Formulario para cargar una vía o, con «via», editar una ya cargada (sin foto nueva, conserva la que tiene). */
export function FormVia({ g, via }: { g: Gimnasio; via?: Via }) {
  const { data } = useDatos()
  const refrescar = useRefrescar()
  const navegar = useNavigate()
  const { volver, link } = useVolver(via && `/via/${encodeURIComponent(via.id)}`)
  const camara = useRef<HTMLInputElement>(null)
  const galeria = useRef<HTMLInputElement>(null)

  const [foto, setFoto] = useState<string | null>(null)
  const [nombre, setNombre] = useState(via?.nombre || '')
  const [color, setColor] = useState(via?.color || '')
  const [sector, setSector] = useState(via?.sector || '')
  const [grado, setGrado] = useState(via?.grado || '')
  const [armador, setArmador] = useState(via ? via.armador : leer('armador') || '')
  const [descripcion, setDescripcion] = useState(via?.descripcion || '')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const colores = coloresDelGimnasio(g.config?.presas_extra)
  const armadores = [...new Set((data?.vias || []).filter((v) => v.gimnasio_id === g.id).map((v) => v.armador).filter(Boolean))].sort()

  // Lo que ya tenía se ofrece igual, aunque el gimnasio lo haya sacado de sus opciones.
  const conActual = (opciones: string[], actual = '') => (actual && !opciones.includes(actual) ? [actual, ...opciones] : opciones)
  const vista = foto || (via?.foto && urlFoto(via.foto))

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
    if (g.sectores.length && !sector) return setError('Elegí el sector')
    if (!grado) return setError(t('faltaDificultad', g))
    setGuardando(true)
    try {
      const ruta = foto ? await subirFoto(foto) : ''
      const datos = { nombre, color, sector, grado, armador, descripcion }
      if (via) {
        await rpc('editar_via', { via_id: via.id, ...datos, foto: ruta || null })
        await refrescar()
        toast.success('Listo, los cambios quedaron guardados')
        return volver()
      }
      guardar('armador', armador.trim())
      const id = await rpc<string>('crear_via', { ...datos, foto: ruta, gimnasio: g.id })
      await refrescar()
      toast.success(t('cargada', g))
      // Reemplaza al formulario: «Volver» desde lo recién cargado no lo abre de nuevo, vacío.
      navegar(`/via/${encodeURIComponent(id)}`, { replace: true })
    } catch (err) {
      setError((err as Error).message)
      setGuardando(false)
    }
  }

  return (
    <>
      <Button asChild variant="ghost" className="-ml-2 mb-1 text-muted-foreground">
        <Link {...link}><ArrowLeft />Volver</Link>
      </Button>
      <h1 className="mb-4 font-heading text-3xl font-extrabold uppercase">{t(via ? 'editar' : 'cargar', g)}</h1>

      <form onSubmit={enviar} className="grid gap-5">
        <div className="relative overflow-hidden rounded-xl bg-card">
          {vista
            ? <img src={vista} alt="" className="h-72 w-full object-cover" />
            : (
              <div className="flex flex-col items-center gap-1 px-4 pt-8 pb-20 text-center">
                <Camera className="mb-1 size-8 text-muted-foreground" />
                <b>Foto del inicio</b>
                <span className="text-sm text-muted-foreground">Que se vean las presas de salida</span>
              </div>
            )}
          <div className="absolute inset-x-3 bottom-3 flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => camara.current?.click()}><Camera />Sacar foto</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={() => galeria.current?.click()}><Images />Galería</Button>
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
            {colores.map(([n]) => {
              const elegido = normalizar(n) === normalizar(color)
              return (
                <button key={n} type="button" title={n} aria-label={n} aria-pressed={elegido} onClick={() => setColor(n)}
                  className={cn('size-11 rounded-full ring-1 ring-foreground/15 transition', elegido && 'ring-3 ring-foreground ring-offset-2')}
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
              <SelectTrigger className="w-full" aria-label="Sector"><SelectValue placeholder="Elegí…" /></SelectTrigger>
              <SelectContent>{conActual(g.sectores, via?.sector).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        <div className="grid gap-2">
          <Label>{t('dificultad', g)}</Label>
          <Select value={grado} onValueChange={setGrado}>
            <SelectTrigger className="w-full" aria-label={t('dificultad', g)}><SelectValue placeholder="Elegí…" /></SelectTrigger>
            <SelectContent>
              {conActual(g.grados, via?.grado).map((x) => (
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
        <Button type="submit" size="hero" cargando={guardando && 'Guardando…'}>{via ? 'Guardar cambios' : t('guardar', g)}</Button>
      </form>
    </>
  )
}
