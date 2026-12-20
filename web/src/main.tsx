import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { iniciarCuentas } from './lib/cuenta'
import { iniciarActualizaciones } from './lib/actualizar'

// Modo oscuro según el celular.
const oscuro = matchMedia('(prefers-color-scheme: dark)')
const aplicarTema = () => document.documentElement.classList.toggle('dark', oscuro.matches)
aplicarTema()
oscuro.addEventListener('change', aplicarTema)

iniciarCuentas()
iniciarActualizaciones()

// Restos de la app anterior: su caché de archivos y su copia de los datos (esta usa 'datos-v3').
globalThis.caches?.delete('v3').catch(() => {})
try { localStorage.removeItem('datos-v2') } catch { /* sin espacio o bloqueado: no importa */ }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
