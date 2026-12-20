import { supabase } from './supabase'

/** Achica una imagen en el navegador (lado mayor = max) y la devuelve como JPEG en data URL. */
export function achicar(src: string, max: number, liberar = false) {
  return new Promise<string>((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      if (liberar) URL.revokeObjectURL(src)
      resolve(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => reject(new Error('No se pudo leer la imagen'))
    img.src = src
  })
}

/** Achica la foto para no subir archivos de varios MB. */
export const comprimirFoto = (file: File, max = 1280) => achicar(URL.createObjectURL(file), max, true)

// Sube la foto en dos tamaños: la grande para el detalle y una chica para la lista.
// Devuelve la ruta dentro del almacenamiento (p. ej. "fotos/k3j2h1.jpg").
export async function subirFoto(dataUrl: string) {
  const nombre = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  const subir = async (url: string, archivo: string) => supabase(`/storage/v1/object/fotos/${archivo}`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'false' },
    body: await (await fetch(url)).blob(),
  })
  await Promise.all([subir(dataUrl, `${nombre}.jpg`), subir(await achicar(dataUrl, 640), `${nombre}-chica.jpg`)])
  return `fotos/${nombre}.jpg`
}
