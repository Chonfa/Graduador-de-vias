# Migración a React + TypeScript + Tailwind + shadcn/ui

La app nueva se arma en `web/`, dentro de `main`. La app actual (raíz del repo) sigue publicada igual
hasta el cambio final, así la gente no nota nada mientras tanto.

**Qué no cambia:** Supabase (tablas, reglas, funciones SQL), las URLs con `#` (QR y links compartidos),
GitHub Pages y la URL `chonfa.github.io/Graduador-de-vias`. Las claves de `localStorage` que importan
(`gimnasio`, `escalador`, `orden`) son las mismas, así cada celular conserva lo que eligió.

## Stack

- **Vite** (compilación) + **React 19** + **TypeScript** (estricto)
- **Tailwind 4** + **shadcn/ui** (componentes copiados en `src/components/ui`, editables)
- **TanStack Query** para los datos (caché en el celular + actualización en segundo plano)
- **React Router** con `HashRouter` (mismas rutas `#/…` que hoy)
- Íconos **lucide-react**; tipografías **Geist** (texto) y **Barlow Condensed** (títulos, la identidad de hoy)

## Estructura

```
web/src/
  lib/          lógica sin interfaz: tipos, supabase, datos, grados/consenso, colores, textos, filtros
  components/   piezas de pantalla (Encabezado, NavAbajo, TarjetaVia, Veredicto) y ui/ (shadcn)
  pantallas/    una por ruta (Lista, …)
```

## Fases

Cada fase se prueba contra los datos reales (solo lectura) y se sube a la rama.

| # | Fase | Estado |
|---|------|--------|
| 0 | Base: proyecto, tema (naranja + Barlow), capa de datos tipada, router, encabezado con cambio de gimnasio, barra de abajo, modo oscuro | ✅ |
| 1 | **Lista**: filtros (sector, color, sin encadenar, desmontadas), orden, tarjetas, triángulo de dificultad | ✅ (falta «Mis proyectos», va con cuentas) |
| 2 | **Vía**: foto + visor, consenso y gráfico, encadenes, formulario de opinión, desmontar | ✅ (el botón Proyecto y opinar con cuenta van con cuentas; compartir, en la fase 3) |
| 3 | **Compartir**: imagen para historias (canvas, los 3 diseños) y texto | ✅ (se baja aparte, ~4 KB, recién al usarlo) |
| 4 | **Cargar vía**: foto (achicar y subir), colores de presas, validaciones | ✅ (se baja aparte, ~3 KB) |
| 5 | **Cuentas**: login con Google, perfil, «Mi escalada» (estadísticas, proyectos, encadenes), admins, sugerencias | ✅ (supabase-js se baja aparte al arrancar, sin frenar la primera pantalla; comparte la sesión con la app actual) |
| 6 | **PWA**: vite-plugin-pwa (instalar, abrir sin señal, versiones sin «cerrá y volvé a abrir»), privacidad y términos | ✅ (aviso «Actualizar» en vez de recargar sola; fotos vistas quedan guardadas; privacidad y términos siguen siendo las páginas de la raíz) |
| 7 | **Calidad**: tests (Vitest para la lógica, Playwright para los recorridos), lint y build en GitHub Actions | ✅ (14 pruebas de lógica con Vitest y 7 recorridos con Playwright sobre datos de prueba; corren antes de cada publicación) |
| 8 | **Cambio final**: publicar con GitHub Actions, sacar la app vieja de la raíz | ⏳ |

## Vista previa en el celular

GitHub Pages se publica con GitHub Actions (`.github/workflows/publicar.yml`, desde el 2026-12-20):
la app actual va tal cual en la raíz y la nueva, compilada, en
https://chonfa.github.io/Graduador-de-vias/beta/. Si la nueva no compila, no se publica nada.
Las pantallas que todavía no se migraron llevan a la misma pantalla de la app actual.
El service worker de la app actual no toca `/beta/`.

## Cambio final

1. El workflow pasa a publicar `web/` compilado en la raíz.
2. Redirigir `/beta/` a la raíz.
3. Se borra la app vieja de la raíz (queda en el historial de git).
4. Si algo falla, se revierte el commit y se vuelve a publicar la versión anterior.

## Pendientes y notas

- **Peso:** hoy ~150 KB comprimidos de JS. Objetivo: < 120 KB para la lista, separando las
  pantallas pesadas (cargar, compartir, cuenta) en archivos que se bajan al abrirlas.
- Chrome nuevo hace que `window.scrollTo` devuelva una promesa: no usarlo como valor de retorno de un
  `useEffect` (React lo toma como función de limpieza y rompe).

## Comandos

```
cd web
npm install
npm run dev       # desarrollo con recarga automática
npm run build     # compila a web/dist
npm run lint
```

## Pruebas

- `npm test`: lógica (consenso, sensación, quién es quién, «mi primer 6a»…), en `src/**/*.test.ts`.
- `npm run build && npm run e2e`: recorridos en el navegador (`e2e/`). Usan `e2e/datos.json` (gimnasios reales, vías y personas inventadas) y capturan las escrituras: nunca tocan la base. En la compu: `CHROME=/usr/bin/google-chrome npm run e2e`.
- En GitHub Actions corren las dos antes de publicar; si falla alguna, queda publicada la versión anterior.
