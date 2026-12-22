import { test as base, expect, type Page } from '@playwright/test'
import datos from './datos.json' with { type: 'json' }

export interface Llamada { funcion: string; datos: Record<string, unknown> }

/** Cada prueba arranca con la base falsa: lee de datos.json y anota las escrituras (rpc). */
export const test = base.extend<{ rpcs: Llamada[]; gimnasio: (id: string) => Promise<void> }>({
  rpcs: async ({ page }, usar) => {
    const rpcs: Llamada[] = []
    await page.route('**/rest/v1/**', (r) => {
      const url = new URL(r.request().url())
      const tabla = url.pathname.split('/').pop()!
      if (url.pathname.includes('/rpc/')) {
        rpcs.push({ funcion: tabla, datos: r.request().postDataJSON() })
        return r.fulfill({ json: tabla === 'crear_via' ? 'nueva' : tabla === 'encadenar' ? 'op-nueva' : null })
      }
      return r.fulfill({ json: (datos as Record<string, unknown>)[tabla] ?? [] })
    })
    await page.route('**/storage/v1/**', (r) => r.fulfill({ status: 200, json: {} }))
    await page.route('https://accounts.google.com/**', (r) => r.abort())
    const errores: string[] = []
    page.on('pageerror', (e) => errores.push(e.message))
    await usar(rpcs)
    expect(errores, 'errores en la página').toEqual([])
  },
  gimnasio: async ({ page, rpcs }, usar) => {
    void rpcs
    await usar(async (id) => {
      await page.goto(`#/gimnasio/${id}`)
      await expect(page.locator('main ul li a').first()).toBeVisible()
    })
  },
})

export { expect, type Page }
