import { expect, test, type Page } from './base'
import datos from './datos.json' with { type: 'json' }

test('lista de V11: vías activas, desmontadas y sin botón de cargar (solo admins)', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await expect(page.locator('main ul li a')).toHaveCount(2)
  await expect(page.getByRole('link', { name: /cargar/i })).toHaveCount(0)
  await page.getByRole('button', { name: 'Desmontadas' }).click()
  await expect(page.locator('main ul li a')).toHaveCount(1)
  await expect(page.locator('main ul li a')).toContainText('La desmontada')
})

test('Realization: filtro por dificultad (varias) y botón de cargar', async ({ page, gimnasio }) => {
  await gimnasio('realization')
  await expect(page.locator('main ul li a')).toHaveCount(3)
  await expect(page.getByRole('link', { name: 'Cargar bloque' })).toBeVisible()
  await page.getByRole('button', { name: 'Filtrar por dificultad' }).click()
  // El menú queda abierto: se marcan dos seguidas.
  await page.getByRole('menuitemcheckbox', { name: /Azul/ }).click()
  await page.getByRole('menuitemcheckbox', { name: /Rojo/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('main ul li a')).toHaveCount(2)
  await expect(page.getByText('Azul, Rojo')).toBeVisible()
  await page.getByRole('button', { name: 'Limpiar' }).click()
  await expect(page.locator('main ul li a')).toHaveCount(3)
})

test('V11: filtro por grado, solo los que tienen vías', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.getByRole('button', { name: 'Filtrar por dificultad' }).click()
  await expect(page.getByRole('menuitemcheckbox')).toHaveCount(2)
  await page.getByRole('menuitemcheckbox', { name: /6b\+/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('main ul li a')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Filtrar por dificultad (1)' })).toBeVisible()
})

test('el filtro por dificultad cuenta solo las del sector elegido', async ({ page, gimnasio }) => {
  const azul = datos.vias.find((v) => v.id === 'b-azul')!
  const vias = [...datos.vias, { ...azul, id: 'b-azul-2' }, { ...azul, id: 'b-azul-3', sector: 'Desplome' }, { ...azul, id: 'b-viejo', activa: false }]
  await page.route('**/rest/v1/vias*', (r) => r.fulfill({ json: vias }))
  await gimnasio('realization')
  const opciones = page.getByRole('menuitemcheckbox')
  const contar = async (esperado: string[]) => {
    await page.getByRole('button', { name: /Filtrar por dificultad/ }).click()
    await expect(opciones).toHaveText(esperado)
    await page.keyboard.press('Escape')
    await expect(opciones).toHaveCount(0)
  }
  await contar(['Verde1', 'Azul3', 'Rojo1'])
  await page.getByRole('button', { name: 'Placa', exact: true }).click()
  await contar(['Azul2'])
  await page.getByRole('button', { name: 'Desplome', exact: true }).click()
  await contar(['Azul1', 'Rojo1'])
  await page.getByRole('button', { name: 'Desplome', exact: true }).click()
  await contar(['Verde1', 'Azul3', 'Rojo1'])
})

test('vía: opiniones y formulario de encadene', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('v11')
  await page.getByText('Placa de prueba').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Placa de prueba')
  await expect(page.getByText('3 opiniones')).toBeVisible()
  await page.getByRole('button', { name: /La encadené/ }).click()
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect(page.getByRole('alert')).toHaveText('Falta tu nombre')
  await page.getByLabel('Tu nombre').fill('Fede')
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect(page.getByRole('alert')).toContainText('Elegí')
  await page.getByRole('radiogroup').getByRole('button', { name: 'De primero' }).click()
  await page.getByRole('button', { name: '6a+', exact: true }).click()
  await page.getByRole('button', { name: '4 estrellas' }).click()
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect.poll(() => rpcs.length).toBe(1)
  expect(rpcs[0]).toEqual({
    funcion: 'encadenar',
    datos: { via_id: 'v-placa', escalador: 'Fede', estilo: 'primero', grado_sugerido: '6a+', estrellas: 4, comentario: '', clave: expect.stringMatching(/^[0-9a-f-]{36}$/), reemplazar: false },
  })
  expect(await page.evaluate(() => localStorage.getItem('escalador'))).toBe('Fede')
  // La clave es siempre la misma en este celular, y se anota que esa opinión es de acá.
  expect(await page.evaluate(() => localStorage.getItem('clave-celular'))).toBe(rpcs[0].datos.clave)
  await expect.poll(() => page.evaluate(() => localStorage.getItem('opiniones-propias'))).toBe('["op-nueva"]')
})

test('al opinar se ve solo el formulario, y «atrás» vuelve a la vía', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('realization')
  await page.locator('a[href*="b-azul"]').click()
  const abrir = page.getByRole('button', { name: /Hice top/ })
  const form = page.locator('#form-encadene')
  const deOtros = page.getByText(/La gente dice|Duro para ser azul|^Dani$|^Eli$|Marcar como desmontado|Proyecto|votos/)
  await expect(page.getByText('Dani', { exact: true })).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 60))
  const cerrar = [
    () => page.goBack(),
    () => page.getByRole('button', { name: 'Volver' }).click(),
    () => page.getByRole('button', { name: 'Cancelar' }).click(),
  ]
  for (const salir of cerrar) {
    await abrir.click()
    await expect(form).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Tomas fucsias')
    await expect(deOtros).toHaveCount(0)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await salir()
    await expect(form).toHaveCount(0)
    await expect(page.getByText('Dani', { exact: true })).toBeVisible()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(60)
  }
  // Al enviar vuelve a la vía, y «Volver» desde ahí va a la lista (no al formulario).
  await abrir.click()
  await page.getByLabel('Tu nombre').fill('Gabi')
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect.poll(() => rpcs.length).toBe(1)
  await expect(page.getByText('La gente dice')).toBeVisible()
  await page.getByRole('link', { name: 'Volver' }).click()
  await expect(page.locator('main ul li a')).toHaveCount(3)
  // Al recargar en el formulario se ve la vía.
  await page.locator('a[href*="b-azul"]').click()
  await abrir.click()
  await expect(form).toBeVisible()
  await page.reload()
  await expect(page.getByText('La gente dice')).toBeVisible()
  await expect(form).toHaveCount(0)
})

