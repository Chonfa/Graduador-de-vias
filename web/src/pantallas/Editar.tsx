import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Aviso } from '@/components/Aviso'
import { FormVia } from '@/components/FormVia'
import { useCuenta } from '@/lib/cuenta'
import { useDatos } from '@/lib/datos'
import { useVolver } from '@/lib/navegacion'
import { useEsAdmin } from '@/lib/permisos'
import { t } from '@/lib/textos'

/** Corregir una vía mal cargada. Solo para los administradores de su gimnasio. */
export default function Editar() {
  const { id = '' } = useParams()
  const { data, isFetching } = useDatos()
  const { listo } = useCuenta()
  const via = data?.vias.find((x) => x.id === id)
  const g = data?.gimnasios.find((x) => x.id === via?.gimnasio_id)
  const puede = useEsAdmin(g)
  const { link } = useVolver(via ? `/via/${encodeURIComponent(id)}` : '/')
  // Hasta saber quién es (o si la vía es más nueva que la copia guardada), se espera.
  if (!listo || (!via && isFetching)) return <Skeleton className="h-96 rounded-xl" />
  const accion = <Button asChild><Link {...link}>Volver</Link></Button>
  if (!via || !g) return <Aviso titulo={t('noEncontrada', g)} accion={accion} />
  if (!puede) return <Aviso titulo="Solo para administradores" accion={accion}>Si ves algo mal cargado, avisale al gimnasio.</Aviso>
  return <FormVia key={via.id} g={g} via={via} />
}
