const app = document.getElementById('app');
const VEREDICTOS = {
  blanda: 'Parece más blanda',
  justa: 'Bien graduada',
  dura: 'Parece más dura',
};
const ICONOS_VEREDICTO = { blanda: '↓', justa: '✓', dura: '↑' };

// Colores de presas que se ofrecen al cargar una vía. La raíz sirve para reconocer
// variantes escritas a mano ("amarillas", "Roja", "marrón").
const COLORES = [
  ['Amarillo', 'amarill', '#fcc419'],
  ['Naranja', 'naranj', '#fd7e14'],
  ['Rojo', 'roj', '#e03131'],
  ['Rosa', 'rosa', '#f783ac'],
  ['Violeta', 'violet', '#7950f2'],
  ['Azul', 'azul', '#1c7ed6'],
  ['Celeste', 'celest', '#74c0fc'],
  ['Verde', 'verde', '#2f9e44'],
  ['Negro', 'negr', '#212529'],
  ['Blanco', 'blanc', '#f8f9fa'],
  ['Gris', 'gris', '#868e96'],
  ['Marrón', 'marron', '#8d5a2b'],
];
// Colores que solo ofrecen algunos gimnasios (config.presas_extra). El cuarto valor es el dibujo de
// la muestra; el color plano se usa donde no entra un dibujo (fondos, la imagen para compartir).
const COLORES_EXTRA = [
  ['Marmolado', 'marmol', '#9ea3a9',
    'radial-gradient(circle at 70% 30%, #e3e5e8 0 14%, transparent 15%), linear-gradient(135deg, #6b7076 0 30%, #c8ccd0 30% 48%, #80858b 48% 68%, #d4d7da 68%)'],
  ['Fucsia', 'fucsi', '#e6007e'],
  // Tenaci: verde agua granulado con el símbolo de la marca (dos triángulos blancos).
  ['Tenaci', 'tenaci', '#0aa284',
    // Comillas simples: el dibujo va adentro de un atributo style="…".
    `url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fff" d="M10 4l5.5 7.2-8 1.3zM10.5 14.2l6-1.2-3.4 6.8z"/></svg>')}') center / 58% no-repeat, radial-gradient(circle at 30% 30%, rgb(255 255 255 / .35) 0 1px, transparent 1.5px) 0 0 / 5px 5px, #0aa284`],
  // Arrampicata: naranja flúo, tirando a rojo.
  ['Arrampicata', 'arrampicat', '#ff4a1c'],
  // Blocar: casco (negro o blanco) arriba y madera laminada (vetas) abajo.
  // La blanca va primero para que «blocar blanca» escrito a mano no se tome como la negra.
  ['Blocar blanca', 'blocar blanc', '#ece8df',
    'linear-gradient(160deg, #f4f2ec 0 46%, transparent 46%), repeating-linear-gradient(160deg, #d9b98a 0 3px, #b98d5a 3px 4px, #e6cca3 4px 7px)'],
  ['Blocar', 'blocar', '#2b2b2b',
    'linear-gradient(160deg, #1f1f1f 0 46%, transparent 46%), repeating-linear-gradient(160deg, #d9b98a 0 3px, #b98d5a 3px 4px, #e6cca3 4px 7px)'],
];
const TODOS_LOS_COLORES = [...COLORES, ...COLORES_EXTRA];
// Textos que cambian según el gimnasio: en boulder se habla de «bloques» (masculino) en vez de «vías».
// [vías, boulder]. En el HTML se marcan con data-t="clave" (o data-t-alt, data-t-placeholder,
// data-t-aria-label para atributos).
const TEXTOS = {
  cargar: ['Cargar vía', 'Cargar bloque'],
  actuales: ['Vías actuales', 'Bloques actuales'],
  masEncadenadas: ['Más encadenadas', 'Con más tops'],
  masNuevas: ['Más nuevas', 'Más nuevos'],
  masViejas: ['Más viejas', 'Más viejos'],
  mejorPuntuadas: ['Mejor puntuadas', 'Mejor puntuados'],
  armadaPor: ['Armada por', 'Armado por'],
  armada: ['Armada', 'Armado'],
  quienArmo: ['Quién la armó', 'Quién lo armó'],
  guardar: ['Guardar vía', 'Guardar bloque'],
  foto: ['Foto de la vía', 'Foto del bloque'],
  inicio: ['Inicio de la vía', 'Inicio del bloque'],
  desmontada: ['Desmontada', 'Desmontado'],
  desmontadas: ['Desmontadas', 'Desmontados'],
  sobre: ['Sobre la vía', 'Sobre el bloque'],
  laEncadene: ['✔ La encadené', '✔ Hice top'],
  comoEncadenaste: ['¿Cómo la encadenaste?', '¿Cómo lo encadenaste?'],
  queTePareció: ['¿Qué te pareció la vía?', '¿Qué te pareció el bloque?'],
  activa: ['vía activa', 'bloque activo'],
  activas: ['vías activas', 'bloques activos'],
  sinNombre: ['Vía sin nombre', 'Bloque sin nombre'],
  noHay: ['Todavía no hay vías cargadas.', 'Todavía no hay bloques cargados.'],
  cargarPrimera: ['Cargar la primera', 'Cargar el primero'],
  todas: ['¡Las encadenaste todas', '¡Ya los hiciste todos'],
  noCoinciden: ['No hay vías que coincidan.', 'No hay bloques que coincidan.'],
  encadenada: ['✔ Encadenada', '✔ Hecho'],
  sinEncadenar: ['Sin encadenar', 'Sin hacer'],
  nueva: ['Nueva', 'Nuevo'],
  unaEncadenada: ['vía encadenada', 'bloque hecho'],
  variasEncadenadas: ['vías encadenadas', 'bloques hechos'],
  graficoGrados: ['Vías encadenadas por grado', 'Bloques hechos por grado'],
  cargada: ['Vía cargada', 'Bloque cargado'],
  noEncontrada: ['Vía no encontrada', 'Bloque no encontrado'],
  marcarDesmontada: ['Marcar como desmontada', 'Marcar como desmontado'],
  marcadaDesmontada: ['Vía marcada como desmontada', 'Bloque marcado como desmontado'],
  activadaDeNuevo: ['Vía activada de nuevo', 'Bloque activado de nuevo'],
  ENCADENADA: ['ENCADENADA', 'HICE TOP'],
  encadenes: ['Encadenes', 'Tops'],
  navVias: ['Vías', 'Bloques'],
  sinProyectos: ['Todavía no marcaste ninguna vía como proyecto. Hacelo desde la vía que estés probando.', 'Todavía no marcaste ningún bloque como proyecto. Hacelo desde el bloque que estés probando.'],
  tusEncadenes: ['Tus encadenes', 'Tus tops'],
  sinEncadenes: ['Sin encadenes todavía.', 'Nadie hizo top todavía.'],
  compartirEncadene: ['Compartir encadene', 'Compartir top'],
  compartiTuEncadene: ['Compartí tu encadene', 'Compartí tu top'],
  bajadaCuenta: ['Entrá con tu cuenta para llevar registro de tus encadenes y ver algunas estadísticas.',
    'Entrá con tu cuenta para llevar registro de tus tops y ver algunas estadísticas.'],
  // Texto al compartir: [el primero del grado, cualquier otro]. {via}, {grado}, {estilo}, {lugar}.
  textoCompartir: [['¡Mi primer {grado}! Encadené {via}{estilo} en {lugar} 💪', 'Encadené {via} ({grado}){estilo} en {lugar} 💪'],
    ['¡Mi primer {grado}! Le hice top a {via} en {lugar} 💪', 'Le hice top a {via} ({grado}) en {lugar} 💪']],
};

// Texto para el gimnasio de la vía v (o el elegido, sin v).
function t(clave, v) {
  return TEXTOS[clave][gimnasio(v ? v.gimnasio_id : gimnasioId)?.tipo === 'boulder' ? 1 : 0];
}

function traducir(raiz) {
  // Incluye a la raíz misma (querySelectorAll solo mira adentro).
  const todos = (sel) => [...(raiz.matches?.(sel) ? [raiz] : []), ...raiz.querySelectorAll(sel)];
  todos('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  for (const attr of ['alt', 'placeholder', 'aria-label']) {
    todos(`[data-t-${attr}]`).forEach((el) => el.setAttribute(attr, t(el.getAttribute(`data-t-${attr}`))));
  }
}

// Cómo se muestra cada estilo de encadene. Qué estilos se preguntan lo decide cada gimnasio.
const ESTILOS = { top: 'De top', primero: 'De primero' };
const textoEstilo = (estilo) => ESTILOS[estilo] || estilo || '';
const ICONO_PRESA ='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 22c-2-6 2-14 9-15 6-1 12 3 11 9-1 5-5 6-8 9-3 3-10 3-12-3z"/></svg>';

// Filtros de la lista: se mantienen al ir y volver de una vía.
const filtro = { grado: '', sector: '', desmontadas: false, sinEncadenar: false, proyectos: false, orden: leerOrden() };
const DIAS_NUEVA = 7; // una vía se marca como «Nueva» durante su primera semana

// Cómo ordenar la lista. Los empates se desempatan por las más nuevas primero.
const masNuevas = (a, b) => b.creada.localeCompare(a.creada);
const ORDENES = {
  nuevas: masNuevas,
  viejas: (a, b) => a.creada.localeCompare(b.creada),
  encadenadas: (a, b) => b.encadenes.length - a.encadenes.length || masNuevas(a, b),
  // Las que no tienen estrellas quedan al final; con el mismo promedio, primero la que tiene más votos.
  puntaje: (a, b) => b.estrellas - a.estrellas || b.estrellas_votos - a.estrellas_votos || masNuevas(a, b),
};

// El orden elegido se recuerda en este celular.
function leerOrden() {
  try {
    const o = localStorage.getItem('orden');
    return ['nuevas', 'viejas', 'encadenadas', 'puntaje'].includes(o) ? o : 'nuevas';
  } catch {
    return 'nuevas';
  }
}

// Los datos están en Supabase (ver supabase/esquema.sql). La última copia queda guardada
// en el navegador: las pantallas se dibujan al instante con ella y se actualizan cuando
// llega la respuesta nueva.
const CLAVE_DATOS = 'datos-v2';
try {
  localStorage.removeItem('datos-v1'); // copia de antes de que hubiera gimnasios
} catch {}
let cache = leerGuardado();
let cacheJSON = cache && JSON.stringify(cache);
let pedidoEnCurso = null;

function leerGuardado() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_DATOS));
  } catch {
    return null;
  }
}

// Devuelve true si los datos cambiaron.
function guardarDatos(d) {
  const json = JSON.stringify(d);
  const cambio = json !== cacheJSON;
  cache = d;
  cacheJSON = json;
  try {
    localStorage.setItem(CLAVE_DATOS, json);
  } catch {
    // Sin espacio o en modo privado: se sigue usando solo la memoria.
  }
  return cambio;
}

// Pedido a la API de Supabase. La clave "publishable" es pública a propósito:
// lo que se puede leer o escribir lo deciden las reglas de la base, no la clave.
async function supabase(ruta, opciones = {}) {
  // Con cuenta se manda también el token: la base lo usa para saber quién es (auth.uid()).
  const token = await tokenSesion();
  const res = await fetch(`${window.SUPABASE_URL}${ruta}`, {
    ...opciones,
    headers: {
      apikey: window.SUPABASE_KEY,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opciones.headers,
    },
  });
  const texto = await res.text();
  const data = texto ? JSON.parse(texto) : null;
  if (!res.ok) throw new Error(data?.message || data?.error || `Error ${res.status}`);
  return data;
}

// La base guarda tipos de verdad (booleanos, números); la app trabaja con el formato
// de texto que usaba la planilla, así no hay que tocar el resto del código.
function aTexto(gimnasios, vias, encadenes) {
  return {
    gimnasios,
    vias: vias.map((v) => ({ ...v, activa: v.activa ? '1' : '0' })),
    encadenes: encadenes.map((e) => ({ ...e, estrellas: e.estrellas == null ? '' : String(e.estrellas), usuario_id: e.usuario_id || '' })),
  };
}