test('volver atrás mientras se envía la opinión no retrocede de más', async ({ page, gimnasio }) => {
  await gimnasio('realization')
  await page.locator('a[href*="b-azul"]').click()
  await page.getByRole('button', { name: /Hice top/ }).click()
  await page.getByLabel('Tu nombre').fill('Gabi')
  let soltar = () => {}
  const espera = new Promise<void>((listo) => { soltar = listo })
  await page.route('**/rpc/encadenar', async (r) => { await espera; await r.fulfill({ json: 'op-nueva' }) })
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await page.goBack()
  await expect(page.getByText('La gente dice')).toBeVisible()
  soltar()
  await expect(page.getByText('Tu opinión quedó guardada')).toBeVisible()
  await page.waitForTimeout(200)
  await expect(page).toHaveURL(/#\/via\/b-azul$/)
  await expect(page.getByText('La gente dice')).toBeVisible()
})

test('Realization: la sensación es opcional y se desmarca', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('realization')
  await page.goto('#/via/b-azul')
  await page.getByRole('button', { name: /Hice top/ }).click()
  await page.getByLabel('Tu nombre').fill('Gabi')
  await page.getByRole('button', { name: 'Duro' }).click()
  await page.getByRole('button', { name: 'Duro' }).click()
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect.poll(() => rpcs.length).toBe(1)
  expect(rpcs[0].datos).toMatchObject({ via_id: 'b-azul', escalador: 'Gabi', estilo: null, grado_sugerido: '' })
})

test('cargar bloque: validaciones y datos que se mandan', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('realization')
  await page.getByRole('link', { name: 'Cargar bloque' }).click()
  const guardar = page.getByRole('button', { name: 'Guardar bloque' })
  await guardar.click()
  await expect(page.getByRole('alert')).toHaveText('Si no le ponés nombre, elegí el color de las presas')
  await page.getByRole('button', { name: 'Tenaci', exact: true }).click()
  await guardar.click()
  await expect(page.getByRole('alert')).toHaveText('Elegí el sector')
  await page.getByRole('combobox', { name: 'Sector' }).click()
  await page.getByRole('option', { name: 'Placa' }).click()
  await page.getByRole('combobox', { name: 'Dificultad' }).click()
  await page.getByRole('option', { name: 'Verde' }).click()
  await guardar.click()
  await expect(page).toHaveURL(/#\/via\/nueva$/)
  expect(rpcs[0]).toEqual({
    funcion: 'crear_via',
    datos: { nombre: '', color: 'Tenaci', sector: 'Placa', grado: 'Verde', armador: '', descripcion: '', foto: '', gimnasio: 'realization' },
  })
})

