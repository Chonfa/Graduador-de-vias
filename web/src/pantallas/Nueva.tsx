import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Aviso } from '@/components/Aviso'
import { FormVia } from '@/components/FormVia'
import { useDatos } from '@/lib/datos'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { useVolver } from '@/lib/navegacion'
import { usePuedeCargar } from '@/lib/permisos'
import { t } from '@/lib/textos'

export default function Nueva() {
  const { data } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  const puede = usePuedeCargar(g)
  const { link } = useVolver()
  if (!g) return null
  if (!puede) {
    return (
      <Aviso titulo={t('cargaElGimnasio', g)} accion={<Button asChild><Link {...link}>Volver</Link></Button>}>
        En {g.nombre} solo cargan los administradores.
      </Aviso>
    )
  }
  return <FormVia g={g} />
}
