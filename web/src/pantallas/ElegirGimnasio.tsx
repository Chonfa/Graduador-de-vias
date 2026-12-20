import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'
import { elegirGimnasio } from '@/lib/gimnasio'

// Link de un gimnasio (el QR de cada uno): lo elige y muestra sus vías.
export function ElegirGimnasio() {
  const { id } = useParams()
  useEffect(() => { if (id) elegirGimnasio(id) }, [id])
  return <Navigate to="/" replace />
}