// Pide los datos (comparte el pedido si ya hay uno en camino).
function refrescar() {
  if (!pedidoEnCurso) {
    pedidoEnCurso = Promise.all([
      supabase('/rest/v1/gimnasios?select=*&order=orden'),
      supabase('/rest/v1/vias?select=*&order=creada'),
      supabase('/rest/v1/encadenes?select=*&order=fecha'),
    ])
      .then(([gimnasios, vias, encadenes]) => {
        const d = aTexto(gimnasios, vias, encadenes);
        const cambio = guardarDatos(d);
        // Si el gimnasio guardado ya no existe, se pasa al primero.
        if (!gimnasio()) elegirGimnasio(gimnasios.find((g) => g.activo)?.id || gimnasioId);
        pintarMarca();
        return { datos: d, cambio };
      })
      .finally(() => (pedidoEnCurso = null));
  }
  return pedidoEnCurso;
}

async function datos() {
  return cache || (await refrescar()).datos;
}

// ---------- Gimnasios ----------
// Cada vía es de un gimnasio, con su escala, sus sectores y sus estilos (ver la tabla gimnasios).
// El gimnasio elegido se recuerda en este celular; lo de antes de que hubiera varios es de V11.
let gimnasioId = (() => {
  try {
    return localStorage.getItem('gimnasio') || 'v11';
  } catch {
    return 'v11';
  }
})();

function gimnasio(id = gimnasioId) {
  return cache?.gimnasios.find((g) => g.id === id) || null;
}

const gimnasiosActivos = () => (cache?.gimnasios || []).filter((g) => g.activo);

// La escala de grados del gimnasio de la vía (o del elegido).
function escala(v) {
  return gimnasio(v ? v.gimnasio_id : gimnasioId)?.grados || [];
}

function elegirGimnasio(id) {
  if (id === gimnasioId) return;
  gimnasioId = id;
  try {
    localStorage.setItem('gimnasio', id);
  } catch {}
  // Al cambiar de gimnasio los filtros de la lista no tienen sentido.
  filtro.sector = '';
  filtro.grado = '';
  pintarMarca();
}

// El nombre del gimnasio arriba (la última palabra en otro color) y en la pestaña.
// Si hay más de un gimnasio, al lado aparece el botón para cambiar.
function pintarMarca() {
  const g = gimnasio();
  if (!g) return;
  const palabras = g.nombre.split(' ');
  const ultima = palabras.length > 1 ? palabras.pop() : '';
  document.querySelector('.logo span').innerHTML = esc(palabras.join(' ')) + (ultima ? ` <em>${esc(ultima)}</em>` : '');
  document.title = g.nombre;
  document.getElementById('btn-gimnasios').hidden = gimnasiosActivos().length < 2;
  // Lo que está fuera de las pantallas (barra de abajo, visor de fotos).
  traducir(document.querySelector('.barra-top'));
  traducir(document.querySelector('.nav-abajo'));
  traducir(document.getElementById('visor'));
  traducir(document.getElementById('compartir'));
  pintarPermisos();
}

async function vistaGimnasios() {
  app.innerHTML = `<div class="form"><h1>Elegí el gimnasio</h1><ul class="lista-gimnasios"></ul></div>`;
  const pintar = () => {
    app.querySelector('.lista-gimnasios').innerHTML = gimnasiosActivos().map((g) =>
      `<li><a href="#/gimnasio/${esc(g.id)}" class="tarjeta-gimnasio" aria-current="${g.id === gimnasioId}">
        <b>${esc(g.nombre)}</b><span>${g.tipo === 'boulder' ? 'Boulder' : 'Vías con cuerda'}</span>
      </a></li>`).join('');
  };
  await datos();
  pintar();
}

