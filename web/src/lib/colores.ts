import { normalizar } from './textos'

/** [nombre, raíz para reconocer variantes escritas a mano, color plano, dibujo de la muestra (opcional)] */
export type Presa = [string, string, string, string?]

// Colores de presas que se ofrecen al cargar una vía.
export const COLORES: Presa[] = [
  ['Amarillo', 'amarill', '#fcc419'],
  ['Naranja', 'naranj', '#fd7e14'],
  ['Rojo', 'roj', '#e03131'],
  ['Bordó', 'bord', '#7d1128'],
  ['Rosa', 'rosa', '#f783ac'],
  ['Violeta', 'violet', '#7950f2'],
  ['Azul', 'azul', '#1c7ed6'],
  ['Celeste', 'celest', '#74c0fc'],
  ['Verde', 'verde', '#2f9e44'],
  ['Negro', 'negr', '#212529'],
  ['Blanco', 'blanc', '#f8f9fa'],
  ['Gris', 'gris', '#868e96'],
  ['Marrón', 'marron', '#8d5a2b'],
];
// Colores que solo ofrecen algunos gimnasios (config.presas_extra). El cuarto valor es el dibujo de
// la muestra; el color plano se usa donde no entra un dibujo (fondos, la imagen para compartir).
export const COLORES_EXTRA: Presa[] = [
  ['Marmolado', 'marmol', '#9ea3a9',
    'radial-gradient(circle at 70% 30%, #e3e5e8 0 14%, transparent 15%), linear-gradient(135deg, #6b7076 0 30%, #c8ccd0 30% 48%, #80858b 48% 68%, #d4d7da 68%)'],
  ['Fucsia', 'fucsi', '#e6007e'],
  // Tenaci: verde agua granulado con el símbolo de la marca (dos triángulos blancos).
  ['Tenaci', 'tenaci', '#0aa284',
    // Comillas simples: el dibujo va adentro de un atributo style="…".
    `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fff" d="M10 4l5.5 7.2-8 1.3zM10.5 14.2l6-1.2-3.4 6.8z"/></svg>')}') center / 58% no-repeat, radial-gradient(circle at 30% 30%, rgb(255 255 255 / .35) 0 1px, transparent 1.5px) 0 0 / 5px 5px, #0aa284`],
  // Arrampicata: rojo anaranjado bien saturado y brillante (sacado de una foto de las presas).
  ['Arrampicata', 'arrampicat', '#e31e0d',
    'radial-gradient(circle at 32% 28%, #ff8a6a 0 10%, transparent 38%), #e31e0d'],
  // Blocar: casco (negro o blanco) arriba y madera laminada (vetas) abajo.
  // La blanca va primero para que «blocar blanca» escrito a mano no se tome como la negra.
  ['Blocar blanca', 'blocar blanc', '#ece8df',
    'linear-gradient(160deg, #f4f2ec 0 46%, transparent 46%), repeating-linear-gradient(160deg, #d9b98a 0 3px, #b98d5a 3px 4px, #e6cca3 4px 7px)'],
  ['Blocar', 'blocar', '#2b2b2b',
    'linear-gradient(160deg, #1f1f1f 0 46%, transparent 46%), repeating-linear-gradient(160deg, #d9b98a 0 3px, #b98d5a 3px 4px, #e6cca3 4px 7px)'],
];
export const TODOS_LOS_COLORES = [...COLORES, ...COLORES_EXTRA]

// Algunos colores propios de un gimnasio van al lado de su pariente en vez de al final.
const JUNTO_A: Record<string, string> = { Fucsia: 'Rosa' }

/** Los colores que se ofrecen al cargar en un gimnasio, con sus extras en su lugar. */
export function coloresDelGimnasio(extras: string[] = []) {
  const propios = COLORES_EXTRA.filter(([n]) => extras.includes(n))
  const lista = [...COLORES]
  for (const presa of propios) {
    const i = lista.findIndex(([n]) => n === JUNTO_A[presa[0]])
    if (i >= 0) lista.splice(i + 1, 0, presa)
    else lista.push(presa)
  }
  return lista
}

export function datosPresa(nombre: string | null | undefined): Presa | null {
  const n = normalizar(nombre)
  return (n && TODOS_LOS_COLORES.find(([, raiz]) => n.startsWith(raiz))) || null
}

/** Estilo para la muestra de color de una presa (el dibujo si tiene, si no el color plano). */
export function estiloPresa(nombre: string | null | undefined): React.CSSProperties | undefined {
  const c = datosPresa(nombre)
  return c ? { background: c[3] || c[2] } : undefined
}