test('compartir un encadene propio arma la imagen', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.evaluate(() => localStorage.setItem('escalador', 'Ana'))
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: 'Compartir' }).click()
  const dialogo = page.getByRole('dialog')
  await expect(dialogo.getByRole('img', { name: 'Imagen para compartir' })).toBeVisible()
  await dialogo.getByRole('button', { name: 'Tarjeta' }).click()
  await expect(dialogo.getByRole('img', { name: 'Imagen para compartir' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('formato-historia'))).toBe('tarjeta')
})

test('Mi escalada sin cuenta invita a entrar', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.getByRole('link', { name: 'Mi escalada' }).click()
  await expect(page.getByText('Entrá con tu cuenta para llevar registro de tus encadenes')).toBeVisible()
  await page.getByRole('link', { name: 'Mandar una sugerencia' }).click()
  await expect(page.getByRole('heading', { name: 'Sugerencias' })).toBeVisible()
})

test('vía ya encadenada: muestra lo tuyo y se edita con tus datos', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('v11')
  await page.evaluate(() => localStorage.setItem('escalador', 'Ana'))
  await page.goto('#/via/v-placa')
  await expect(page.locator('#tu-encadene')).toContainText('Encadenada')
  await expect(page.getByRole('button', { name: /La encadené/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Editar' }).click()
  await expect(page.getByText('Editar tu opinión')).toBeVisible()
  await expect(page.getByRole('radiogroup').getByRole('button', { name: 'De primero' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: '6a+', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('Comentario')).toHaveValue('Linda')
  await expect(page.getByText('Está marcada como')).toBeVisible()
  await page.getByRole('button', { name: '6b', exact: true }).click()
  // Es de antes de las claves: hay que decir que es propia.
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page.getByRole('alert')).toContainText('es tuya')
  await page.getByRole('button', { name: 'Sí, cambiarla' }).click()
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect.poll(() => rpcs.length).toBe(1)
  expect(rpcs[0].datos.reemplazar).toBe(true)
  expect(rpcs[0].datos).toMatchObject({ via_id: 'v-placa', escalador: 'Ana', estilo: 'primero', grado_sugerido: '6b', estrellas: 4, comentario: 'Linda' })
})

test('Realization: bloque ya hecho dice «Hice top»', async ({ page, gimnasio }) => {
  await gimnasio('realization')
  await page.evaluate(() => localStorage.setItem('escalador', 'Dani'))
  await page.goto('#/via/b-azul')
  await expect(page.locator('#tu-encadene')).toContainText('Hice top')
  await expect(page.getByRole('button', { name: /Hice top/ })).toHaveCount(0)
})

test('cambiar de gimnasio desde una vía lleva a la lista', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: 'Cambiar de gimnasio' }).click()
  // Con el menú abierto la flecha da vuelta (el resto de la página queda oculto para lectores, por eso el selector CSS).
  await expect(page.locator('button[aria-label="Cambiar de gimnasio"] svg')).toHaveCSS('rotate', '180deg')
  await page.getByRole('menuitem', { name: /Realization/ }).click()
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bloques actuales')
})

test('cambiar de gimnasio borra el filtro de dificultad', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.getByRole('button', { name: 'Filtrar por dificultad' }).click()
  await page.getByRole('menuitemcheckbox', { name: /6b\+/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('main ul li a')).toHaveCount(1)
  for (const [nombre, cuantas] of [[/Realization/, 3], [/V11/, 2]] as const) {
    await page.getByRole('button', { name: 'Cambiar de gimnasio' }).click()
    await page.getByRole('menuitem', { name: nombre }).click()
    await expect(page.locator('main ul li a')).toHaveCount(cuantas)
  }
  await expect(page.getByRole('button', { name: 'Filtrar por dificultad' })).toBeVisible()
})