// Las escrituras van por las funciones de la base, que validan los datos.
function rpc(funcion, parametros) {
  return supabase(`/rest/v1/rpc/${funcion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parametros),
  });
}

// Escribe y después trae los datos actualizados.
async function enviar(funcion, parametros) {
  const resultado = await rpc(funcion, parametros);
  await refrescar();
  return resultado;
}

// Sube la foto en dos tamaños: la grande para el detalle y una chica para la lista.
// Devuelve la ruta dentro del almacenamiento (p. ej. "fotos/k3j2h1.jpg").
async function subirFoto(dataUrl) {
  const nombre = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const subir = async (url, archivo) => supabase(`/storage/v1/object/fotos/${archivo}`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'false' },
    body: await (await fetch(url)).blob(),
  });
  await Promise.all([
    subir(dataUrl, `${nombre}.jpg`),
    subir(await achicar(dataUrl, 640), `${nombre}-chica.jpg`),
  ]);
  return `fotos/${nombre}.jpg`;
}

// Actualiza en segundo plano y vuelve a dibujar si cambió algo y el usuario sigue en la misma pantalla.
function actualizarDetras(vista, redibujar) {
  refrescar()
    .then(({ cambio }) => {
      if (cambio && vista === vistaActual) redibujar();
    })
    .catch(() => {});
}

// Las fotos están en Supabase ("fotos/xxx.jpg"), con una copia chica ("fotos/xxx-chica.jpg") para la lista.
function urlFoto(foto, ancho = 1280) {
  const archivo = ancho <= 640 ? foto.replace(/\.jpg$/, '-chica.jpg') : foto;
  return `${window.SUPABASE_URL}/storage/v1/object/public/${archivo}`;
}

// Resumen de opiniones: promedio sobre el índice de la escala y veredicto.
function consenso(grado, opiniones, grados) {
  const idx = opiniones.map((g) => grados.indexOf(g)).filter((i) => i >= 0);
  // Un grado marcado que ya no está en la escala (p. ej. un 5b viejo) no se puede comparar.
  if (!idx.length || !grados.includes(grado)) return { votos: 0 };
  const prom = idx.reduce((a, b) => a + b, 0) / idx.length;
  const diff = prom - grados.indexOf(grado);
  let veredicto = 'justa';
  if (diff >= 0.5) veredicto = 'dura';
  else if (diff <= -0.5) veredicto = 'blanda';
  return {
    votos: idx.length,
    grado_consenso: grados[Math.round(prom)],
    diferencia: Math.round(diff * 10) / 10,
    veredicto,
  };
}

// Algunos gimnasios (config.opinion = 'sensacion') no piden un grado sino si el bloque se sintió
// suave, normal o duro para su color. Se guarda en grado_sugerido.
// Se muestra en masculino porque se habla del bloque ("se siente duro"); en la base queda 'dura'.
const SENSACIONES = { suave: 'Suave', normal: 'Normal', dura: 'Duro' };
const VEREDICTOS_SENSACION = { blanda: 'Se siente más suave', justa: 'Se siente normal', dura: 'Se siente más duro' };
const VALOR_SENSACION = { suave: -1, normal: 0, dura: 1 };
const porSensacion = (v) => gimnasio(v?.gimnasio_id)?.config?.opinion === 'sensacion';

// Cómo se muestra lo que opinó alguien: el grado, o Suave / Normal / Dura.
function textoOpinion(v, g) {
  return porSensacion(v) ? SENSACIONES[g] || g : g;
}

function consensoSensacion(opiniones) {
  const valores = opiniones.filter((g) => g in VALOR_SENSACION).map((g) => VALOR_SENSACION[g]);
  if (!valores.length) return { votos: 0 };
  const prom = valores.reduce((a, b) => a + b, 0) / valores.length;
  const veredicto = prom >= 0.5 ? 'dura' : prom <= -0.5 ? 'blanda' : 'justa';
  return {
    votos: valores.length,
    grado_consenso: { dura: 'Duro', blanda: 'Suave', justa: 'Normal' }[veredicto],
    diferencia: 0,
    veredicto,
  };
}

// En gimnasios con grados de colores, el color de cada grado (config.colores).
function estiloGrado(v) {
  const hex = gimnasio(v.gimnasio_id)?.config?.colores?.[v.grado];
  if (!hex) return '';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const claro = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  return ` style="background:${hex};color:${claro ? '#1d1b18' : '#fff'}"`;
}

// La dificultad sobre la foto de la lista. Si es un color, va como un triángulo de ese color en la
// esquina (escrito, «Amarillo» sobre una foto amarilla no se leía); el nombre queda para lectores de pantalla.
function gradoEnFoto(v) {
  const hex = gimnasio(v.gimnasio_id)?.config?.colores?.[v.grado];
  if (!hex) return `<span class="grado">${esc(v.grado)}</span>`;
  return `<span class="grado-esquina" style="--c:${esc(hex)}" title="${esc(v.grado)}"><span class="solo-lector">${esc(v.grado)}</span></span>`;
}

// "6b", o en boulder "bloque negro" (para "Mi primer …").
function nombreGrado(v) {
  return gimnasio(v.gimnasio_id)?.tipo === 'boulder' ? `bloque ${v.grado.toLowerCase()}` : v.grado;
}

function conConsenso(via, encadenes) {
  const propios = encadenes
    .filter((e) => e.via_id === via.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const puntajes = propios.map((e) => Number(e.estrellas)).filter((n) => n >= 1 && n <= 5);
  return {
    ...via,
    encadenes: propios,
    ...(porSensacion(via)
      ? consensoSensacion(propios.map((e) => e.grado_sugerido))
      : consenso(via.grado, propios.map((e) => e.grado_sugerido), escala(via))),
    sensacion: porSensacion(via),
    estrellas: puntajes.length ? puntajes.reduce((a, b) => a + b, 0) / puntajes.length : 0,
    estrellas_votos: puntajes.length,
  };
}

// Cinco estrellas pintadas hasta el valor (admite decimales, p. ej. 4,3).
function estrellasHTML(valor) {
  const n = String(Math.round(valor * 10) / 10).replace('.', ',');
  return `<span class="estrellas" style="--valor:${valor}" role="img" aria-label="${n} de 5 estrellas">★★★★★</span>`;
}

function promedioEstrellas(v) {
  return String(Math.round(v.estrellas * 10) / 10).replace('.', ',');
}

function normalizar(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

// El nombre es opcional: si no tiene, se arma con el color y el sector ("Amarilla · Placa izquierda").
// En vías los colores de la lista se pasan a femenino porque se lee como "la vía amarilla";
// en boulder quedan en masculino ("el bloque amarillo").
function tituloVia(v) {
  if (v.nombre) return v.nombre;
  const conocido = TODOS_LOS_COLORES.find(([n]) => normalizar(n) === normalizar(v.color));
  const boulder = gimnasio(v.gimnasio_id)?.tipo === 'boulder';
  const color = conocido ? (boulder ? conocido[0] : conocido[0].replace(/o$/, 'a')) : v.color;
  return [color, v.sector].filter(Boolean).join(' · ') || t('sinNombre', v);
}

// Una opinión es "mía" si la hice con mi cuenta, o (sin cuenta) con el nombre que usé en este celular.
function esMio(e) {
  if (sesion) return e.usuario_id === sesion.user.id;
  const nombre = localStorage.getItem('escalador');
  return !e.usuario_id && !!nombre && normalizar(e.escalador) === normalizar(nombre);
}

function datosPresa(nombre) {
  const n = normalizar(nombre);
  return (n && TODOS_LOS_COLORES.find(([, raiz]) => n.startsWith(raiz))) || null;
}

function colorPresa(nombre) {
  return datosPresa(nombre)?.[2] || null;
}

function estiloPresa(nombre) {
  const c = datosPresa(nombre);
  return c ? ` style="--presa:${c[2]}${c[3] ? `;--presa-fondo:${c[3]}` : ''}"` : '';
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function plural(n, uno, varios) {
  return `${n} ${n === 1 ? uno : varios}`;
}

function hace(iso) {
  const dias = Math.floor((Date.now() - new Date(iso)) / 86400000);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 7) return `hace ${dias} días`;
  if (dias < 30) return `hace ${plural(Math.floor(dias / 7), 'semana', 'semanas')}`;
  return new Date(iso).toLocaleDateString('es-AR');
}

function veredictoHTML(v, conGrado = true) {
  if (!v.votos) return '<span class="veredicto sin">Sin opiniones</span>';
  const extra = !conGrado ? '' : v.sensacion ? ` (${v.votos})` : ` · ${esc(v.grado_consenso)} (${v.votos})`;
  return `<span class="veredicto ${v.veredicto}"><i data-icono="${ICONOS_VEREDICTO[v.veredicto]}"></i>${(v.sensacion ? VEREDICTOS_SENSACION : VEREDICTOS)[v.veredicto]}${extra}</span>`;
}

function plantilla(id) {
  const copia = document.getElementById(id).content.cloneNode(true);
  traducir(copia);
  return copia;
}

function cargando() {
  app.innerHTML = '<div class="esqueleto-hero"></div>';
}

let timerToast;
// accion (opcional): { texto, alTocar } agrega un botón al aviso y lo deja más tiempo en pantalla.
function toast(mensaje, accion) {
  const el = document.getElementById('toast');
  el.textContent = mensaje;
  if (accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = accion.texto;
    b.addEventListener('click', () => {
      el.hidden = true;
      accion.alTocar();
    });
    el.append(b);
  }
  el.hidden = false;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => (el.hidden = true), accion ? 7000 : 2800);
}

// Achica la foto en el navegador para no subir archivos de varios MB.
function comprimirFoto(file, max = 1280) {
  return achicar(URL.createObjectURL(file), max, true);
}

function achicar(src, max, liberar = false) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      if (liberar) URL.revokeObjectURL(src);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('No se pudo leer la imagen'));
    img.src = src;
  });
}

function esNueva(v) {
  return v.activa === '1' && Date.now() - new Date(v.creada).getTime() < DIAS_NUEVA * 864e5;
}

async function vistaLista() {
  const vista = vistaActual;
  app.replaceChildren(plantilla('t-lista'));
  const ul = document.getElementById('vias');
  const filtros = document.getElementById('filtros');
  const btnColor = document.getElementById('btn-color');
  const filaColores = document.getElementById('colores');
  let vias = [];
  let mias = new Set(); // vías que encadené (con mi cuenta o con mi nombre en este celular)
  // Sin cuenta ni nombre guardado no sabemos quién sos: no se muestran marcas ni el filtro.
  const conocido = () => !!sesion || !!localStorage.getItem('escalador');

  function cargar({ vias: todas, encadenes }) {
    vias = todas.filter((v) => v.gimnasio_id === gimnasioId).map((v) => conConsenso(v, encadenes));
    mias = new Set(encadenes.filter(esMio).map((e) => e.via_id));
    const activas = vias.filter((v) => v.activa === '1');
    // En la pastilla va solo el número; el texto completo queda para lectores de pantalla.
    const texto = plural(activas.length, t('activa'), t('activas'));
    app.querySelector('.contador').innerHTML = `<span aria-hidden="true">${activas.length}</span><span class="solo-lector">${esc(texto)}</span>`;
    app.querySelector('.contador').title = texto;
    pintarFiltros();
    pintar();
  }

  // Filtro por color: solo en gimnasios con grados de colores (config.colores).
  // El botón abre una fila con un círculo por grado y cuántos hay de cada uno.
  function pintarColores() {
    const colores = gimnasio()?.config?.colores;
    btnColor.hidden = !colores;
    if (!colores) {
      filtro.grado = '';
      filaColores.hidden = true;
      return;
    }
    const grados = escala();
    if (!grados.includes(filtro.grado)) filtro.grado = '';
    const activa = filtro.desmontadas ? '0' : '1';
    const cuantos = (g) => vias.filter((v) => v.activa === activa && v.grado === g).length;
    const muestra = btnColor.querySelector('.muestra-colores');
    muestra.style.background = filtro.grado
      ? colores[filtro.grado]
      : `conic-gradient(${grados.map((g, i) => `${colores[g]} ${(i / grados.length) * 100}% ${((i + 1) / grados.length) * 100}%`).join(', ')})`;
    btnColor.setAttribute('aria-pressed', !filaColores.hidden);
    btnColor.classList.toggle('activa', !!filtro.grado);
    btnColor.title = filtro.grado ? `Filtrando: ${filtro.grado}` : 'Filtrar por color';
    btnColor.setAttribute('aria-label', btnColor.title);
    filaColores.classList.toggle('atenuada', !!filtro.grado);
    filaColores.innerHTML = grados.map((g) => {
      const n = cuantos(g);
      return `<button type="button" class="bolita" data-grado="${esc(g)}" aria-pressed="${g === filtro.grado}"
        aria-label="${esc(g)}: ${n}" title="${esc(g)}"${estiloGrado({ gimnasio_id: gimnasioId, grado: g })}>${n}</button>`;
    }).join('');
  }

  function pintarFiltros() {
    pintarColores();
    // Los sectores del gimnasio, más cualquier otro que haya quedado cargado a mano antes.
    const fijos = gimnasio()?.sectores || [];
    const otros = [...new Set(vias.map((v) => v.sector).filter((s) => s && !fijos.includes(s)))].sort();
    const sectores = [...fijos, ...otros];
    if (filtro.sector && !sectores.includes(filtro.sector)) filtro.sector = '';
    const boton = (valor, texto) =>
      `<button type="button" class="filtro" data-sector="${esc(valor)}" aria-pressed="${filtro.sector === valor}">${esc(texto)}</button>`;
    // «Mis proyectos» aparece solo si hay alguno en este gimnasio.
    const conProyectos = vias.some((v) => proyectos.has(v.id));
    if (!conProyectos) filtro.proyectos = false;
    filtros.innerHTML = (conProyectos
      ? `<button type="button" class="filtro filtro-proyectos" data-proyectos aria-pressed="${filtro.proyectos}">★ Mis proyectos</button>`
      : '') +
      (conocido()
      ? `<button type="button" class="filtro filtro-pendientes" data-sin-encadenar aria-pressed="${filtro.sinEncadenar}">${t('sinEncadenar')}</button>`
      : '') +
      sectores.map((s) => boton(s, s)).join('') +
      `<button type="button" class="filtro secundario" data-desmontadas aria-pressed="${filtro.desmontadas}">${t('desmontadas')}</button>`;
  }

  function pintar() {
    const activa = filtro.desmontadas ? '0' : '1';
    const filtradas = vias.filter((v) => v.activa === activa &&
      (!filtro.sector || v.sector === filtro.sector) &&
      (!filtro.sinEncadenar || !conocido() || !mias.has(v.id)) &&
      (!filtro.proyectos || proyectos.has(v.id)) &&
      (!filtro.grado || v.grado === filtro.grado))
      .sort(ORDENES[filtro.orden]);

    if (!filtradas.length) {
      ul.innerHTML = !vias.length
        ? `<li class="vacio-grande">${ICONO_PRESA}<p>${t('noHay')}</p>${puedeCargar() ? `<a href="#/nueva" class="boton">${t('cargarPrimera')}</a>` : ''}</li>`
        : filtro.sinEncadenar && !filtro.grado && !filtro.desmontadas
          ? `<li class="vacio-grande">${ICONO_PRESA}<p>${t('todas')}${filtro.sector ? ` en ${esc(filtro.sector)}` : ''}!</p></li>`
          : `<li class="vacio-grande">${ICONO_PRESA}<p>${t('noCoinciden')}</p></li>`;
      return;
    }
    ul.innerHTML = filtradas.map((v) => `
      <li><a href="#/via/${esc(v.id)}" class="tarjeta">
        <div class="tarjeta-foto"${estiloPresa(v.color)}>
          ${v.foto ? `<img src="${esc(urlFoto(v.foto, 320))}" alt="" loading="lazy">` : `<div class="placeholder">${ICONO_PRESA}</div>`}
          ${gradoEnFoto(v)}
          ${conocido() && mias.has(v.id)
            ? `<span class="marca-via marca-hecha">${t('encadenada')}</span>`
            : proyectos.has(v.id) ? '<span class="marca-via marca-proyecto">★ Proyecto</span>'
            : esNueva(v) ? `<span class="marca-via marca-nueva">${t('nueva')}</span>` : ''}
        </div>
        <div class="tarjeta-info">
          <div class="tarjeta-titulo">${colorPresa(v.color) ? `<span class="punto"${estiloPresa(v.color)}></span>` : ''}${esc(tituloVia(v))}</div>
          ${subtitulo(v) ? `<div class="tarjeta-sub">${esc(subtitulo(v))}</div>` : ''}
          <div class="tarjeta-pie">
            ${veredictoHTML(v)}
            ${v.estrellas_votos ? `<span class="puntaje-chico" aria-label="${promedioEstrellas(v)} de 5 estrellas">★ ${promedioEstrellas(v)}</span>` : ''}
          </div>
        </div>
      </a></li>`).join('');
  }

  const orden = document.getElementById('orden');
  orden.value = filtro.orden;
  // El botón de ordenar se marca cuando el orden no es el de siempre (más nuevas primero).
  const marcarOrden = () => orden.closest('.orden').classList.toggle('activa', orden.value !== 'nuevas');
  marcarOrden();
  orden.addEventListener('change', () => {
    marcarOrden();
    filtro.orden = orden.value;
    try {
      localStorage.setItem('orden', orden.value);
    } catch {}
    pintar();
  });

  // Cerrar la fila de colores saca el filtro, para que no queden bloques ocultos sin que se note.
  btnColor.addEventListener('click', () => {
    filaColores.hidden = !filaColores.hidden;
    if (filaColores.hidden) filtro.grado = '';
    pintarColores();
    pintar();
  });
  filaColores.hidden = !filtro.grado;
  filaColores.addEventListener('click', (e) => {
    const b = e.target.closest('.bolita');
    if (!b) return;
    // Tocar el color elegido lo desmarca.
    filtro.grado = filtro.grado === b.dataset.grado ? '' : b.dataset.grado;
    pintarColores();
    pintar();
  });
  filtros.addEventListener('click', (e) => {
    const b = e.target.closest('.filtro');
    if (!b) return;
    if (b.hasAttribute('data-desmontadas')) filtro.desmontadas = !filtro.desmontadas;
    else if (b.hasAttribute('data-sin-encadenar')) filtro.sinEncadenar = !filtro.sinEncadenar;
    else if (b.hasAttribute('data-proyectos')) filtro.proyectos = !filtro.proyectos;
    // Tocar el sector elegido lo desmarca y vuelven a verse todas.
    else filtro.sector = filtro.sector === b.dataset.sector ? '' : b.dataset.sector;
    pintarFiltros();
    pintar();
  });

  if (cache) {
    cargar(cache);
    actualizarDetras(vista, () => cargar(cache));
  } else {
    ul.innerHTML = '<li class="esqueleto"></li>'.repeat(4);
    cargar(await datos());
  }
}

// Sin nombre, el color y el sector ya van en el título: no se repiten abajo.
function subtitulo(v) {
  return [v.nombre && v.sector, v.nombre && v.color, v.armador && `por ${v.armador}`].filter(Boolean).join(' · ');
}

// Cuentas con Google (opcionales). Usa la librería de Supabase solo para el login:
// se carga únicamente si LOGIN_GOOGLE está activado en config.js.
let auth = null; // cliente de Supabase Auth
let sesion = null; // sesión actual, o null si no entró
let perfil = null; // { nombre } elegido en la app, o null si todavía no eligió
// Mis proyectos (solo con cuenta): id de la vía → desde cuándo. Son privados, no van en la caché.
let proyectos = new Map();
// Gimnasios de los que la cuenta es administradora.
let adminDe = new Set();

// Algunos gimnasios (config.carga = 'admins') solo dejan cargar y desmontar a sus administradores.
// La base lo vuelve a chequear: esto es solo para no mostrar botones que no van a andar.
function puedeCargar(id = gimnasioId) {
  return gimnasio(id)?.config?.carga !== 'admins' || adminDe.has(id);
}

// El botón «Cargar» de abajo, según el gimnasio elegido y la cuenta.
function pintarPermisos() {
  const boton = document.querySelector('.nav-cargar');
  if (boton) boton.hidden = !puedeCargar();
}

async function tokenSesion() {
  if (!auth) return null;
  const { data } = await auth.getSession(); // la renueva sola si está por vencer
  return data.session?.access_token || null;
}

async function cargarPerfil() {
  perfil = sesion ? (await supabase('/rest/v1/perfiles?select=nombre'))[0] || null : null;
}

async function cargarProyectos() {
  try {
    const filas = sesion ? await supabase('/rest/v1/proyectos?select=via_id,creado') : [];
    proyectos = new Map(filas.map((p) => [p.via_id, p.creado]));
  } catch {
    proyectos = new Map(); // si falla, la app sigue andando sin proyectos
  }
}

async function cargarAdmins() {
  try {
    const filas = sesion ? await supabase('/rest/v1/admins?select=gimnasio_id') : [];
    adminDe = new Set(filas.map((a) => a.gimnasio_id));
  } catch {
    adminDe = new Set();
  }
}

async function iniciarCuentas() {
  if (!window.LOGIN_GOOGLE) return;
  document.body.classList.add('con-cuentas');
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
    auth = createClient(window.SUPABASE_URL, window.SUPABASE_KEY, {
      auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
    }).auth;
    // Al volver de Google la URL trae ?code=…: la librería lo canjea por la sesión.
    const volviendo = new URLSearchParams(location.search).has('code');
    sesion = (await auth.getSession()).data.session;
    if (volviendo) {
      const destino = sessionStorage.getItem('volver-a') || '#/';
      sessionStorage.removeItem('volver-a');
      history.replaceState(null, '', location.pathname + destino);
    }
    if (sesion) await Promise.all([cargarPerfil(), cargarProyectos(), cargarAdmins()]);
    // Recién entrado y sin nombre elegido: a elegirlo.
    if (volviendo && sesion && !perfil) history.replaceState(null, '', location.pathname + '#/cuenta');
    auth.onAuthStateChange((evento, nueva) => {
      if ((nueva?.user?.id || null) === (sesion?.user?.id || null)) {
        sesion = nueva;
        return;
      }
      sesion = nueva;
      Promise.all([cargarPerfil().catch(() => (perfil = null)), cargarProyectos(), cargarAdmins()]).finally(() => {
        pintarBotonCuenta();
        pintarPermisos();
        router();
      });
    });
  } catch (err) {
    console.error('No se pudo iniciar el login', err);
    auth = null;
  }
  pintarBotonCuenta();
  pintarPermisos();
}

function pintarBotonCuenta() {
  // El botón de cuenta ya no está arriba (ahora es «Mi escalada» en la barra de abajo).
  const boton = document.getElementById('btn-cuenta');
  if (!boton) return;
  boton.hidden = !auth;
  boton.innerHTML = perfil
    ? `<span class="avatar avatar-chico" style="--hue:${tono(perfil.nombre)}">${esc(iniciales(perfil.nombre))}</span>`
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7"/></svg>';
}

async function entrar() {
  sessionStorage.setItem('volver-a', location.hash || '#/');
  const { error } = await auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + location.pathname },
  });
  if (error) throw error;
}

let scriptGoogle = null;
function cargarScriptGoogle() {
  scriptGoogle ||= new Promise((listo, fallo) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = listo;
    s.onerror = () => {
      scriptGoogle = null;
      fallo(new Error('No se pudo cargar el login de Google'));
    };
    document.head.append(s);
  });
  return scriptGoogle;
}

// Google firma un token con el usuario y Supabase lo canjea por la sesión. El nonce evita que
// alguien reuse un token ajeno: a Google va su hash y a Supabase el original.
async function botonGoogle(contenedor, alFallar) {
  await cargarScriptGoogle();
  const nonce = crypto.randomUUID();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce));
  const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  google.accounts.id.initialize({
    client_id: window.GOOGLE_CLIENT_ID,
    nonce: hash,
    callback: async ({ credential }) => {
      const { error } = await auth.signInWithIdToken({ provider: 'google', token: credential, nonce });
      if (error) alFallar(error);
    },
  });
  contenedor.hidden = false;
  google.accounts.id.renderButton(contenedor, {
    theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'filled_black' : 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es',
    width: Math.min(400, contenedor.clientWidth || 300),
  });
}

// Histograma de barras apiladas (de primero abajo, de top arriba) con ejes, en SVG.
function histogramaApilado(cuenta, visibles, todos) {
  const grados = Object.keys(cuenta).map((g) => todos.indexOf(g));
  if (!grados.length) return '';
  const escala = todos.slice(Math.min(...grados), Math.max(...grados) + 1);
  const total = (g) => (visibles.primero ? cuenta[g]?.primero || 0 : 0) + (visibles.top ? cuenta[g]?.top || 0 : 0);
  // La escala vertical no cambia al ocultar una serie, para poder comparar.
  const maxReal = Math.max(1, ...escala.map((g) => (cuenta[g]?.primero || 0) + (cuenta[g]?.top || 0)));
  const paso = maxReal <= 5 ? 1 : maxReal <= 10 ? 2 : Math.ceil(maxReal / 5);
  const max = Math.ceil(maxReal / paso) * paso;
  const W = 320, H = 170, L = 24, R = 4, T = 8, B = 22, pw = W - L - R, ph = H - T - B;
  const ancho = pw / escala.length, barra = Math.max(4, Math.min(28, ancho - 6));
  const Y = (n) => T + ph - (n / max) * ph;
  let s = '';
  for (let n = 0; n <= max; n += paso) {
    s += `<line class="guia" x1="${L}" x2="${W - R}" y1="${Y(n)}" y2="${Y(n)}"/><text x="${L - 6}" y="${Y(n) + 3.5}" text-anchor="end">${n}</text>`;
  }
  const chico = escala.length > 12;
  escala.forEach((g, k) => {
    const cx = L + k * ancho + ancho / 2, x = cx - barra / 2;
    const p = visibles.primero ? cuenta[g]?.primero || 0 : 0, t = visibles.top ? cuenta[g]?.top || 0 : 0;
    // Segmentos con 2px de separación; el de arriba con las puntas redondeadas.
    const tramos = [['primero', 0, p], ['top', p, t]].filter(([, , n]) => n);
    tramos.forEach(([serie, desde, n], i) => {
      const y0 = Y(desde) - (i ? 1 : 0), y1 = Y(desde + n) + (i < tramos.length - 1 ? 1 : 0);
      const r = i === tramos.length - 1 ? Math.min(4, barra / 2, y0 - y1) : 0;
      s += `<path class="seg-${serie}" d="M${x},${y0} V${y1 + r} q0,${-r} ${r},${-r} H${x + barra - r} q${r},0 ${r},${r} V${y0} Z"><title>${g} · ${serie === 'top' ? 'de top' : 'de primero'}: ${n}</title></path>`;
    });
    if (!chico || k % 2 === 0) s += `<text x="${cx}" y="${H - 6}" text-anchor="middle">${g}</text>`;
  });
  s += `<line class="eje" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('graficoGrados')}">${s}</svg>`;
}

