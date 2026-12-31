import { describe, expect, it } from 'vitest'
import { conConsenso, consenso, consensoSensacion, fraseSensacion, textoPresa, textoSobre, tituloVia } from './grados'
import { normalizar, plural } from './textos'
import { esMio } from './yo'
import { esPrimeroDelGrado } from './historia'
import datos from '../../e2e/datos.json'
import type { Datos, Encadene, Gimnasio, Via } from './tipos'

const D = datos as unknown as Datos
const v11 = D.gimnasios.find((g) => g.id === 'v11') as Gimnasio
const reali = D.gimnasios.find((g) => g.id === 'realization') as Gimnasio
const ESCALA = ['5', '5+', '6a', '6a+', '6b', '6b+']

describe('consenso por grado', () => {
  it('sin opiniones no hay veredicto', () => {
    expect(consenso('6a', [], ESCALA)).toEqual({ votos: 0 })
  })
  it('ignora opiniones vacías o fuera de la escala', () => {
    expect(consenso('6a', ['', 'xx', '6a'], ESCALA)).toMatchObject({ votos: 1, veredicto: 'justa', grado_consenso: '6a' })
  })
  it('más duro de lo marcado: "dura"', () => {
    expect(consenso('6a', ['6b', '6a+'], ESCALA)).toMatchObject({ votos: 2, veredicto: 'dura', diferencia: 1.5, grado_consenso: '6b' })
  })
  it('más fácil de lo marcado: "blanda"', () => {
    expect(consenso('6b', ['6a', '6a+'], ESCALA)).toMatchObject({ veredicto: 'blanda' })
  })
  it('un grado marcado que ya no está en la escala no se compara', () => {
    expect(consenso('5b', ['6a'], ESCALA)).toEqual({ votos: 0 })
  })
})

describe('consenso por sensación', () => {
  it('promedia suave / normal / dura', () => {
    expect(consensoSensacion(['dura', 'normal'])).toMatchObject({ votos: 2, veredicto: 'dura', grado_consenso: 'Duro' })
    expect(consensoSensacion(['suave', 'normal', 'normal'])).toMatchObject({ veredicto: 'justa', grado_consenso: 'Normal' })
    expect(consensoSensacion(['', 'x'])).toEqual({ votos: 0 })
  })
})

describe('conConsenso', () => {
  it('junta encadenes (del más nuevo al más viejo), opiniones y estrellas', () => {
    const v = conConsenso(D.vias.find((x) => x.id === 'v-placa')!, D.encadenes, v11)
    expect(v.encadenes.map((e) => e.id)).toEqual(['e3', 'e2', 'e1'])
    expect(v.votos).toBe(3)
    expect(v.estrellas).toBe(4.5)
    expect(v.estrellas_votos).toBe(2)
    expect(v.sensacion).toBe(false)
  })
  it('en Realization opina por sensación', () => {
    const v = conConsenso(D.vias.find((x) => x.id === 'b-azul')!, D.encadenes, reali)
    expect(v.sensacion).toBe(true)
    expect(v.grado_consenso).toBe('Duro')
    expect(fraseSensacion({ ...v, grado: 'Azul' })).toBe('Duro para ser azul')
    expect(fraseSensacion({ ...v, veredicto: 'justa', grado_consenso: 'Normal' })).toBeNull()
    expect(fraseSensacion({ ...v, votos: 0 })).toBeNull()
  })
})

