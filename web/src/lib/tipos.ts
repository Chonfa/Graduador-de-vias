// Lo que guarda la base (ver supabase/esquema.sql).

export type TipoGimnasio = 'vias' | 'boulder'

export interface ConfigGimnasio {
  /** El color de cada grado ({ Verde: '#2f9e44' }), en gimnasios con grados de colores. */
  colores?: Record<string, string>
  /** 'sensacion': en vez de un grado se opina suave / normal / dura. */
  opinion?: 'sensacion'
  /** Colores de presas que solo tiene ese gimnasio. */
  presas_extra?: string[]
  /** 'admins': solo sus administradores cargan y desmontan vías. */
  carga?: 'admins'
  /** Sus administradores pueden desmontar un sector entero de una vez. */
  desmontar_sector?: boolean
}

export interface Gimnasio {
  id: string
  nombre: string
  tipo: TipoGimnasio
  grados: string[]
  estilos: string[]
  sectores: string[]
  config: ConfigGimnasio
  activo: boolean
  orden: number
}

export interface Via {
  id: string
  nombre: string
  sector: string
  color: string
  grado: string
  descripcion: string
  foto: string
  armador: string
  activa: boolean
  creada: string
  gimnasio_id: string
}

export interface Encadene {
  id: string
  via_id: string
  escalador: string
  estilo: string | null
  /** Grado (o 'suave' | 'normal' | 'dura'); '' si no opinó. */
  grado_sugerido: string
  comentario: string
  fecha: string
  estrellas: number | null
  usuario_id: string | null
  /** Hecha sin cuenta desde un celular con clave: solo se cambia desde ahí. */
  con_clave?: boolean
}

export interface Datos {
  gimnasios: Gimnasio[]
  vias: Via[]
  encadenes: Encadene[]
}

export type Veredicto = 'blanda' | 'justa' | 'dura'

export interface Consenso {
  votos: number
  grado_consenso?: string
  diferencia?: number
  veredicto?: Veredicto
}

/** Una vía con sus encadenes y el resumen de opiniones. */
export interface ViaConDatos extends Via, Consenso {
  encadenes: Encadene[]
  sensacion: boolean
  estrellas: number
  estrellas_votos: number
}