test('galería: mismos resultados que la lista, se recuerda y abre la misma ficha', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.evaluate(() => localStorage.setItem('escalador', 'Ana'))
  await page.reload()
  await expect(page.locator('main ul li a')).toHaveCount(2)
  await page.getByRole('button', { name: 'Ver en galería' }).click()
  await expect(page.locator('main ul.grid li a')).toHaveCount(2)
  // Lo tuyo sigue marcado (ícono con texto para lectores de pantalla) y el grado va sobre la foto.
  await expect(page.locator('main ul li a[href="#/via/v-placa"]')).toContainText('Encadenada')
  // Los filtros valen igual en las dos vistas.
  await page.getByRole('button', { name: 'Filtrar por dificultad' }).click()
  await page.getByRole('menuitemcheckbox', { name: /6b\+/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('main ul.grid li a')).toHaveCount(1)
  // La preferencia queda al volver a abrir la app.
  await page.reload()
  await expect(page.getByRole('button', { name: 'Ver en lista' })).toBeVisible()
  await expect(page.locator('main ul.grid li a')).toHaveCount(2)
  await page.locator('main ul li a[href="#/via/v-placa"]').click()
  await expect(page).toHaveURL(/#\/via\/v-placa$/)
  await expect(page.locator('#tu-encadene')).toBeVisible()
  await page.goBack()
  await page.getByRole('button', { name: 'Ver en lista' }).click()
  await expect(page.locator('main ul.grid')).toHaveCount(0)
  await expect(page.locator('main ul li a')).toHaveCount(2)
})

test('Realization: la dificultad se lee sobre la foto, en la lista y en la galería', async ({ page, gimnasio }) => {
  // Con el nombre más largo, para ver que la etiqueta entra en la foto chica.
  await page.route('**/rest/v1/vias*', (r) => r.fulfill({ json: datos.vias.map((v) => (v.id === 'b-azul' ? { ...v, grado: 'Amarillo' } : v)) }))
  await gimnasio('realization')
  const dificultad = page.locator('main ul li a > div:first-child').getByText(/^(Gris|Verde|Amarillo|Azul|Rojo|Negro)$/)
  await expect(dificultad).toHaveCount(3)
  const amarillo = page.locator('main ul li a > div:first-child').getByText('Amarillo', { exact: true })
  const etiqueta = await amarillo.boundingBox()
  const foto = await amarillo.locator('..').boundingBox()
  expect(etiqueta!.x).toBeGreaterThanOrEqual(foto!.x + 2)
  await page.getByRole('button', { name: 'Ver en galería' }).click()
  await expect(page.locator('main ul.grid li a')).toHaveCount(3)
  await expect(dificultad).toHaveCount(3)
  // Las tomas se nombran distinto de la dificultad, y en la galería el sector va en su propio renglón.
  await expect(page.getByText('Tomas negras', { exact: true })).toBeVisible()
  await expect(page.locator('a[href*="b-rojo"]').getByText('Desplome', { exact: true })).toBeVisible()
})

test('volver de una vía deja la lista donde estaba; tocar la sección sube al principio', async ({ page, gimnasio }) => {
  await page.setViewportSize({ width: 390, height: 360 })
  await gimnasio('v11')
  // Si la tipografía llega después de mover la lista, el navegador corrige la posición unos píxeles.
  await page.evaluate(() => document.fonts.ready.then(() => new Promise(requestAnimationFrame)))
  await page.evaluate(() => window.scrollTo(0, 90))
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(90)
  await page.waitForTimeout(100)
  await page.evaluate(() => document.querySelector<HTMLElement>('main ul li a')!.click())
  await expect(page.locator('article')).toBeVisible()
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.getByRole('link', { name: 'Volver' }).click()
  await expect(page.locator('main ul li a')).toHaveCount(2)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(90)
  await page.getByRole('navigation').getByRole('link', { name: 'Vías' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('Volver va a la pantalla anterior y, con un link directo, a la lista', async ({ page, gimnasio }) => {
  await page.goto('#/via/v-placa')
  await page.getByRole('link', { name: 'Volver' }).click()
  await expect(page).toHaveURL(/#\/$/)
  await gimnasio('v11')
  await page.getByRole('navigation').getByRole('link', { name: 'Mi escalada' }).click()
  await page.getByRole('link', { name: 'Mandar una sugerencia' }).click()
  await page.getByRole('link', { name: 'Volver' }).click()
  await expect(page).toHaveURL(/#\/cuenta$/)
})

test('sin conexión: avisa en español y deja reintentar', async ({ page, rpcs }) => {
  void rpcs
  const cortar = (r: import('@playwright/test').Route) => r.abort()
  await page.route('**/rest/v1/**', cortar)
  await page.goto('#/via/v-placa')
  await expect(page.getByText('No pudimos cargar los datos')).toBeVisible()
  await page.unroute('**/rest/v1/**', cortar)
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.locator('article')).toBeVisible()
  await page.getByRole('button', { name: 'La encadené' }).click()
  await page.getByLabel('Tu nombre').fill('Zoe')
  await page.getByRole('button', { name: 'De top' }).click()
  await page.route('**/rpc/**', cortar)
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect(page.getByRole('alert')).toHaveText(/No hay conexión/)
  await expect(page.getByLabel('Tu nombre')).toHaveValue('Zoe')
})

test('desmontar se puede deshacer', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('realization')
  await page.goto('#/via/b-azul')
  await page.getByRole('button', { name: 'Marcar como desmontado' }).click()
  await page.getByRole('button', { name: 'Deshacer' }).click()
  await expect.poll(() => rpcs.map((x) => x.datos)).toEqual([{ via_id: 'b-azul', activa: false }, { via_id: 'b-azul', activa: true }])
})

test('filtros: el título cuenta lo que se ve, una línea los muestra y se limpian todos juntos', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.getByRole('button', { name: 'Desmontadas' }).click()
  await expect(page.locator('main h1')).toHaveText(/desmontadas\s*1/i, { useInnerText: true })
  for (const s of ['Placa izquierda', 'Placa derecha', 'Desplome izquierdo', 'Desplome derecho']) {
    await page.getByRole('button', { name: s }).click()
    if (await page.locator('main ul li a').count() === 0) break
  }
  await expect(page.getByText('No hay vías que coincidan')).toBeVisible()
  await page.getByRole('button', { name: 'Limpiar filtros' }).click()
  await expect(page.locator('main ul li a')).toHaveCount(2)
  await expect(page.getByRole('button', { name: /Limpiar/ })).toHaveCount(0)
})

// Sesión falsa de alguien que administra un solo gimnasio (V11 si no se dice otro).
async function entrarComoAdmin(page: Page, gimnasio = 'v11') {
  await page.addInitScript(() => {
    const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated' }
    localStorage.setItem('sb-anuontkibslaicmmlqeh-auth-token', JSON.stringify({
      access_token: 'prueba', refresh_token: 'prueba', token_type: 'bearer', expires_in: 360000,
      expires_at: Math.floor(Date.now() / 1000) + 360000, user,
    }))
  })
  await page.route('**/rest/v1/admins**', (r) => r.fulfill({ json: [{ gimnasio_id: gimnasio }] }))
}

test('admin: corrige una vía y vuelve a verla', async ({ page, gimnasio, rpcs }) => {
  await entrarComoAdmin(page)
  await gimnasio('v11')
  await page.getByText('Placa de prueba').click()
  await page.getByRole('link', { name: 'Editar vía' }).click()
  await expect(page.getByRole('heading', { name: 'Editar vía' })).toBeVisible()
  await expect(page.getByLabel('Nombre')).toHaveValue('Placa de prueba')
  await expect(page.getByRole('combobox', { name: 'Sector' })).toHaveText('Placa izquierda')
  await page.getByRole('combobox', { name: 'Grado marcado' }).click()
  await page.getByRole('option', { name: '6b', exact: true }).click()
  await page.getByLabel('Nombre').fill('Placa corregida')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page).toHaveURL(/#\/via\/v-placa$/)
  expect(rpcs).toEqual([{
    funcion: 'editar_via',
    datos: {
      via_id: 'v-placa', nombre: 'Placa corregida', color: 'Rojo', sector: 'Placa izquierda', grado: '6b',
      armador: 'Armador Prueba', descripcion: 'Arranca con las dos manos en la roja.', foto: null,
    },
  }])
})

test('editar es solo para admins de ese gimnasio, aunque cargar pueda cualquiera', async ({ page, gimnasio }) => {
  await entrarComoAdmin(page)
  await gimnasio('realization')
  await page.goto('#/via/b-azul')
  await expect(page.getByRole('button', { name: 'Marcar como desmontado' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Editar bloque' })).toHaveCount(0)
  await page.goto('#/via/b-azul/editar')
  await expect(page.getByText('Solo para administradores')).toBeVisible()
})

test('desmontar un sector entero: pregunta, se puede cancelar, va en un solo pedido y se deshace', async ({ page, gimnasio, rpcs }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await entrarComoAdmin(page, 'realization')
  // Placa: dos activos y uno ya desmontado, que no se cuenta.
  const azul = datos.vias.find((v) => v.id === 'b-azul')!
  let vias = [...datos.vias, { ...azul, id: 'b-negro', grado: 'Negro' }, { ...azul, id: 'b-viejo', activa: false }]
  await page.route('**/rest/v1/vias*', (r) => r.fulfill({ json: vias }))
  await gimnasio('realization')
  const boton = page.getByRole('button', { name: 'Desmontar todo el sector' })
  await expect(page.locator('main ul li a')).toHaveCount(4)
  await expect(boton).toHaveCount(0)
  // Un sector sin bloques activos no lo ofrece.
  await page.getByRole('button', { name: 'Sala jabalina' }).click()
  await expect(page.getByText('No hay bloques que coincidan')).toBeVisible()
  await expect(boton).toHaveCount(0)
  await page.getByRole('button', { name: 'Placa', exact: true }).click()
  await boton.click()
  const dialogo = page.getByRole('dialog')
  await expect(dialogo).toContainText('¿Desmontar Placa?')
  await expect(dialogo).toContainText('2 bloques de Placa, en Realization Escalada')
  await expect(dialogo).not.toContainText('filtros')
  await expect(dialogo.getByRole('button', { name: 'Sí, desmontar' })).toBeInViewport({ ratio: 1 })
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialogo).toHaveCount(0)
  expect(rpcs).toHaveLength(0)
  // Con otro filtro puesto se ve uno solo, pero avisa que son los dos.
  await page.getByRole('button', { name: 'Filtrar por dificultad' }).click()
  await page.getByRole('menuitemcheckbox', { name: /Negro/ }).click()
  await page.keyboard.press('Escape')
  await boton.click()
  await expect(dialogo).toContainText('2 bloques de Placa')
  await expect(dialogo).toContainText('lo que ahora no ves por los filtros')
  // Si la base lo rechaza, lo dice ahí y no se cierra.
  const rechazar = (r: import('@playwright/test').Route) => r.fulfill({ status: 400, json: { message: 'El sector cambió mientras tanto' } })
  await page.route('**/rpc/cambiar_activa_sector', rechazar)
  await dialogo.getByRole('button', { name: 'Sí, desmontar' }).click()
  await expect(dialogo.getByRole('alert')).toHaveText('El sector cambió mientras tanto')
  await page.unroute('**/rpc/cambiar_activa_sector', rechazar)
  vias = vias.map((v) => (v.gimnasio_id === 'realization' && v.sector === 'Placa' ? { ...v, activa: false } : v))
  await dialogo.getByRole('button', { name: 'Sí, desmontar' }).click()
  await expect(page.getByText('Placa: 2 bloques desmontados')).toBeVisible()
  await expect(dialogo).toHaveCount(0)
  await expect(boton).toHaveCount(0)
  await page.getByRole('button', { name: 'Deshacer' }).click()
  await expect(page.getByText('Placa: 2 bloques activados de nuevo')).toBeVisible()
  const pedido = { gimnasio: 'realization', sector: 'Placa', via_ids: ['b-azul', 'b-negro'] }
  expect(rpcs).toEqual([
    { funcion: 'cambiar_activa_sector', datos: { ...pedido, activa: false } },
    { funcion: 'cambiar_activa_sector', datos: { ...pedido, activa: true } },
  ])
})

test('desmontar un sector entero no aparece sin ser admin de Realization, ni en V11', async ({ page, gimnasio }) => {
  const boton = page.getByRole('button', { name: 'Desmontar todo el sector' })
  await entrarComoAdmin(page)
  // V11: es admin, pero el gimnasio no lo tiene habilitado.
  await gimnasio('v11')
  await expect(page.getByRole('link', { name: /cargar/i })).toBeVisible()
  await page.getByRole('button', { name: 'Placa izquierda' }).click()
  await expect(page.locator('main ul li a')).toHaveCount(1)
  await expect(boton).toHaveCount(0)
  await gimnasio('realization')
  await page.getByRole('button', { name: 'Placa', exact: true }).click()
  await expect(page.locator('main ul li a')).toHaveCount(1)
  await expect(boton).toHaveCount(0)
})

test('Mi escalada: tus tops muestran la dificultad y el sector', async ({ page, gimnasio }) => {
  await entrarComoAdmin(page)
  const usuario_id = '00000000-0000-4000-8000-000000000001'
  await page.route('**/rest/v1/perfiles*', (r) => r.fulfill({ json: [{ nombre: 'Prueba' }] }))
  await page.route('**/rest/v1/encadenes*', (r) => r.fulfill({ json: datos.encadenes.filter((e) => ['e1', 'e5'].includes(e.id)).map((e) => ({ ...e, usuario_id })) }))
  await gimnasio('realization')
  await page.goto('#/cuenta')
  const tops = page.locator('section', { has: page.getByRole('heading', { name: /Tus tops/ }) }).getByRole('link')
  await expect(tops).toHaveCount(1)
  await expect(tops.getByText('Tomas fucsias', { exact: true })).toBeVisible()
  await expect(tops.getByText('Azul', { exact: true })).toBeVisible()
  await expect(tops).toContainText('Placa · ')
  await gimnasio('v11')
  await page.goto('#/cuenta')
  const encadenes = page.locator('section', { has: page.getByRole('heading', { name: /Tus encadenes/ }) }).getByRole('link')
  await expect(encadenes).toContainText('Placa de prueba')
  await expect(encadenes.getByText('6a', { exact: true })).toBeVisible()
})

test('nombre repetido: «No es mía» pide otro nombre y no pisa la opinión', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('v11')
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: /La encadené/ }).click()
  await page.getByLabel('Tu nombre').fill('beto')
  await expect(page.getByText('Ya hay una opinión de Beto')).toBeVisible()
  await page.getByRole('radiogroup').getByRole('button', { name: 'De top' }).click()
  await page.getByRole('button', { name: 'No es mía' }).click()
  await expect(page.getByText('Otra persona ya opinó como Beto')).toBeVisible()
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect(page.getByRole('alert')).toContainText('distinguirte')
  expect(rpcs).toHaveLength(0)
  await page.getByLabel('Tu nombre').fill('Beto G.')
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect.poll(() => rpcs.length).toBe(1)
  expect(rpcs[0].datos).toMatchObject({ escalador: 'Beto G.', reemplazar: false })
})

test('tocayo: si dice que la opinión no es suya, puede cargar la propia', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.evaluate(() => localStorage.setItem('escalador', 'Ana'))
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: 'Editar' }).click()
  await page.getByRole('button', { name: 'No es mía' }).click()
  await expect(page.getByText('¡Bien ahí! Contanos')).toBeVisible()
  await expect(page.getByLabel('Comentario')).toHaveValue('')
  await expect(page.getByText('Otra persona ya opinó como Ana')).toBeVisible()
  await expect(page.locator('#tu-encadene')).toHaveCount(0)
})

