import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// La app se publica en https://chonfa.github.io/Graduador-de-vias/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    // Se instala como app y abre sin señal: guarda los archivos de la app (y las fotos que ya viste).
    // Los datos quedan en el celular (localStorage) y se actualizan al volver la señal.
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Graduador de vías',
        short_name: 'Graduador',
        description: 'Opiná si las vías y los bloques del gimnasio están bien graduados.',
        lang: 'es',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1d1b18',
        theme_color: '#1d1b18',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Las tipografías traen muchos idiomas: solo se guardan las latinas.
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,vietnamese}-*.woff2'],
        navigateFallback: 'index.html',
        // Solo la dirección de la app (las pantallas van después del #). Privacidad, términos, carteles
        // y /beta/ son páginas aparte y tienen que ir a la red.
        navigateFallbackAllowlist: [/^\/(Graduador-de-vias\/)?(index\.html)?(\?.*)?$/],
        cleanupOutdatedCaches: true,
        // La primera vez también queda andando sin esperar a reabrir (las versiones nuevas sí esperan al «Actualizar»).
        clientsClaim: true,
        runtimeCaching: [{
          // Fotos de las vías: se muestran las guardadas y se renuevan de a poco.
          urlPattern: ({ url }) => url.pathname.startsWith('/storage/v1/object/public/fotos/'),
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: 'fotos',
            expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 },
            cacheableResponse: { statuses: [0, 200] },
          },
        }],
      },
    }),
  ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
