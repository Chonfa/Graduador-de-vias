import type { Gimnasio } from './tipos'

// Textos que cambian según el gimnasio: en boulder se habla de «bloques» (masculino) en vez de «vías».
const TEXTOS = {
  cargar: ['Cargar vía', 'Cargar bloque'],
  editar: ['Editar vía', 'Editar bloque'],
  actuales: ['Vías actuales', 'Bloques actuales'],
  masEncadenadas: ['Más encadenadas', 'Con más tops'],
  masNuevas: ['Más nuevas', 'Más nuevos'],
  masViejas: ['Más viejas', 'Más viejos'],
  mejorPuntuadas: ['Mejor puntuadas', 'Mejor puntuados'],
  desmontadas: ['Desmontadas', 'Desmontados'],
  via: ['vía', 'bloque'],
  vias: ['vías', 'bloques'],
  sinNombre: ['Vía sin nombre', 'Bloque sin nombre'],
  noHay: ['Todavía no hay vías cargadas', 'Todavía no hay bloques cargados'],
  noCoinciden: ['No hay vías que coincidan', 'No hay bloques que coincidan'],
  todas: ['¡Las encadenaste todas!', '¡Ya los hiciste todos!'],
  encadenada: ['Encadenada', 'Hice top'],
  sinEncadenar: ['Sin encadenar', 'Sin hacer'],
  nueva: ['Nueva', 'Nuevo'],
  navVias: ['Vías', 'Bloques'],
  laEncadene: ['La encadené', 'Hice top'],
  comoEncadenaste: ['¿Cómo la encadenaste?', '¿Cómo lo encadenaste?'],
  queTePareció: ['¿Qué te pareció la vía?', '¿Qué te pareció el bloque?'],
  armadaPor: ['Armada por', 'Armado por'],
  armada: ['Armada', 'Armado'],
  desmontada: ['Desmontada', 'Desmontado'],
  sobre: ['Sobre la vía', 'Sobre el bloque'],
  inicio: ['Inicio de la vía', 'Inicio del bloque'],
  encadenes: ['Encadenes', 'Tops'],
  sinEncadenes: ['Sin encadenes todavía.', 'Nadie hizo top todavía.'],
  noEncontrada: ['Vía no encontrada', 'Bloque no encontrado'],
  guardar: ['Guardar vía', 'Guardar bloque'],
  cargada: ['Vía cargada', 'Bloque cargado'],
  cargaElGimnasio: ['Las vías las carga el gimnasio', 'Los bloques los carga el gimnasio'],
  estaMarcada: ['Está marcada como', 'Está marcado como'],
  dificultad: ['Grado marcado', 'Dificultad'],
  faltaDificultad: ['Elegí el grado marcado', 'Elegí la dificultad'],
  quienArmo: ['Quién la armó', 'Quién lo armó'],
  graficoGrados: ['Vías encadenadas por grado', 'Bloques hechos por grado'],
  sinProyectos: ['Todavía no marcaste ninguna vía como proyecto. Hacelo desde la vía que estés probando.', 'Todavía no marcaste ningún bloque como proyecto. Hacelo desde el bloque que estés probando.'],
  tusEncadenes: ['Tus encadenes', 'Tus tops'],
  bajadaCuenta: ['Entrá con tu cuenta para llevar registro de tus encadenes y ver algunas estadísticas.', 'Entrá con tu cuenta para llevar registro de tus tops y ver algunas estadísticas.'],
  marcarDesmontada: ['Marcar como desmontada', 'Marcar como desmontado'],
  marcadaDesmontada: ['Vía marcada como desmontada', 'Bloque marcado como desmontado'],
  desmontadaN: ['desmontada', 'desmontado'],
  activadaN: ['activada', 'activado'],
  activadaDeNuevo: ['Vía activada de nuevo', 'Bloque activado de nuevo'],
} as const

export type ClaveTexto = keyof typeof TEXTOS

export function t(clave: ClaveTexto, g?: Gimnasio) {
  return TEXTOS[clave][g?.tipo === 'boulder' ? 1 : 0]
}

export function plural(n: number, uno: string, varios: string) {
  return `${n} ${n === 1 ? uno : varios}`
}

export function normalizar(s: string | null | undefined) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()
}

export function hace(iso: string) {
  // Días de calendario, no tramos de 24 horas: algo de anoche es «ayer» aunque hayan pasado 10 horas.
  const medianoche = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const dias = Math.round((medianoche(new Date()) - medianoche(new Date(iso))) / 86400000)
  if (dias <= 0) return 'hoy'
  if (dias === 1) return 'ayer'
  if (dias < 7) return `hace ${dias} días`
  if (dias < 30) return `hace ${plural(Math.floor(dias / 7), 'semana', 'semanas')}`
  return new Date(iso).toLocaleDateString('es-AR')
}