function vistaCuenta() {
  app.replaceChildren(plantilla('t-cuenta'));
  const $ = (s) => app.querySelector(s);
  $('.bajada-mi').textContent = `Tu actividad en ${gimnasio()?.nombre || 'el gimnasio'}`;
  if (!auth) {
    $('.cuenta-afuera').hidden = false;
    $('#btn-entrar').hidden = true;
    $('#error-entrar').textContent = 'Las cuentas todavía no están activadas.';
    return;
  }
  if (!sesion) {
    $('.cuenta-afuera').hidden = false;
    const mostrarError = (err) => ($('#error-entrar').textContent = err.message);
    $('#btn-entrar').addEventListener('click', () => entrar().catch(mostrarError));
    if (window.GOOGLE_CLIENT_ID) {
      // Botón propio de Google: el login pasa en esta página, sin ir por el dominio de Supabase.
      $('#btn-entrar').hidden = true;
      botonGoogle($('#google-boton'), mostrarError).catch(() => ($('#btn-entrar').hidden = false));
    }
    return;
  }

  $('.cuenta-adentro').hidden = false;
  $('.cuenta-mail').textContent = `Entraste como ${sesion.user.email}.`;
  $('.aviso-perfil').hidden = !!perfil;
  // Sin nombre elegido todavía no puede opinar: solo se muestra el formulario para elegirlo.
  if (!perfil) app.querySelectorAll('.tiles, .estadisticas, .titulo-seccion, .mis-encadenes, .mis-proyectos').forEach((el) => el.remove());
  const form = $('#form-perfil');
  const meta = sesion.user.user_metadata || {};
  form.nombre.value = perfil?.nombre || meta.given_name || (meta.full_name || meta.name || '').split(' ')[0] || '';
  // Con nombre ya elegido se muestra el nombre; el formulario aparece solo si toca "Cambiar".
  if (perfil) {
    const actual = $('.perfil-actual');
    actual.hidden = false;
    actual.querySelector('.avatar').style.setProperty('--hue', tono(perfil.nombre));
    actual.querySelector('.avatar').textContent = iniciales(perfil.nombre);
    actual.querySelector('.perfil-nombre').textContent = perfil.nombre;
    form.hidden = true;
    $('#btn-cancelar-nombre').hidden = false;
    $('#btn-cambiar-nombre').addEventListener('click', () => {
      actual.hidden = true;
      form.hidden = false;
      form.nombre.focus();
      form.nombre.select();
    });
    $('#btn-cancelar-nombre').addEventListener('click', () => vistaCuenta());
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const error = $('#error');
    const boton = form.querySelector('button[type=submit]');
    error.textContent = '';
    boton.disabled = true;
    try {
      const primeraVez = !perfil;
      await enviar('guardar_perfil', { nombre: form.nombre.value });
      await cargarPerfil();
      pintarBotonCuenta();
      toast(primeraVez ? '¡Listo! Ya podés opinar con tu cuenta' : 'Nombre actualizado');
      vistaCuenta();
    } catch (err) {
      error.textContent = err.message;
      boton.disabled = false;
    }
  });

  // Solo lo del gimnasio elegido: cada uno tiene su escala.
  const pintarMios = ({ vias: todas, encadenes }) => {
    // Al entrar directo a esta pantalla los gimnasios recién se conocen ahora.
    $('.bajada-mi').textContent = `Tu actividad en ${gimnasio()?.nombre || 'el gimnasio'}`;
    if (!perfil) return;
    const vias = todas.filter((v) => v.gimnasio_id === gimnasioId);
    const mios = encadenes
      .filter((e) => e.usuario_id === sesion.user.id && vias.some((v) => v.id === e.via_id))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
    $('.titulo-encadenes .cuenta').textContent = mios.length ? `(${mios.length})` : '';
    pintarEstadisticas(mios, vias);
    $('.mis-encadenes').innerHTML = mios.map((e) => {
      const v = vias.find((x) => x.id === e.via_id);
      return v ? `<li><button type="button" class="boton-compartir" data-id="${esc(e.id)}" aria-label="Compartir">${ICONO_COMPARTIR}</button><a href="#/via/${esc(v.id)}">
        <span class="punto"${estiloPresa(v.color)}></span>
        <span class="mio-titulo">${esc(tituloVia(v))}</span>
        <span class="mio-meta">${[textoEstilo(e.estilo), hace(e.fecha)].filter(Boolean).join(' · ')}</span>
        ${e.grado_sugerido ? `<span class="grado">${esc(textoOpinion(v, e.grado_sugerido))}</span>` : ''}
      </a></li>` : '';
    }).join('') || '<li class="vacio">Todavía no opinaste con tu cuenta.</li>';
    $('.mis-encadenes').querySelectorAll('.boton-compartir').forEach((b) => b.addEventListener('click', () => {
      const e = mios.find((x) => x.id === b.dataset.id);
      abrirCompartir(vias.find((x) => x.id === e.via_id), e);
    }));
  };
  // Cuántas vías encadenó y un histograma por grado (grado marcado de cada vía),
  // apilado de primero + de top; tocando cada serie se muestra u oculta.
  const visibles = { primero: true, top: true };
  let ultimos = null;
  const pintarEstadisticas = (mios, vias) => {
    ultimos = [mios, vias];
    // Si el gimnasio no pregunta el estilo, todo va en una sola serie y no se muestran los botones.
    const conEstilos = (gimnasio()?.estilos || []).length > 0;
    const estilo = (e) => (e.estilo === 'top' ? 'top' : 'primero');
    $('.n-total').textContent = mios.length;
    $('.l-total').textContent = t('encadenes');
    // El grado más alto encadenado; en vías cuenta solo de primero, si hay alguno.
    const grados = escala();
    const deMios = (lista) => lista.map((e) => vias.find((x) => x.id === e.via_id)).filter((v) => v && grados.includes(v.grado));
    const dePrimero = conEstilos ? deMios(mios.filter((e) => estilo(e) === 'primero')) : [];
    const candidatas = dePrimero.length ? dePrimero : deMios(mios);
    const max = candidatas.sort((a, b) => grados.indexOf(b.grado) - grados.indexOf(a.grado))[0];
    $('.max-grado').outerHTML = max
      ? `<span class="max-grado grado"${estiloGrado(max)}>${esc(max.grado)}</span>`
      : '<b class="max-grado">–</b>';
    $('.l-max').textContent = dePrimero.length ? 'Máximo de primero' : 'Máximo';
    // Proyectos de este gimnasio, del más nuevo al más viejo.
    const misProyectos = vias.filter((v) => proyectos.has(v.id))
      .sort((a, b) => proyectos.get(b.id).localeCompare(proyectos.get(a.id)));
    $('.n-proyectos').textContent = misProyectos.length;
    $('.titulo-proyectos .cuenta').textContent = misProyectos.length ? `(${misProyectos.length})` : '';
    $('.mis-proyectos').innerHTML = misProyectos.map((v) => `<li><a href="#/via/${esc(v.id)}">
        <span class="punto"${estiloPresa(v.color)}></span>
        <span class="mio-titulo">${esc(tituloVia(v))}</span>
        <span class="mio-meta">${[v.sector, `desde ${hace(proyectos.get(v.id))}`, v.activa === '1' ? '' : t('desmontada')].filter(Boolean).map(esc).join(' · ')}</span>
        <span class="grado"${estiloGrado(v)}>${esc(v.grado)}</span>
      </a></li>`).join('') || `<li class="vacio">${t('sinProyectos')}</li>`;
    $('.estadisticas').hidden = !mios.length;
    if (!mios.length) return;
    $('.series').hidden = !conEstilos;
    $('.n-primero').textContent = mios.filter((e) => estilo(e) === 'primero').length;
    $('.n-top').textContent = mios.filter((e) => estilo(e) === 'top').length;
    const cuenta = {};
    for (const e of mios) {
      const g = vias.find((x) => x.id === e.via_id)?.grado;
      if (!grados.includes(g)) continue;
      cuenta[g] ||= { primero: 0, top: 0 };
      cuenta[g][estilo(e)]++;
    }
    $('.grafico-grados').innerHTML = histogramaApilado(cuenta, conEstilos ? visibles : { primero: true, top: true }, grados);
  };
  app.querySelectorAll('.serie').forEach((b) => b.addEventListener('click', () => {
    const otra = b.dataset.serie === 'top' ? 'primero' : 'top';
    // Siempre queda al menos una serie visible.
    if (visibles[b.dataset.serie] && !visibles[otra]) return;
    visibles[b.dataset.serie] = !visibles[b.dataset.serie];
    b.setAttribute('aria-pressed', visibles[b.dataset.serie]);
    if (ultimos) pintarEstadisticas(...ultimos);
  }));
  datos().then(pintarMios).catch(() => {});

  $('#btn-salir').addEventListener('click', async () => {
    await auth.signOut();
    sesion = null;
    perfil = null;
    proyectos = new Map();
    adminDe = new Set();
    pintarBotonCuenta();
    pintarPermisos();
    toast('Saliste de tu cuenta');
    location.hash = '#/';
  });
}

