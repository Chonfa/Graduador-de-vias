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

// Cargar se baja aparte, recién al abrirla.
const Nueva = lazy(() => import('@/pantallas/Nueva'))
const Cuenta = lazy(() => import('@/pantallas/Cuenta'))
const Sugerencias = lazy(() => import('@/pantallas/Sugerencias'))

const cliente = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } })

function Marco() {
  const { pathname } = useLocation()
  const { data } = useDatos()
  const g = gimnasioActual(data, useGimnasioId())
  useEffect(() => { if (g) document.title = g.nombre }, [g])
  // Con llaves: en Chrome nuevo scrollTo devuelve una promesa, y React la tomaría como limpieza.
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Encabezado />
      <main className="mx-auto max-w-2xl px-4 pt-4 pb-28"><Outlet /></main>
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
