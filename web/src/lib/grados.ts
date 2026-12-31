import { TODOS_LOS_COLORES } from './colores'
import { normalizar, t } from './textos'
import type { Consenso, Encadene, Gimnasio, Via, ViaConDatos } from './tipos'

/** Resumen de opiniones: promedio sobre el índice de la escala y veredicto. */
export function consenso(grado: string, opiniones: string[], grados: string[]): Consenso {
  const idx = opiniones.map((g) => grados.indexOf(g)).filter((i) => i >= 0)
  // Un grado marcado que ya no está en la escala (p. ej. un 5b viejo) no se puede comparar.
  if (!idx.length || !grados.includes(grado)) return { votos: 0 }
  const prom = idx.reduce((a, b) => a + b, 0) / idx.length
  const diff = prom - grados.indexOf(grado)
  return {
    votos: idx.length,
    grado_consenso: grados[Math.round(prom)],
    diferencia: Math.round(diff * 10) / 10,
    veredicto: diff >= 0.5 ? 'dura' : diff <= -0.5 ? 'blanda' : 'justa',
  }
}

// Algunos gimnasios (config.opinion = 'sensacion') no piden un grado sino si el bloque se sintió
// suave, normal o duro para su color. Se guarda en grado_sugerido ('dura' en la base).
export const SENSACIONES: Record<string, string> = { suave: 'Suave', normal: 'Normal', dura: 'Duro' }
const VALOR_SENSACION: Record<string, number> = { suave: -1, normal: 0, dura: 1 }

export function consensoSensacion(opiniones: string[]): Consenso {
  const valores = opiniones.filter((g) => g in VALOR_SENSACION).map((g) => VALOR_SENSACION[g])
  if (!valores.length) return { votos: 0 }
  const prom = valores.reduce((a, b) => a + b, 0) / valores.length
  const veredicto = prom >= 0.5 ? 'dura' : prom <= -0.5 ? 'blanda' : 'justa'
  return { votos: valores.length, grado_consenso: { dura: 'Duro', blanda: 'Suave', justa: 'Normal' }[veredicto], diferencia: 0, veredicto }
}

/** Lo que dice la gente en gimnasios por sensación: «Duro para ser azul». Si parece normal no hay nada para avisar. */
export const fraseSensacion = (v: ViaConDatos) =>
  !v.votos || v.veredicto === 'justa' ? null : `${v.grado_consenso} para ser ${v.grado.toLowerCase()}`

export const porSensacion = (g?: Gimnasio) => g?.config?.opinion === 'sensacion'

export function conConsenso(via: Via, encadenes: Encadene[], g?: Gimnasio): ViaConDatos {
  const propios = encadenes.filter((e) => e.via_id === via.id).sort((a, b) => b.fecha.localeCompare(a.fecha))
  const puntajes = propios.map((e) => Number(e.estrellas)).filter((n) => n >= 1 && n <= 5)
  const opiniones = propios.map((e) => e.grado_sugerido)
  return {
    ...via,
    encadenes: propios,
    ...(porSensacion(g) ? consensoSensacion(opiniones) : consenso(via.grado, opiniones, g?.grados || [])),
    sensacion: porSensacion(g),
    estrellas: puntajes.length ? puntajes.reduce((a, b) => a + b, 0) / puntajes.length : 0,
    estrellas_votos: puntajes.length,
  }
}

/** El color de un grado en gimnasios con grados de colores (config.colores). */
export const colorGrado = (g: Gimnasio | undefined, grado: string) => g?.config?.colores?.[grado]

/** Texto oscuro o claro según el color de fondo. */
export function textoSobre(hex: string) {
  const [r, gg, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * gg + 0.114 * b > 150 ? '#1d1b18' : '#fff'
}

// En boulder la dificultad también es un color: se dice «Tomas negras» para que no se confundan.
// Las que se conocen por la marca quedan con su nombre («Blocar»), igual que lo escrito a mano.
const MARCAS = ['Blocar', 'Blocar blanca', 'Arrampicata', 'Tenaci']
export function textoPresa(color: string, g?: Gimnasio) {
  const nombre = TODOS_LOS_COLORES.find(([n]) => normalizar(n) === normalizar(color))?.[0]
  if (g?.tipo !== 'boulder' || !nombre || MARCAS.includes(nombre)) return nombre || color
  const c = nombre.toLowerCase()
  const plural = c === 'bordó' ? c : c === 'marrón' ? 'marrones' : /[ls]$/.test(c) ? `${c}es` : `${c.replace(/o$/, 'a')}s`
  return `Tomas ${plural}`
}

// El nombre es opcional: si no tiene, se arma con el color y el sector ("Amarilla · Placa izquierda").
// En vías los colores se pasan a femenino ("la vía amarilla"); en boulder, «Tomas amarillas».
export function tituloVia(v: Via, g?: Gimnasio) {
  if (v.nombre) return v.nombre
  const conocido = TODOS_LOS_COLORES.find(([n]) => normalizar(n) === normalizar(v.color))
  const boulder = g?.tipo === 'boulder'
  const color = conocido && !boulder ? conocido[0].replace(/o$/, 'a') : textoPresa(v.color, g)
  return [color, v.sector].filter(Boolean).join(' · ') || t('sinNombre', g)
}

const DIAS_NUEVA = 7 // una vía se marca como «Nueva» durante su primera semana
export const esNueva = (v: Via) => v.activa && Date.now() - new Date(v.creada).getTime() < DIAS_NUEVA * 864e5

export const ORDENES = {
  nuevas: (a: ViaConDatos, b: ViaConDatos) => b.creada.localeCompare(a.creada),
  viejas: (a: ViaConDatos, b: ViaConDatos) => a.creada.localeCompare(b.creada),
  encadenadas: (a: ViaConDatos, b: ViaConDatos) => b.encadenes.length - a.encadenes.length || b.creada.localeCompare(a.creada),
  // Las que no tienen estrellas quedan al final; con el mismo promedio, primero la que tiene más votos.
  puntaje: (a: ViaConDatos, b: ViaConDatos) =>
    b.estrellas - a.estrellas || b.estrellas_votos - a.estrellas_votos || b.creada.localeCompare(a.creada),
}
export type Orden = keyof typeof ORDENES

/** "6b", o en boulder "bloque negro" (para "¿Cómo te pareció para ser un …?"). */
export const nombreGrado = (v: Via, g?: Gimnasio) => (g?.tipo === 'boulder' ? `bloque ${v.grado.toLowerCase()}` : v.grado)

/** Cómo se muestra lo que opinó alguien: el grado, o Suave / Normal / Duro. */
export const textoOpinion = (g: Gimnasio | undefined, opinion: string) => (porSensacion(g) ? SENSACIONES[opinion] || opinion : opinion)

export function textoDiferencia(d: number) {
  if (d === 0) return 'Coincide con lo marcado'
  const n = String(Math.abs(d)).replace('.', ',')
  return `${d > 0 ? '+' : '−'}${n} ${Math.abs(d) === 1 ? 'grado' : 'grados'} respecto a lo marcado`
}

/** Cómo se muestra cada estilo de encadene. Qué estilos se preguntan lo decide cada gimnasio. */
const ESTILOS: Record<string, string> = { top: 'De top', primero: 'De primero' }
export const textoEstilo = (estilo: string | null) => (estilo ? ESTILOS[estilo] || estilo : '')

export const promedio = (v: { estrellas: number }) => String(Math.round(v.estrellas * 10) / 10).replace('.', ',')