function vistaSugerencias() {
  app.replaceChildren(plantilla('t-sugerencias'));
  const form = document.getElementById('form-sugerencia');
  const error = document.getElementById('error');
  try {
    form.nombre.value = perfil?.nombre || localStorage.getItem('escalador') || '';
  } catch {}

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    const boton = form.querySelector('button[type=submit]');
    boton.disabled = true;
    boton.textContent = 'Mandando…';
    try {
      // Las sugerencias no cambian nada de lo que se muestra: no hace falta refrescar.
      await rpc('sugerir', { ...Object.fromEntries(new FormData(form)), gimnasio: gimnasioId });
      toast('¡Gracias! Ya nos llegó tu sugerencia');
      location.hash = '#/';
    } catch (err) {
      error.textContent = err.message;
      boton.disabled = false;
      boton.textContent = 'Mandar sugerencia';
    }
  });
}

async function vistaNueva() {
  if (!cache) {
    cargando();
    await refrescar();
  }
  if (!puedeCargar()) {
    app.innerHTML = `<div class="vacio-grande">${ICONO_PRESA}<p>En ${esc(gimnasio()?.nombre || 'este gimnasio')} las vías las carga el gimnasio.</p><a href="#/" class="boton">Volver</a></div>`;
    return;
  }
  app.replaceChildren(plantilla('t-nueva'));
  const form = document.getElementById('form-via');
  const preview = document.getElementById('preview');
  const error = document.getElementById('error');
  const drop = app.querySelector('.foto-drop');
  const muestras = document.getElementById('muestras');
  let foto = null;

  const g = gimnasio();
  form.grado.innerHTML = '<option value="">Elegí…</option>' + g.grados.map((x) => `<option>${esc(x)}</option>`).join('');
  form.sector.innerHTML = '<option value="">Elegí…</option>' + g.sectores.map((x) => `<option>${esc(x)}</option>`).join('');
  // Un gimnasio sin sectores cargados no los pregunta.
  form.sector.required = g.sectores.length > 0;
  form.sector.closest('label').hidden = !g.sectores.length;
  form.armador.value = localStorage.getItem('armador') || '';
  if (cache) {
    const armadores = [...new Set(cache.vias.filter((v) => v.gimnasio_id === gimnasioId).map((v) => v.armador).filter(Boolean))].sort();
    document.getElementById('armadores').innerHTML = armadores.map((a) => `<option value="${esc(a)}">`).join('');
  }

  const extra = COLORES_EXTRA.filter(([nombre]) => (g.config?.presas_extra || []).includes(nombre));
  muestras.innerHTML = [...COLORES, ...extra].map(([nombre]) =>
    `<button type="button" class="muestra"${estiloPresa(nombre)} data-color="${nombre}" title="${nombre}" aria-label="${nombre}" aria-pressed="false"></button>`
  ).join('');
  const marcarMuestra = () => muestras.querySelectorAll('.muestra').forEach((m) =>
    m.setAttribute('aria-pressed', normalizar(m.dataset.color) === normalizar(form.color.value)));
  muestras.addEventListener('click', (e) => {
    const m = e.target.closest('.muestra');
    if (!m) return;
    form.color.value = m.dataset.color;
    marcarMuestra();
  });
  form.color.addEventListener('input', marcarMuestra);

  // Dos entradas: una abre la cámara y la otra la galería. Cualquiera de las dos
  // reemplaza la foto elegida antes.
  drop.querySelectorAll('.foto-input').forEach((input) => input.addEventListener('change', async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    error.textContent = '';
    try {
      foto = await comprimirFoto(file);
    } catch (err) {
      foto = null;
      error.textContent = err.message;
    }
    preview.hidden = !foto;
    drop.classList.toggle('con-foto', !!foto);
    if (foto) preview.src = foto;
  }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    // Sin nombre, el color es lo que permite reconocerla (el título se arma con él).
    if (!form.nombre.value.trim() && !form.color.value.trim()) {
      error.textContent = 'Si no le ponés nombre, elegí el color de las presas';
      return;
    }
    const boton = form.querySelector('button[type=submit]');
    boton.disabled = true;
    boton.textContent = 'Guardando…';
    try {
      const { foto: _, ...valores } = Object.fromEntries(new FormData(form));
      try {
        localStorage.setItem('armador', valores.armador.trim());
      } catch {}
      const ruta = foto ? await subirFoto(foto) : '';
      const id = await enviar('crear_via', { ...valores, foto: ruta, gimnasio: gimnasioId });
      toast(t('cargada'));
      location.hash = `#/via/${id}`;
    } catch (err) {
      error.textContent = err.message;
      boton.disabled = false;
      boton.textContent = t('guardar');
    }
  });
}

async function vistaVia(id) {
  const vista = vistaActual;
  const enCache = cache && cache.vias.some((x) => x.id === id);
  if (!enCache) {
    // Sin datos guardados, o un link a una vía que todavía no estaba en la copia local.
    cargando();
    await refrescar();
  }
  dibujarVia(id);
  if (enCache) {
    // No se redibuja si la persona está completando el formulario, para no borrarle lo que escribió.
    actualizarDetras(vista, () => {
      if (app.querySelector('#form-encadene')?.hidden !== false) dibujarVia(id);
    });
  }
}

