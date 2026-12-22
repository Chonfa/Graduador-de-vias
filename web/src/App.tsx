import { lazy, Suspense, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import { Toaster } from '@/components/ui/sonner'
import { Encabezado } from '@/components/Encabezado'
import { NavAbajo } from '@/components/NavAbajo'
import { Lista } from '@/pantallas/Lista'
import { NoEncontrada } from '@/pantallas/NoEncontrada'
import { Via } from '@/pantallas/Via'
import { ElegirGimnasio } from '@/pantallas/ElegirGimnasio'
import { useDatos } from '@/lib/datos'
import { gimnasioActual, useGimnasioId } from '@/lib/gimnasio'
import { useRecordarPosicion } from '@/lib/navegacion'
import { useMedirPantallas } from '@/lib/medir'
import { SinConexion } from '@/components/Aviso'

// Cargar se baja aparte, recién al abrirla.
const Nueva = lazy(() => import('@/pantallas/Nueva'))
const Editar = lazy(() => import('@/pantallas/Editar'))
const Cuenta = lazy(() => import('@/pantallas/Cuenta'))
const Sugerencias = lazy(() => import('@/pantallas/Sugerencias'))

// «always»: sin señal el pedido falla (y se avisa) en vez de quedar esperando; al volver la señal se pide solo.
const cliente = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, networkMode: 'always', refetchOnReconnect: true } } })

function Marco() {
  const { pathname } = useLocation()
  const { data, isError, refetch } = useDatos()
  const id = useGimnasioId()
  const g = gimnasioActual(data, id)
  useEffect(() => { if (g) document.title = g.nombre }, [g])
  useRecordarPosicion(pathname, id)
  useMedirPantallas(data, g)
  return (
    <>
      <Encabezado />
      <main className="mx-auto max-w-2xl px-4 pt-4 pb-28">
        {!data && isError ? <SinConexion alReintentar={() => refetch()} /> : <Outlet />}
      </main>
      <NavAbajo />
    </>
  )
}

// Las rutas usan # (#/via/<id>) como la app anterior: así siguen andando los QR y los links compartidos.
export default function App() {
  return (
    <QueryClientProvider client={cliente}>
      <HashRouter>
        <Routes>
          <Route element={<Marco />}>
            <Route index element={<Lista />} />
            <Route path="via/:id" element={<Via />} />
            <Route path="via/:id/editar" element={<Suspense><Editar /></Suspense>} />
            <Route path="nueva" element={<Suspense><Nueva /></Suspense>} />
            <Route path="cuenta" element={<Suspense><Cuenta /></Suspense>} />
            <Route path="sugerencias" element={<Suspense><Sugerencias /></Suspense>} />
            <Route path="gimnasio/:id" element={<ElegirGimnasio />} />
            {/* La app anterior tenía una pantalla para elegir gimnasio; ahora se elige desde el encabezado. */}
            <Route path="gimnasios" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </HashRouter>
      <Toaster position="top-center" />
    </QueryClientProvider>
  )
}
