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
| 8 | **Cambio final**: publicar con GitHub Actions, sacar la app vieja de la raíz | ✅ (2026-12-20) |

## Cambio final (hecho el 2026-12-20)

- El workflow publica `web/` compilado en la raíz, más `privacidad.html`, `terminos.html` (con `style.css`
  e `icons/`) y `cartel/`.
- La app vieja (`index.html`, `app.js`, `config.js`, `sw.js`, `manifest.webmanifest`) se borró de la raíz;
  queda en el historial de git.
- Quien tenía la app vieja abierta o instalada: la primera vez que abre después del cambio todavía ve la
  vieja (su service worker la tenía guardada) y desde la segunda ve la nueva. La nueva borra los restos
  de la vieja (caché `v3` y `datos-v2`); nombre, gimnasio y orden se mantienen.
- `/beta/` tiene un service worker que se da de baja y lleva a la raíz (para quien instaló la de prueba).
- El service worker nuevo solo responde sin red la dirección de la app: privacidad, términos, carteles y
  `/beta/` van siempre a la red.
- Si algo falla: revertir el commit del cambio (`git revert`) y hacer push; el workflow vuelve a publicar.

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