function dibujarVia(id) {
  const { vias, encadenes } = cache;
  const via = vias.find((x) => x.id === id);
  if (!via) throw new Error(t('noEncontrada'));
  // Abrir una vía (por ejemplo, desde un link) pasa a su gimnasio.
  elegirGimnasio(via.gimnasio_id);
  const v = conConsenso(via, encadenes);
  const grados = escala(v);
  app.replaceChildren(plantilla('t-via'));
  const $ = (s) => app.querySelector(s);

  const hero = $('.hero');
  const hex = colorPresa(v.color);
  if (hex) hero.style.setProperty('--presa', hex);
  if (v.foto) {
    $('.hero-foto').src = urlFoto(v.foto);
    $('.hero-foto').hidden = false;
    hero.classList.add('con-foto');
    $('.hero-ampliar').hidden = false;
    // Tocar la foto (salvo la flecha de volver) la abre completa.
    hero.addEventListener('click', (e) => {
      if (!e.target.closest('.hero-volver')) abrirFoto(v.foto);
    });
  }
  $('.pill-desmontada').hidden = v.activa === '1';
  $('.nombre').textContent = tituloVia(v);
  $('.meta').innerHTML = (hex ? `<span class="punto"${estiloPresa(v.color)}></span>` : '') +
    esc([v.color, v.sector].filter(Boolean).join(' · '));
  // Sin nombre, el color y el sector ya están en el título.
  $('.meta').hidden = !v.nombre;
  const cuando = hace(v.creada);
  $('.armado').textContent = (v.armador ? `${t('armadaPor', v)} ${v.armador} · ` : `${t('armada', v)} `) +
    (/^\d/.test(cuando) ? `el ${cuando}` : cuando);
  $('.grado-hero').textContent = v.grado;
  if (estiloGrado(v)) {
    $('.grado-hero').setAttribute('style', estiloGrado(v).slice(' style="'.length, -1));
    $('.grado-hero').classList.add('grado-color');
  }
  $('.descripcion').textContent = v.descripcion;
  $('.tarjeta-descripcion').hidden = !(v.descripcion || '').trim();
  $('.puntaje').hidden = !v.estrellas_votos;
  $('.puntaje').innerHTML = v.estrellas_votos
    ? `${estrellasHTML(v.estrellas)} <b>${promedioEstrellas(v)}</b> <span>· ${plural(v.estrellas_votos, 'voto', 'votos')}</span>`
    : '';

  // El grado marcado ya está en la foto: acá va solo lo que dice la gente.
  // El gráfico aparece solo si no todos opinan lo mismo.
  const validas = v.sensacion ? Object.keys(SENSACIONES) : grados;
  const distintos = new Set(v.encadenes.map((e) => e.grado_sugerido).filter((g) => validas.includes(g))).size;
  $('.consenso').innerHTML = v.votos ? `
    <div class="resumen ${v.veredicto}">
      <div class="resumen-linea">
        <div class="consensuado"><small>La gente dice</small><b>${esc(v.grado_consenso)}</b></div>
        <div class="resumen-der">
          ${veredictoHTML(v, false)}
          <span class="resumen-detalle">${v.diferencia && !v.sensacion ? textoDiferencia(v.diferencia) + ' · ' : ''}${plural(v.votos, 'opinión', 'opiniones')}</span>
        </div>
      </div>
      ${distintos > 1 ? (v.sensacion ? histogramaSensacion(v) : histograma(v)) : ''}
    </div>` : `
    <div class="resumen sin-opiniones">
      <b>Todavía nadie opinó</b>
      <p>${v.sensacion ? 'Si hiciste top, contá si te pareció suave, normal o duro para su color.' : 'Si la encadenaste, contá qué grado te pareció.'}</p>
    </div>`;

  $('.cuenta').textContent = v.encadenes.length ? `(${v.encadenes.length})` : '';
  $('.encadenes').innerHTML = v.encadenes.map((e) => `
    <li>
      <span class="avatar" style="--hue:${tono(e.escalador)}">${esc(iniciales(e.escalador))}</span>
      <div>
        <div class="encadene-nombre">${esc(e.escalador)}${e.usuario_id ? '<span class="verificado" title="Opinó con su cuenta de Google">✓ Verificado</span>' : ''}</div>
        <div class="encadene-meta">${e.estilo ? `<span class="estilo-pill">${esc(textoEstilo(e.estilo))}</span>` : ''}${Number(e.estrellas) ? estrellasHTML(Number(e.estrellas)) : ''}${hace(e.fecha)}</div>
        ${e.comentario ? `<p>${esc(e.comentario)}</p>` : ''}
      </div>
      ${e.grado_sugerido ? `<span class="grado">${esc(textoOpinion(v, e.grado_sugerido))}</span>` : ''}
      ${esMio(e) ? `<button type="button" class="boton-compartir" data-id="${esc(e.id)}" aria-label="Compartir">${ICONO_COMPARTIR}</button>` : ''}
    </li>`).join('') || `<li class="vacio">${t('sinEncadenes', v)}</li>`;
  app.querySelectorAll('.encadenes .boton-compartir').forEach((b) => b.addEventListener('click', () =>
    abrirCompartir(v, v.encadenes.find((x) => x.id === b.dataset.id))));

  formularioEncadene(v);

  const btnActiva = $('#btn-activa');
  btnActiva.hidden = !puedeCargar(v.gimnasio_id);
  const activa = v.activa === '1';
  btnActiva.textContent = activa ? t('marcarDesmontada', v) : 'Volver a activar';
  btnActiva.addEventListener('click', async () => {
    btnActiva.disabled = true;
    try {
      await enviar('cambiar_activa', { via_id: id, activa: !activa });
      toast(activa ? t('marcadaDesmontada', v) : t('activadaDeNuevo', v));
      dibujarVia(id);
    } catch (err) {
      btnActiva.disabled = false;
      btnActiva.textContent = err.message;
    }
  });
}

function formularioEncadene(v) {
  const $ = (s) => app.querySelector(s);
  const form = $('#form-encadene');
  const cta = $('.cta');
  const chips = $('#chips-grado');
  const otro = $('#grado-otro');
  const error = $('#error');
  const inputEstrellas = $('#estrellas-input');
  let elegido = '';
  let estrellas = 0;

  // Tocar la misma estrella otra vez borra el puntaje (es opcional).
  inputEstrellas.innerHTML = [1, 2, 3, 4, 5].map((n) =>
    `<button type="button" class="estrella" data-n="${n}" aria-label="${plural(n, 'estrella', 'estrellas')}" aria-pressed="false">★</button>`
  ).join('');
  inputEstrellas.addEventListener('click', (e) => {
    const b = e.target.closest('.estrella');
    if (!b) return;
    const n = Number(b.dataset.n);
    estrellas = estrellas === n ? 0 : n;
    inputEstrellas.querySelectorAll('.estrella').forEach((s) => {
      s.classList.toggle('llena', Number(s.dataset.n) <= estrellas);
      s.setAttribute('aria-pressed', Number(s.dataset.n) === estrellas);
    });
  });

  // Los estilos que pregunta el gimnasio; si no pregunta ninguno (boulder), no se muestra.
  const estilos = gimnasio(v.gimnasio_id)?.estilos || [];
  $('.campo-estilo').hidden = !estilos.length;
  $('#estilos').innerHTML = estilos.map((x, n) =>
    `<label><input type="radio" name="estilo" value="${esc(x)}"${n ? '' : ' required'}><span>${esc(textoEstilo(x))}</span></label>`
  ).join('');

  // Botones con los 7 grados alrededor del marcado; el resto queda en el desplegable.
  // Si el gimnasio pide la sensación, son tres botones: Suave, Normal, Dura.
  const grados = escala(v);
  const i = grados.indexOf(v.grado);
  const desde = Math.max(0, Math.min(i - 3, grados.length - 7));
  const cercanos = v.sensacion ? Object.keys(SENSACIONES) : grados.slice(desde, desde + 7);
  // Opinar el grado (o la sensación) es opcional: se puede encadenar sin opinar.
  chips.previousElementSibling.innerHTML = (v.sensacion ? `¿Cómo te pareció para ser un ${esc(nombreGrado(v))}?` : '¿Qué grado pensás que es?') + ' <small>(opcional)</small>';
  chips.classList.toggle('chips-sensacion', v.sensacion);
  chips.innerHTML = cercanos.map((g) =>
    `<button type="button" class="chip-grado${g === v.grado ? ' marcado' : ''}" data-grado="${esc(g)}" aria-pressed="false">${esc(textoOpinion(v, g))}</button>`
  ).join('');
  otro.hidden = v.sensacion || grados.length <= cercanos.length;
  otro.innerHTML = '<option value="">Otro grado…</option>' +
    grados.filter((g) => !cercanos.includes(g)).map((g) => `<option>${esc(g)}</option>`).join('');

  function elegir(g) {
    elegido = g;
    chips.querySelectorAll('.chip-grado').forEach((c) => c.setAttribute('aria-pressed', c.dataset.grado === g));
    if (cercanos.includes(g)) otro.value = '';
  }
  chips.addEventListener('click', (e) => {
    const c = e.target.closest('.chip-grado');
    // Tocar otra vez el elegido lo borra (es opcional).
    if (c) elegir(elegido === c.dataset.grado ? '' : c.dataset.grado);
  });
  otro.addEventListener('change', () => elegir(otro.value));

  form.escalador.value = localStorage.getItem('escalador') || '';
  // Con cuenta, el nombre sale del perfil y no se pregunta.
  if (perfil) {
    $('.campo-nombre').hidden = true;
    form.escalador.required = false;
    $('.opinas-como').hidden = false;
    $('.opinas-como').innerHTML = `Opinás como <b>${esc(perfil.nombre)}</b> · <a href="#/cuenta">cambiar</a>`;
  } else if (sesion) {
    $('.campo-nombre').hidden = true;
    form.escalador.required = false;
    $('.opinas-como').hidden = false;
    $('.opinas-como').innerHTML = 'Para opinar con tu cuenta, primero <a href="#/cuenta">elegí tu nombre</a>.';
  } else if (auth) {
    $('.ayuda-cuenta').hidden = false;
  }

  // Proyecto: se marca y desmarca al toque. Si ya la encadenó, no tiene sentido.
  const btnProyecto = $('#btn-proyecto');
  const yaEncadenada = cache.encadenes.some((e) => e.via_id === v.id && esMio(e));
  btnProyecto.hidden = !auth || yaEncadenada;
  const pintarProyecto = () => {
    const es = proyectos.has(v.id);
    btnProyecto.setAttribute('aria-pressed', es);
    btnProyecto.innerHTML = `<span aria-hidden="true">${es ? '★' : '☆'}</span> Proyecto`;
    btnProyecto.title = es ? 'Sacar de mis proyectos' : 'Marcar como proyecto';
  };
  pintarProyecto();
  btnProyecto.addEventListener('click', async () => {
    if (!sesion) {
      toast('Entrá con tu cuenta para guardar proyectos', { texto: 'Entrar', alTocar: () => (location.hash = '#/cuenta') });
      return;
    }
    const si = !proyectos.has(v.id);
    btnProyecto.disabled = true;
    try {
      await rpc('proyectar', { via_id: v.id, si });
      if (si) proyectos.set(v.id, new Date().toISOString());
      else proyectos.delete(v.id);
      pintarProyecto();
      toast(si ? 'Agregado a tus proyectos' : 'Sacado de tus proyectos');
    } catch (err) {
      toast(err.message);
    } finally {
      btnProyecto.disabled = false;
    }
  });

  $('#btn-encadene').addEventListener('click', () => {
    form.hidden = false;
    cta.hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!form.escalador.value) form.escalador.focus({ preventScroll: true });
  });
  $('#btn-cancelar').addEventListener('click', () => {
    form.hidden = true;
    cta.hidden = false;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    const boton = form.querySelector('button[type=submit]');
    const valores = Object.fromEntries(new FormData(form));
    boton.disabled = true;
    boton.textContent = 'Enviando…';
    try {
      if (!sesion) localStorage.setItem('escalador', valores.escalador.trim());
      await enviar('encadenar', { ...valores, estilo: valores.estilo || null, grado_sugerido: elegido, estrellas: estrellas || null, via_id: v.id });
      if (sesion) proyectos.delete(v.id); // la base ya la sacó de los proyectos
      dibujarVia(v.id);
      // Recién opinó: el aviso ofrece compartirlo, sin interrumpir.
      const mia = cache.encadenes.find((x) => x.via_id === v.id && normalizar(x.escalador) === normalizar(perfil?.nombre || valores.escalador));
      toast('¡Gracias! Tu opinión quedó guardada', mia && { texto: 'Compartir', alTocar: () => abrirCompartir(v, mia) });
    } catch (err) {
      error.textContent = err.message;
      boton.disabled = false;
      boton.textContent = 'Enviar opinión';
    }
  });
}

function textoDiferencia(d) {
  if (d === 0) return 'Coincide con lo marcado';
  const n = String(Math.abs(d)).replace('.', ',');
  return `${d > 0 ? '+' : '−'}${n} ${Math.abs(d) === 1 ? 'grado' : 'grados'} respecto a lo marcado`;
}

