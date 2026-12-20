import { defineConfig, devices } from '@playwright/test'

// Recorridos de punta a punta sobre la app compilada (npm run build antes). No tocan la base real:
// los datos salen de e2e/datos.json y las escrituras se capturan en las pruebas.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: 'http://localhost:4174/',
    // El service worker se saltearía las respuestas falsas de la base.
    serviceWorkers: 'block',
    // En la compu se puede usar el Chrome instalado (CHROME=/usr/bin/google-chrome).
    launchOptions: process.env.CHROME ? { executablePath: process.env.CHROME } : {},
  },
  webServer: { command: 'npx vite preview --port 4174 --strictPort', url: 'http://localhost:4174/', reuseExistingServer: false },
})