test('borrar mi opinión: pregunta antes, manda la clave y vuelve al botón de encadenar', async ({ page, gimnasio, rpcs }) => {
  await gimnasio('v11')
  const id = datos.encadenes.find((e) => e.via_id === 'v-placa' && e.escalador === 'Ana')!.id
  await page.evaluate((id) => {
    localStorage.setItem('escalador', 'Ana')
    localStorage.setItem('opiniones-propias', JSON.stringify([id]))
  }, id)
  await page.goto('#/via/v-placa')
  await page.reload()
  await page.getByRole('button', { name: 'Editar' }).click()
  await page.getByRole('button', { name: 'Borrar mi opinión' }).click()
  const dialogo = page.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  expect(rpcs).toHaveLength(0)
  await page.getByRole('button', { name: 'Borrar mi opinión' }).click()
  await page.route('**/rest/v1/encadenes*', (r) => r.fulfill({ json: datos.encadenes.filter((e) => e.id !== id) }))
  await dialogo.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(page.getByText('Listo, borramos tu opinión')).toBeVisible()
  await expect(page.getByRole('button', { name: /La encadené/ })).toBeVisible()
  await expect(dialogo).toHaveCount(0)
  expect(rpcs).toEqual([{ funcion: 'borrar_encadene', datos: { encadene_id: id, clave: expect.stringMatching(/^.{20,}$/) } }])
})

