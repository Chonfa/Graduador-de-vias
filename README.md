# Grados del gimnasio

App web para que la gente del gimnasio opine si las vías están bien graduadas.

- Cargar una vía: nombre, sector, color de presas, grado marcado, descripción y foto del inicio.
- Marcarla como encadenada (de top o de primero) y decir qué grado te pareció.
- Cada vía muestra el grado promedio que le da la gente, si parece más blanda / justa / dura, y un histograma de votos.
- Una opinión por persona y vía (si volvés a opinar, se actualiza).
- Las vías se pueden marcar como desmontadas cuando se cambian.
- Puntaje de 1 a 5 estrellas, quién la armó, y un formulario de sugerencias sobre la app.

## Cómo funciona

- **GitHub Pages** sirve la página (`index.html`, `app.js`, `style.css`, `grados.js`, `config.js`).
- **Supabase** (plan gratis) es la base de datos y guarda las fotos nuevas. La página le habla directo,
  con la clave *publishable* de `config.js`, que es pública a propósito.
- **Las reglas** están en `supabase/esquema.sql`: cualquiera puede leer vías y encadenes, nadie puede
  escribir las tablas directamente y todas las escrituras pasan por funciones que validan los datos
  (`crear_via`, `encadenar`, `cambiar_activa`, `sugerir`). Las sugerencias no se pueden leer desde la página.
- **Las fotos** nuevas van al bucket `fotos` en dos tamaños (`xxx.jpg` y `xxx-chica.jpg` para la lista).
  Las de antes de la mudanza siguen en Google Drive y se muestran igual.

La carpeta `apps-script/` es la versión anterior (Google Sheets + Apps Script). Ya no se usa; queda como referencia.

## Instalación desde cero

1. Creá un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor → New query**, pegá `supabase/esquema.sql` y tocá **Run**.
3. En **Project Settings → API Keys** copiá la **Project URL** y la clave **publishable** a `config.js`.
   Nunca pongas ahí la clave *secret* ni *service_role*.
4. Subí todo a un repositorio de GitHub y activá **Settings → Pages** (rama `main`, carpeta `/ (root)`).

## Mantenimiento

- **Ver y corregir datos:** en Supabase, **Table Editor**. Si borrás una vía, se borran solas sus opiniones.
- **Leer las sugerencias:** **Table Editor → sugerencias**.
- **Pausa por inactividad:** en el plan gratis, si el proyecto pasa una semana sin uso, Supabase lo pausa.
  Se reactiva desde el panel con **Restore**.
- **Cambiar la escala de grados:** está en `grados.js` y en la función `grados()` de `supabase/esquema.sql`.
  Las dos listas tienen que ser iguales; después de cambiar el SQL, volvé a correrlo en el SQL Editor.
- **Migrar datos desde la planilla vieja:** `node supabase/migrar.js datos.json > migracion.sql`, donde
  `datos.json` es lo que devuelve la URL del Apps Script. Se puede correr más de una vez sin duplicar nada.
- **Probar en tu compu:** corré `python3 -m http.server` en esta carpeta y abrí http://localhost:8000.