function iniciales(nombre) {
  return nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

// Color estable por persona para el avatar.
function tono(nombre) {
  let h = 0;
  for (const c of normalizar(nombre)) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

// Barras con cuántos votos tiene cada grado, de un grado abajo a uno arriba del rango votado.
function histograma(v) {
  const cuenta = {};
  const grados = escala(v);
  // Solo los que opinaron un grado de la escala (opinar es opcional).
  v.encadenes.filter((e) => grados.includes(e.grado_sugerido))
    .forEach((e) => (cuenta[e.grado_sugerido] = (cuenta[e.grado_sugerido] || 0) + 1));
  const indices = [v.grado, ...Object.keys(cuenta)].map((g) => grados.indexOf(g)).filter((i) => i >= 0);
  const desde = Math.max(0, Math.min(...indices) - 1);
  const hasta = Math.min(grados.length - 1, Math.max(...indices) + 1);
  const max = Math.max(...Object.values(cuenta));
  const barras = grados.slice(desde, hasta + 1).map((g) => {
    const n = cuenta[g] || 0;
    return `<div class="barra${g === v.grado ? ' marcado' : ''}">
      <span class="n">${n || ''}</span>
      <div style="height:${(n / max) * 100}%"></div>
      <span class="g">${esc(g)}</span>
    </div>`;
  }).join('');
  return `<div class="histograma" aria-label="Votos por grado">${barras}</div>
    <div class="leyenda"><span class="l-marcado">Grado marcado</span></div>`;
}

// Barras con cuántos votos tiene Suave, Normal y Dura.
function histogramaSensacion(v) {
  const cuenta = {};
  v.encadenes.forEach((e) => (cuenta[e.grado_sugerido] = (cuenta[e.grado_sugerido] || 0) + 1));
  const max = Math.max(...Object.keys(SENSACIONES).map((s) => cuenta[s] || 0));
  const barras = Object.entries(SENSACIONES).map(([s, texto]) => {
    const n = cuenta[s] || 0;
    return `<div class="barra">
      <span class="n">${n || ''}</span>
      <div style="height:${(n / max) * 100}%"></div>
      <span class="g">${texto}</span>
    </div>`;
  }).join('');
  return `<div class="histograma histograma-sensacion" aria-label="Votos por sensación">${barras}</div>`;
}

// Cambia en cada navegación: así una actualización que llega tarde no redibuja otra pantalla.
let vistaActual = 0;

// Visor de la foto a pantalla completa. Muestra al toque la versión que ya está
// cargada y la cambia por una más grande cuando llega. Se cierra tocando, con
// Escape o con el botón atrás del celular (por eso suma una entrada al historial).
const visor = document.getElementById('visor');
function abrirFoto(id) {
  const img = visor.querySelector('img');
  img.src = urlFoto(id);
  const grande = new Image();
  grande.onload = () => {
    if (visor.open) img.src = grande.src;
  };
  grande.src = urlFoto(id, 2400);
  visor.showModal();
  history.pushState({ visor: true }, '');
}
visor.addEventListener('click', () => visor.close());
visor.addEventListener('close', () => {
  if (history.state?.visor) history.back();
});
window.addEventListener('popstate', () => {
  if (visor.open) visor.close();
});

// ---------- Compartir un encadene ----------
// Arma una imagen vertical (formato historia, 1080×1920) con el grado bien grande y la abre en el
// menú de compartir del celular. En la compu, descarga la imagen y copia el texto con el link.
const compartir = document.getElementById('compartir');
const SVG_LOGO = new Path2D('M6 22c-2-6 2-14 9-15 6-1 12 3 11 9-1 5-5 6-8 9-3 3-10 3-12-3z');

function cargarImagen(src) {
  return new Promise((listo, fallo) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => listo(img);
    img.onerror = fallo;
    img.src = src;
  });
}

function partirEnLineas(ctx, texto, ancho, maxLineas) {
  const palabras = texto.split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (ctx.measureText(prueba).width <= ancho || !actual) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  if (actual) lineas.push(actual);
  if (lineas.length > maxLineas) {
    lineas.length = maxLineas;
    let ultima = lineas[maxLineas - 1];
    while (ultima && ctx.measureText(ultima + '…').width > ancho) ultima = ultima.slice(0, -1);
    lineas[maxLineas - 1] = ultima.trimEnd() + '…';
  }
  return lineas;
}

// Es "mi primer 6a" si no hay un encadene anterior de la misma persona en una vía de ese grado
// del mismo gimnasio (cada gimnasio gradúa distinto).
function esPrimeroDelGrado(v, e) {
  const mismo = (x) => (e.usuario_id ? x.usuario_id === e.usuario_id : !x.usuario_id && normalizar(x.escalador) === normalizar(e.escalador));
  const clave = (x) => `${x.gimnasio_id} ${x.grado}`;
  const grado = new Map(cache.vias.map((x) => [x.id, clave(x)]));
  return !cache.encadenes.some((x) => x.id !== e.id && mismo(x) && grado.get(x.via_id) === clave(v) && x.fecha < e.fecha);
}

// Con nombre va entre comillas; sin nombre, el título es color · sector.
const nombreCitado = (v) => (v.nombre ? `“${v.nombre}”` : tituloVia(v));

// Tres diseños: 'oscura' (tipográfica, foto en círculo), 'foto' (foto de fondo completa) y
// 'tarjeta' (foto arriba y los datos abajo, tipo ticket). Todas de 1080×1920.
const FORMATOS_HISTORIA = ['oscura', 'foto', 'tarjeta'];
const DISPLAY = '"Barlow Condensed", system-ui, sans-serif', TEXTO = 'Barlow, system-ui, sans-serif';

function dibujarMarca(ctx, x, y, colorTexto, fondo, nombre) {
  ctx.save();
  ctx.translate(x - 6, y - 68);
  ctx.scale(2.6, 2.6);
  ctx.fillStyle = '#e8590c';
  ctx.fill(SVG_LOGO);
  ctx.fillStyle = fondo;
  ctx.beginPath(); ctx.arc(15, 15, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = colorTexto;
  ctx.font = `800 64px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText(nombre.toUpperCase(), x + 92, y);
}

// Dibuja las estrellas terminando en xFin (alineadas a la derecha); devuelve el ancho usado.
function dibujarEstrellas(ctx, n, xFin, y, tam, apagada) {
  if (!n) return 0;
  ctx.font = `${tam}px ${TEXTO}`;
  ctx.textAlign = 'right';
  const paso = tam * 1.07;
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < n ? '#fab005' : apagada;
    ctx.fillText('★', xFin - (4 - i) * paso, y);
  }
  ctx.textAlign = 'left';
  return 5 * paso;
}

function cubrirConFoto(ctx, foto, x, y, w, h) {
  const escala = Math.max(w / foto.width, h / foto.height);
  const fw = foto.width * escala, fh = foto.height * escala;
  ctx.drawImage(foto, x + (w - fw) / 2, y + (h - fh) / 2, fw, fh);
}

function puntoPresa(ctx, hex, x, y, r, borde) {
  ctx.fillStyle = hex;
  ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill();
  if (borde) { ctx.lineWidth = 5; ctx.strokeStyle = borde; ctx.stroke(); }
  return 2 * r + 18;
}

async function imagenHistoria(v, e, formato = 'oscura') {
  const W = 1080, H = 1920, M = 78;
  await Promise.all([`800 100px ${DISPLAY}`, `400 48px ${TEXTO}`, `italic 400 48px ${TEXTO}`].map((f) => document.fonts.load(f).catch(() => {})));
  const ancho = formato === 'oscura' ? 640 : 1280;
  const foto = v.foto ? await cargarImagen(urlFoto(v.foto, ancho)).catch(() => null) : null;

  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  const estilo = textoEstilo(e.estilo).toUpperCase();
  const primero = esPrimeroDelGrado(v, e);
  const etiqueta = [primero ? `MI PRIMER ${nombreGrado(v)}`.toUpperCase() : t('ENCADENADA', v), estilo].filter(Boolean).join(' ');
  const marca = gimnasio(v.gimnasio_id)?.nombre || '';
  const titulo = nombreCitado(v).toUpperCase();
  const detalle = [v.nombre && v.color, v.nombre && v.sector].filter(Boolean).join(' · ');
  const hex = colorPresa(v.color);
  const estrellas = Number(e.estrellas) || 0;
  const url = location.host + location.pathname.replace(/\/$/, '');

  if (formato === 'foto') {
    // Foto de fondo con degradé arriba y abajo para que se lea el texto.
    ctx.fillStyle = hex || '#3a3630';
    ctx.fillRect(0, 0, W, H);
    if (foto) cubrirConFoto(ctx, foto, 0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(0.2, 'rgba(0,0,0,0)');
    g.addColorStop(0.42, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,.92)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    dibujarMarca(ctx, M, 140, '#fff', '#161412', marca);
    dibujarEstrellas(ctx, estrellas, W - M, 138, 54, 'rgba(255,255,255,.35)');

    // Se arma de abajo para arriba.
    let y = H - M;
    ctx.font = `500 38px ${TEXTO}`;
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.fillText(e.escalador, M, y);
    ctx.textAlign = 'right';
    ctx.fillText(url, W - M, y);
    ctx.textAlign = 'left';
    y -= 66;
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.fillRect(M, y, W - 2 * M, 3);

    if (e.comentario) {
      ctx.font = `italic 400 50px ${TEXTO}`;
      const lineas = partirEnLineas(ctx, `“${e.comentario}”`, W - 2 * M, 3);
      y -= 50;
      ctx.fillStyle = '#fff';
      lineas.slice().reverse().forEach((l, i) => ctx.fillText(l, M, y - i * 66));
      y -= (lineas.length - 1) * 66 + 90;
    } else y -= 60;

    // Fila: color · sector a la izquierda, el grado en una pastilla blanca a la derecha.
    ctx.font = `800 110px ${DISPLAY}`;
    const anchoGrado = ctx.measureText(v.grado).width + 64;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(W - M - anchoGrado, y - 120, anchoGrado, 136, 32); ctx.fill();
    ctx.fillStyle = '#1d1b18';
    ctx.textAlign = 'center';
    ctx.fillText(v.grado, W - M - anchoGrado / 2, y - 12);
    ctx.textAlign = 'left';
    if (detalle) {
      let x = M;
      if (hex) x += puntoPresa(ctx, hex, x, y - 30, 19, 'rgba(255,255,255,.85)');
      ctx.fillStyle = '#fff';
      ctx.font = `400 46px ${TEXTO}`;
      ctx.fillText(detalle, x, y - 14);
    }
    y -= 150;

    ctx.font = `800 120px ${DISPLAY}`;
    const lineasTitulo = partirEnLineas(ctx, titulo, W - 2 * M, 2);
    ctx.fillStyle = '#fff';
    lineasTitulo.slice().reverse().forEach((l, i) => ctx.fillText(l, M, y - i * 116));
    y -= (lineasTitulo.length - 1) * 116 + 130;

    ctx.font = `700 40px ${TEXTO}`;
    const textoSello = etiqueta;
    const anchoSello = ctx.measureText(textoSello).width + 56;
    ctx.fillStyle = '#e8590c';
    ctx.beginPath(); ctx.roundRect(M, y - 48, anchoSello, 70, 35); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(textoSello, M + 28, y);
  } else if (formato === 'tarjeta') {
    // Fondo claro, foto arriba con el grado en una esquina y un "ticket" blanco abajo.
    const P = 66;
    ctx.fillStyle = '#f3f0eb';
    ctx.fillRect(0, 0, W, H);
    dibujarMarca(ctx, P, 140, '#1d1b18', '#f3f0eb', marca);

    const AN = W - 2 * P, X = P;
    // Se mide el ticket primero para saber dónde termina la foto.
    ctx.font = `800 104px ${DISPLAY}`;
    const lineasTitulo = partirEnLineas(ctx, titulo, AN - 2 * 60, 2);
    ctx.font = `400 44px ${TEXTO}`;
    const lineasComentario = e.comentario ? partirEnLineas(ctx, `“${e.comentario}”`, AN - 2 * 60, 3) : [];
    const meta = detalle || estrellas;
    const altoTicket = 60 + 44 + 20 + lineasTitulo.length * 104 + (meta ? 70 : 0) + 30 +
      lineasComentario.length * 60 + 60 + 50;
    const pie = H - 70;
    const abajoTicket = pie - 70;
    const arribaTicket = abajoTicket - altoTicket;
    const arribaFoto = 200;

    ctx.save();
    ctx.beginPath(); ctx.roundRect(X, arribaFoto, AN, arribaTicket - arribaFoto, [56, 56, 0, 0]); ctx.clip();
    ctx.fillStyle = hex || '#3a3630';
    ctx.fillRect(X, arribaFoto, AN, arribaTicket - arribaFoto);
    if (foto) cubrirConFoto(ctx, foto, X, arribaFoto, AN, arribaTicket - arribaFoto);
    ctx.restore();

    ctx.font = `800 110px ${DISPLAY}`;
    const anchoGrado = ctx.measureText(v.grado).width + 64;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(X + AN - 40 - anchoGrado, arribaFoto + 40, anchoGrado, 136, 32); ctx.fill();
    ctx.fillStyle = '#1d1b18';
    ctx.textAlign = 'center';
    ctx.fillText(v.grado, X + AN - 40 - anchoGrado / 2, arribaFoto + 40 + 108);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(X, arribaTicket, AN, altoTicket, [0, 0, 56, 56]); ctx.fill();
    ctx.strokeStyle = '#e4dfd6'; ctx.lineWidth = 5; ctx.setLineDash([16, 12]);
    ctx.beginPath(); ctx.moveTo(X + 40, arribaTicket); ctx.lineTo(X + AN - 40, arribaTicket); ctx.stroke();
    ctx.setLineDash([]);

    const xt = X + 60;
    let y = arribaTicket + 60 + 36;
    ctx.fillStyle = '#e8590c';
    ctx.font = `700 40px ${TEXTO}`;
    ctx.fillText(`✔ ${etiqueta}`, xt, y);
    y += 20;
    ctx.fillStyle = '#1d1b18';
    ctx.font = `800 104px ${DISPLAY}`;
    for (const l of lineasTitulo) { y += 104; ctx.fillText(l, xt, y - 8); }
    if (meta) {
      y += 70;
      let x = xt;
      if (detalle) {
        if (hex) x += puntoPresa(ctx, hex, x, y - 15, 17, null);
        ctx.fillStyle = '#6f6a62';
        ctx.font = `400 42px ${TEXTO}`;
        ctx.fillText(detalle, x, y);
        x += ctx.measureText(detalle).width + 30;
      }
      if (estrellas) dibujarEstrellas(ctx, estrellas, x + 5 * 46 - 46 + 40, y, 43, '#e4dfd6');
    }
    y += 30;
    ctx.font = `400 44px ${TEXTO}`;
    ctx.fillStyle = '#3a3630';
    for (const l of lineasComentario) { y += 60; ctx.fillText(l, xt, y); }
    y += 60;
    ctx.fillStyle = '#6f6a62';
    ctx.font = `500 40px ${TEXTO}`;
    ctx.fillText(`— ${e.escalador}`, xt, y);

    ctx.font = `500 36px ${TEXTO}`;
    ctx.fillStyle = '#6f6a62';
    ctx.textAlign = 'center';
    ctx.fillText(url, W / 2, pie);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#161412';
    ctx.fillRect(0, 0, W, H);
    dibujarMarca(ctx, M, 134, '#fff', '#161412', marca);
    dibujarEstrellas(ctx, estrellas, W - M, 132, 54, '#4a463f');

    // Se mide primero el alto del bloque para centrarlo entre el encabezado y el pie.
    // El grado va del mismo tamaño que el nombre.
    const tam = 108;
    ctx.font = `800 ${tam}px ${DISPLAY}`;
    const lineasTitulo = partirEnLineas(ctx, titulo, W - 2 * M, 2);
    ctx.font = `400 48px ${TEXTO}`;
    const lineasComentario = e.comentario ? partirEnLineas(ctx, e.comentario, W - 2 * M - 40, 4) : [];
    const alto = 360 + 110 + 30 + tam + lineasTitulo.length * 112 + (detalle ? 76 : 0) +
      (lineasComentario.length ? 66 + lineasComentario.length * 66 : 0);
    const arriba = Math.max(230, (H - alto) / 2 - 20);

    // Foto en un círculo con borde naranja (o el color de la presa si no hay foto).
    const R = 180, cx = M + R, cy = arriba + R;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = hex || '#3a3630';
    ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    if (foto) cubrirConFoto(ctx, foto, cx - R, cy - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#e8590c';
    ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, Math.PI * 2); ctx.stroke();

    let y = cy + R + 110;
    ctx.fillStyle = '#e8590c';
    let tamEtiqueta = 72;
    ctx.font = `800 ${tamEtiqueta}px ${DISPLAY}`;
    while (ctx.measureText(`✔ ${etiqueta}`).width > W - 2 * M && tamEtiqueta > 40) ctx.font = `800 ${(tamEtiqueta -= 4)}px ${DISPLAY}`;
    ctx.fillText(`✔ ${etiqueta}`, M, y);

    ctx.font = `800 ${tam}px ${DISPLAY}`;
    y += 30 + tam;
    ctx.fillStyle = '#fff';
    ctx.fillText(v.grado, M - 4, y);
    for (const linea of lineasTitulo) {
      y += 112;
      ctx.fillText(linea, M, y);
    }

    if (detalle) {
      y += 76;
      let x = M;
      if (hex) x += puntoPresa(ctx, hex, M, y - 16, 19, 'rgba(255,255,255,.8)');
      ctx.fillStyle = '#a29c92';
      ctx.font = `400 46px ${TEXTO}`;
      ctx.fillText(detalle, x, y);
    }

    if (lineasComentario.length) {
      ctx.font = `400 48px ${TEXTO}`;
      const y0 = y + 66;
      ctx.fillStyle = '#e8590c';
      ctx.fillRect(M, y0 - 4, 9, lineasComentario.length * 66 + 10);
      ctx.fillStyle = '#d8d2c8';
      lineasComentario.forEach((l, i) => ctx.fillText(l, M + 40, y0 + 48 + i * 66));
    }

    // Abajo: quién y el link.
    ctx.font = `500 38px ${TEXTO}`;
    ctx.fillStyle = '#a29c92';
    ctx.fillText(e.escalador, M, H - M);
    ctx.textAlign = 'right';
    ctx.fillText(url, W - M, H - M);
    ctx.textAlign = 'left';
  }

  return new Promise((listo, fallo) => c.toBlob((b) => (b ? listo(b) : fallo(new Error('No se pudo armar la imagen'))), 'image/png'));
}

let paraCompartir = null; // { archivo, texto, url }
let compartiendo = null; // { v, e } del encadene que está abierto
let formatoHistoria = FORMATOS_HISTORIA.includes(localStorage.getItem('formato-historia')) ? localStorage.getItem('formato-historia') : 'oscura';

async function abrirCompartir(v, e, titulo = t('compartiTuEncadene', v)) {
  compartir.querySelector('h2').textContent = titulo;
  compartiendo = { v, e };
  compartir.showModal();
  await armarHistoria();
}

// Arma la imagen con el formato elegido. Si se cambia de formato mientras se arma, gana el último.
async function armarHistoria() {
  const { v, e } = compartiendo;
  const pedido = compartiendo.pedido = {};
  const img = compartir.querySelector('img');
  const boton = document.getElementById('btn-compartir');
  const error = document.getElementById('error-compartir');
  compartir.querySelectorAll('.formatos button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.formato === formatoHistoria));
  img.hidden = true;
  compartir.querySelector('.compartir-cargando').hidden = false;
  error.textContent = '';
  boton.disabled = true;
  paraCompartir = null;
  try {
    const blob = await imagenHistoria(v, e, formatoHistoria);
    if (compartiendo?.pedido !== pedido) return;
    const url = `${location.origin}${location.pathname}#/via/${v.id}`;
    const estilo = e.estilo ? ` ${textoEstilo(e.estilo).toLowerCase()}` : '';
    const lugar = gimnasio(v.gimnasio_id)?.nombre || '';
    paraCompartir = {
      archivo: new File([blob], `encadene-${v.id}.png`, { type: 'image/png' }),
      texto: t('textoCompartir', v)[esPrimeroDelGrado(v, e) ? 0 : 1]
        .replace('{via}', nombreCitado(v)).replace('{grado}', nombreGrado(v))
        .replace('{estilo}', estilo).replace('{lugar}', lugar),
      url,
    };
    URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(blob);
    img.hidden = false;
    compartir.querySelector('.compartir-cargando').hidden = true;
    boton.disabled = false;
  } catch (err) {
    if (compartiendo?.pedido !== pedido) return;
    compartir.querySelector('.compartir-cargando').hidden = true;
    error.textContent = err.message;
  }
}

compartir.querySelectorAll('.formatos button').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.formato === formatoHistoria || !compartiendo) return;
  formatoHistoria = b.dataset.formato;
  localStorage.setItem('formato-historia', formatoHistoria);
  armarHistoria();
}));
compartir.addEventListener('close', () => { compartiendo = null; });

