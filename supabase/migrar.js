// Arma el SQL para pasar los datos de la planilla a Supabase.
// Uso: node supabase/migrar.js datos.json > migracion.sql
// (datos.json es lo que devuelve la URL del Apps Script). Después se pega en SQL Editor → Run.
// Se puede correr más de una vez: lo que ya está cargado se saltea.
const fs = require('fs');
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const txt = (v) => `'${String(v ?? '').replace(/'/g, "''")}'`;
const ts = (v) => (v && !isNaN(Date.parse(v)) ? txt(v) : 'now()');
const salida = ['begin;'];
for (const v of d.vias) {
  salida.push(`insert into vias (id, nombre, sector, color, grado, descripcion, foto, activa, creada, armador) values (${[
    txt(v.id), txt(v.nombre), txt(v.sector), txt(v.color), txt(v.grado), txt(v.descripcion),
    txt(v.foto), v.activa === '0' ? 'false' : 'true', ts(v.creada), txt(v.armador),
  ].join(', ')}) on conflict (id) do nothing;`);
}
for (const e of d.encadenes) {
  const estrellas = Number(e.estrellas);
  salida.push(`insert into encadenes (id, via_id, escalador, estilo, grado_sugerido, comentario, fecha, estrellas) values (${[
    txt(e.id), txt(e.via_id), txt(e.escalador), txt(e.estilo), txt(e.grado_sugerido), txt(e.comentario),
    ts(e.fecha), estrellas >= 1 && estrellas <= 5 ? estrellas : 'null',
  ].join(', ')}) on conflict do nothing;`);
}
salida.push('commit;', `select (select count(*) from vias) as vias, (select count(*) from encadenes) as encadenes;`);
console.log(salida.join('\n'));