test('una opinión de antes de las claves no se puede borrar sin guardarla antes como propia', async ({ page, gimnasio }) => {
  await gimnasio('v11')
  await page.evaluate(() => localStorage.setItem('escalador', 'Ana'))
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: 'Editar' }).click()
  await expect(page.getByText('Editar tu opinión')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Borrar mi opinión' })).toHaveCount(0)
})

test('editar en un celular de 320 px: el formulario entra en la tarjeta', async ({ page, gimnasio }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await gimnasio('v11')
  await page.evaluate(() => localStorage.setItem('escalador', 'Ana'))
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: 'Editar' }).click()
  await expect(page.getByRole('button', { name: 'Guardar cambios' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const cortados = await page.locator('#form-encadene').evaluate((c) => {
    const borde = c.getBoundingClientRect().right - 8
    return [...c.querySelectorAll('button, input')].filter((x) => x.getBoundingClientRect().right > borde).map((x) => x.textContent)
  })
  expect(cortados).toEqual([])
})

test('Realization: solo avisa si el bloque no parece normal', async ({ page, gimnasio }) => {
  await gimnasio('realization')
  await expect(page.locator('a[href*="b-azul"]')).toContainText('Duro para ser azul')
  await page.goto('#/via/b-azul')
  await expect(page.locator('article')).toContainText('La gente dice')
  await expect(page.getByText('Duro para ser azul')).toHaveCount(1)
  // Con la mayoría en «normal» no dice nada, ni en la lista ni adentro.
  await page.route('**/rest/v1/encadenes*', (r) => r.fulfill({ json: datos.encadenes.map((e) => ({ ...e, grado_sugerido: e.via_id === 'b-azul' ? 'normal' : e.grado_sugerido })) }))
  await page.reload()
  await expect(page.getByText('La gente dice')).toHaveCount(0)
  await expect(page.locator('article')).toContainText('Tops (2)')
  await page.goto('#/')
  await expect(page.locator('a[href*="b-azul"]')).toBeVisible()
  await expect(page.locator('a[href*="b-azul"]')).not.toContainText(/para ser|Sin opiniones/)
  await expect(page.locator('a[href*="b-verde"]')).toContainText('Sin opiniones')
})

// La medición solo se prende en la dirección publicada: se la simula con los archivos locales.
async function publicada(page: Page) {
  const envios: { crudo: string; payload: Record<string, unknown> }[] = []
  await page.route('https://chonfa.github.io/Graduador-de-vias/**', async (r) => {
    const ruta = new URL(r.request().url()).pathname.replace('/Graduador-de-vias', '')
    await r.fulfill({ response: await page.request.get(`http://localhost:4174${ruta}`) })
  })
  await page.route('https://gateway.umami.is/**', (r) => {
    const crudo = r.request().postData()!
    envios.push({ crudo, payload: JSON.parse(crudo).payload })
    return r.fulfill({ json: { cache: 'visita' }, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
  })
  return envios
}
const SITIO = 'https://chonfa.github.io/Graduador-de-vias/'

test('medición: pantallas y acciones, sin datos personales', async ({ page, rpcs }) => {
  const envios = await publicada(page)
  await page.goto(`${SITIO}#/gimnasio/realization`)
  await expect.poll(() => envios.map((e) => e.payload.url)).toEqual(['/realization/lista?utm_source=cartel'])
  await page.locator('a[href*="b-verde"]').click()
  await expect.poll(() => envios.at(-1)!.payload.url).toBe('/realization/via/b-verde')
  await page.getByRole('button', { name: /Hice top/ }).click()
  await page.getByLabel('Tu nombre').fill('Nombre Secreto')
  await page.getByLabel('Comentario').fill('comentario secreto')
  await page.getByRole('button', { name: 'Enviar opinión' }).click()
  await expect.poll(() => rpcs.length).toBe(1)
  await expect.poll(() => envios.map((e) => e.payload.name).filter(Boolean)).toEqual(['Empezó a opinar', 'Envió su opinión'])
  expect(envios.at(-1)!.payload).toMatchObject({ url: '/realization/via/b-verde', data: { gimnasio: 'realization', cuenta: 'no' } })
  expect(envios).toHaveLength(4)
  expect(envios.map((e) => e.crudo).join()).not.toMatch(/secreto/i)
})

test('medición: al volver del login no sale el código, y un link compartido se reconoce', async ({ page, rpcs }) => {
  void rpcs
  await page.route('**/auth/v1/**', (r) => r.fulfill({ status: 400, json: { error: 'x' } }))
  const envios = await publicada(page)
  await page.goto(`${SITIO}?code=codigo-secreto#/via/b-azul`)
  await expect.poll(() => envios.length).toBeGreaterThan(0)
  expect(envios.map((e) => e.crudo).join()).not.toContain('codigo-secreto')
  await page.goto('about:blank')
  envios.length = 0
  await page.goto(`${SITIO}#/via/v-placa?de=compartir`)
  await expect.poll(() => envios.map((e) => e.payload.url)).toEqual(['/v11/via/v-placa?utm_source=compartido'])
})

test('medición: un link propio a un gimnasio no se cuenta como cartel', async ({ page, rpcs }) => {
  void rpcs
  const envios = await publicada(page)
  await page.goto(`${SITIO}?utm_source=instagram#/gimnasio/realization`)
  await expect.poll(() => envios.map((e) => e.payload.url)).toEqual(['/realization/lista?utm_source=instagram'])
})

test('medición: apagada fuera de la dirección publicada', async ({ page, gimnasio }) => {
  let envios = 0
  await page.route('https://gateway.umami.is/**', (r) => { envios++; return r.abort() })
  await gimnasio('v11')
  await page.goto('#/via/v-placa')
  await page.getByRole('button', { name: /La encadené/ }).click()
  await page.waitForTimeout(600)
  expect(envios).toBe(0)
})
