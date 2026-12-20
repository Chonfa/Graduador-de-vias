// Imagen para compartir un encadene en historias (1080×1920), dibujada en un canvas.
// Portada tal cual de la app anterior: mismos tres diseños y mismas tipografías.
import '@fontsource/barlow/400.css'
import '@fontsource/barlow/400-italic.css'
import '@fontsource/barlow/500.css'
import '@fontsource/barlow/700.css'
import { datosPresa } from './colores'
import { nombreGrado, textoEstilo, tituloVia } from './grados'
import { urlFoto } from './supabase'
import { normalizar } from './textos'
import type { Datos, Encadene, Gimnasio, Via, ViaConDatos } from './tipos'

/** 'oscura' (tipográfica, foto en círculo), 'foto' (foto de fondo) y 'tarjeta' (foto arriba y ticket abajo). */
export const FORMATOS = ['oscura', 'foto', 'tarjeta'] as const
export type Formato = (typeof FORMATOS)[number]
interface Contexto { g?: Gimnasio; datos: Datos }

// Se crea al dibujar (no al importar), así este módulo también se puede usar en las pruebas.
let logo: Path2D | null = null
const svgLogo = () => (logo ||= new Path2D('M6 22c-2-6 2-14 9-15 6-1 12 3 11 9-1 5-5 6-8 9-3 3-10 3-12-3z'))

/** La dirección de la app (sin /beta/ mientras dure la migración). */
export const baseApp = () => location.pathname.replace(/beta\/?$/, '')

function cargarImagen(src: string) {
  return new Promise<HTMLImageElement>((listo, fallo) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => listo(img)
    img.onerror = fallo
    img.src = src
  })
}

// Es "mi primer 6a" si no hay un encadene anterior de la misma persona en una vía de ese grado
// del mismo gimnasio (cada gimnasio gradúa distinto).
export function esPrimeroDelGrado(v: Via, e: Encadene, datos: Datos) {
  const mismo = (x: Encadene) => (e.usuario_id ? x.usuario_id === e.usuario_id : !x.usuario_id && normalizar(x.escalador) === normalizar(e.escalador))
  const clave = (x: Via) => `${x.gimnasio_id} ${x.grado}`
  const grado = new Map(datos.vias.map((x) => [x.id, clave(x)]))
  return !datos.encadenes.some((x) => x.id !== e.id && mismo(x) && grado.get(x.via_id) === clave(v) && x.fecha < e.fecha)
}

// Con nombre va entre comillas; sin nombre, el título es color · sector.
export const nombreCitado = (v: Via, g?: Gimnasio) => (v.nombre ? `“${v.nombre}”` : tituloVia(v, g))

function partirEnLineas(ctx: CanvasRenderingContext2D, texto: string, ancho: number, maxLineas: number) {
  const palabras = texto.split(/\s+/).filter(Boolean);
  const lineas: string[] = [];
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

const DISPLAY = '"Barlow Condensed", system-ui, sans-serif', TEXTO = 'Barlow, system-ui, sans-serif';

function dibujarMarca(ctx: CanvasRenderingContext2D, x: number, y: number, colorTexto: string, fondo: string, nombre: string) {
  ctx.save();
  ctx.translate(x - 6, y - 68);
  ctx.scale(2.6, 2.6);
  ctx.fillStyle = '#e8590c';
  ctx.fill(svgLogo());
  ctx.fillStyle = fondo;
  ctx.beginPath(); ctx.arc(15, 15, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = colorTexto;
  ctx.font = `800 64px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText(nombre.toUpperCase(), x + 92, y);
}

// Dibuja las estrellas terminando en xFin (alineadas a la derecha); devuelve el ancho usado.
function dibujarEstrellas(ctx: CanvasRenderingContext2D, n: number, xFin: number, y: number, tam: number, apagada: string) {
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

function cubrirConFoto(ctx: CanvasRenderingContext2D, foto: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const escala = Math.max(w / foto.width, h / foto.height);
  const fw = foto.width * escala, fh = foto.height * escala;
  ctx.drawImage(foto, x + (w - fw) / 2, y + (h - fh) / 2, fw, fh);
}

function puntoPresa(ctx: CanvasRenderingContext2D, hex: string, x: number, y: number, r: number, borde: string | null) {
  ctx.fillStyle = hex;
  ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill();
  if (borde) { ctx.lineWidth = 5; ctx.strokeStyle = borde; ctx.stroke(); }
  return 2 * r + 18;
}

export async function imagenHistoria(v: ViaConDatos, e: Encadene, formato: Formato, { g, datos }: Contexto): Promise<Blob> {
  const W = 1080, H = 1920, M = 78;
  await Promise.all([`800 100px ${DISPLAY}`, `400 48px ${TEXTO}`, `italic 400 48px ${TEXTO}`].map((f) => document.fonts.load(f).catch(() => {})));
  const ancho = formato === 'oscura' ? 640 : 1280;
  const foto = v.foto ? await cargarImagen(urlFoto(v.foto, ancho)).catch(() => null) : null;

  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.textBaseline = 'alphabetic';

  const estilo = textoEstilo(e.estilo).toUpperCase();
  const primero = esPrimeroDelGrado(v, e, datos);
  const etiqueta = [primero ? `MI PRIMER ${nombreGrado(v, g)}`.toUpperCase() : (g?.tipo === 'boulder' ? 'HICE TOP' : 'ENCADENADA'), estilo].filter(Boolean).join(' ');
  const marca = g?.nombre || '';
  const titulo = nombreCitado(v, g).toUpperCase();
  const detalle = [v.nombre && v.color, v.nombre && v.sector].filter(Boolean).join(' · ');
  const hex = datosPresa(v.color)?.[2] || null;
  const estrellas = Number(e.estrellas) || 0;
  const url = (location.host + baseApp()).replace(/\/$/, '');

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

  return new Promise<Blob>((listo, fallo) => c.toBlob((b) => (b ? listo(b) : fallo(new Error('No se pudo armar la imagen'))), 'image/png'));
}