describe('textos', () => {
  it('título sin nombre: color y sector', () => {
    const v = D.vias.find((x) => x.id === 'v-techo') as Via
    expect(tituloVia(v, v11)).toMatch(/Azul · Desplome derecho/i)
  })
  it('en boulder dice «Tomas» y el color, salvo las presas que se conocen por la marca', () => {
    const v = D.vias.find((x) => x.id === 'b-rojo') as Via
    expect(tituloVia(v, reali)).toBe('Tomas negras · Desplome')
    expect(tituloVia({ ...v, nombre: 'Las Lunas' }, reali)).toBe('Las Lunas')
    const colores = ['Amarillo', 'Naranja', 'Rojo', 'Bordó', 'Rosa', 'Violeta', 'Azul', 'Celeste', 'Verde', 'Blanco', 'Gris', 'Marrón', 'Marmolado', 'Fucsia']
    expect(colores.map((c) => textoPresa(c, reali).replace('Tomas ', ''))).toEqual(['amarillas', 'naranjas', 'rojas', 'bordó', 'rosas', 'violetas', 'azules', 'celestes', 'verdes', 'blancas', 'grises', 'marrones', 'marmoladas', 'fucsias'])
    for (const marca of ['Blocar', 'Blocar blanca', 'Arrampicata', 'Tenaci', 'Escrito a mano', '']) expect(textoPresa(marca, reali)).toBe(marca)
    expect(textoPresa('Rojo', v11)).toBe('Rojo')
  })
  it('texto oscuro sobre colores claros y claro sobre oscuros', () => {
    expect(textoSobre('#ffd43b')).toBe('#1d1b18')
    expect(textoSobre('#1d1b18')).toBe('#fff')
  })
  it('normalizar y plural', () => {
    expect(normalizar('  Ágata ')).toBe(normalizar('agata'))
    expect(plural(1, 'voto', 'votos')).toBe('1 voto')
    expect(plural(3, 'voto', 'votos')).toBe('3 votos')
  })
})

describe('quién es quién', () => {
  const e = (x: Partial<Encadene>) => ({ ...D.encadenes[0], ...x }) as Encadene
  it('sin cuenta, por el nombre (sin importar mayúsculas ni tildes)', () => {
    expect(esMio(e({ escalador: 'Ána', usuario_id: null }), { usuarioId: null, nombre: 'ana' })).toBe(true)
    // Una opinión hecha con cuenta no es "mía" aunque coincida el nombre.
    expect(esMio(e({ escalador: 'Ana', usuario_id: 'u1' }), { usuarioId: null, nombre: 'Ana' })).toBe(false)
  })
  it('sin cuenta, las que tienen clave solo desde el celular que las hizo', () => {
    const x = e({ id: 'e1', escalador: 'Ana', usuario_id: null, con_clave: true })
    expect(esMio(x, { usuarioId: null, nombre: 'Ana' })).toBe(false)
    expect(esMio(x, { usuarioId: null, nombre: 'Ana G.', propias: new Set(['e1']) })).toBe(true)
    expect(esMio({ ...x, con_clave: false }, { usuarioId: null, nombre: 'Ana', ajenas: new Set(['e1']) })).toBe(false)
  })
  it('con cuenta, por el usuario', () => {
    expect(esMio(e({ usuario_id: 'u1' }), { usuarioId: 'u1', nombre: null })).toBe(true)
    expect(esMio(e({ usuario_id: null, escalador: 'Ana' }), { usuarioId: 'u1', nombre: 'Ana' })).toBe(false)
  })
  it('"mi primer 6a": el primero de esa persona en ese grado', () => {
    const v = D.vias.find((x) => x.id === 'v-placa') as Via
    const e1 = D.encadenes.find((x) => x.id === 'e1')!
    expect(esPrimeroDelGrado(v, e1, D)).toBe(true)
    const repetido = { ...e1, id: 'e9', fecha: '2026-12-20T12:00:00Z' }
    expect(esPrimeroDelGrado(v, repetido, { ...D, encadenes: [...D.encadenes, repetido] })).toBe(false)
  })
})

describe('colores al cargar', () => {
  it('Fucsia va al lado de Rosa y el resto de los extras al final', async () => {
    const { coloresDelGimnasio } = await import('./colores')
    const nombres = coloresDelGimnasio(['Fucsia', 'Tenaci']).map(([n]) => n)
    expect(nombres.indexOf('Fucsia')).toBe(nombres.indexOf('Rosa') + 1)
    expect(nombres.at(-1)).toBe('Tenaci')
    expect(coloresDelGimnasio().map(([n]) => n)).not.toContain('Fucsia')
  })
})