document.getElementById('btn-compartir').addEventListener('click', async () => {
  if (!paraCompartir) return;
  const { archivo, texto, url } = paraCompartir;
  const datos = { files: [archivo], text: `${texto} ${url}` };
  try {
    if (navigator.canShare?.(datos)) {
      await navigator.share(datos);
    } else {
      // Sin menú de compartir con archivos (la compu): baja la imagen y copia el texto.
      const a = document.createElement('a');
      a.href = URL.createObjectURL(archivo);
      a.download = archivo.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      await navigator.clipboard?.writeText(`${texto} ${url}`).catch(() => {});
      toast('Imagen descargada y texto copiado');
    }
    compartir.close();
  } catch (err) {
    if (err.name !== 'AbortError') document.getElementById('error-compartir').textContent = err.message;
  }
});
document.getElementById('btn-compartir-cerrar').addEventListener('click', () => compartir.close());

const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

async function router() {
  if (visor.open) visor.close();
  vistaActual++;
  const [, ruta, id] = location.hash.split('/');
  // Link de un gimnasio (el QR de cada uno): lo elige y muestra sus vías.
  if (ruta === 'gimnasio' && id) {
    await datos().catch(() => {});
    if (gimnasio(decodeURIComponent(id))) elegirGimnasio(decodeURIComponent(id));
    location.replace('#/');
    return;
  }
  document.body.dataset.ruta = ['nueva', 'sugerencias', 'via', 'cuenta', 'gimnasios'].includes(ruta) ? ruta : 'lista';
  // En la barra de abajo se marca la sección: una vía es parte de la lista y sugerencias, de «Mi escalada».
  const seccion = { via: 'lista', sugerencias: 'cuenta' }[document.body.dataset.ruta] || document.body.dataset.ruta;
  document.querySelectorAll('.nav-abajo a').forEach((a) => {
    if (a.dataset.seccion === seccion) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  try {
    if (ruta === 'nueva') await vistaNueva();
    else if (ruta === 'gimnasios') await vistaGimnasios();
    else if (ruta === 'sugerencias') vistaSugerencias();
    else if (ruta === 'cuenta') vistaCuenta();
    else if (ruta === 'via' && id) await vistaVia(decodeURIComponent(id));
    else await vistaLista();
  } catch (err) {
    app.innerHTML = `<div class="vacio-grande">${ICONO_PRESA}<p>${esc(err.message)}</p><a href="#/" class="boton">Volver</a></div>`;
  }
  window.scrollTo(0, 0);
}

// Instalación como app. Android y Chrome de escritorio ofrecen el diálogo propio;
// en iPhone no existe, así que se explica cómo agregarla a la pantalla de inicio.
function avisoInstalar() {
  const aviso = document.getElementById('instalar');
  const texto = aviso.querySelector('.instalar-texto');
  const boton = document.getElementById('btn-instalar');
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const descartado = () => {
    try {
      return localStorage.getItem('instalar-descartado') === '1';
    } catch {
      return false;
    }
  };
  if (instalada || descartado()) return;

  document.getElementById('btn-cerrar-instalar').addEventListener('click', () => {
    aviso.hidden = true;
    try {
      localStorage.setItem('instalar-descartado', '1');
    } catch {}
  });

  let pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedidoInstalar = e;
    texto.textContent = 'Instalá la app para abrirla más rápido desde el celular.';
    boton.hidden = false;
    aviso.hidden = false;
  });
  boton.addEventListener('click', async () => {
    if (!pedidoInstalar) return;
    pedidoInstalar.prompt();
    const { outcome } = await pedidoInstalar.userChoice;
    pedidoInstalar = null;
    if (outcome === 'accepted') aviso.hidden = true;
  });
  window.addEventListener('appinstalled', () => (aviso.hidden = true));

  const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (esIOS) {
    texto.innerHTML = 'Para instalarla: tocá <b>Compartir</b> <span aria-hidden="true">⬆︎</span> y después <b>Agregar a inicio</b>.';
    aviso.hidden = false;
  }
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

avisoInstalar();
pintarMarca();
window.addEventListener('hashchange', router);
// Si hay cuentas, primero se recupera la sesión (es local y rápido) para dibujar ya con ella.
iniciarCuentas().finally(router);
