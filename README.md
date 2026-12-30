# Grados del gimnasio

App web para que la gente del gimnasio opine si las vías están bien graduadas. Sirve para varios gimnasios: cada uno tiene su escala, sus sectores y sus estilos.

- Cargar una vía: nombre, sector, color de presas, grado marcado, descripción y foto del inicio.
- Marcarla como encadenada (de top o de primero) y decir qué grado te pareció.
- Cada vía muestra el grado promedio que le da la gente, si parece más blanda / justa / dura, y un histograma de votos.
- Una opinión por persona y vía (si volvés a opinar, se actualiza). Cada uno puede borrar la suya desde «Editar».
- Las vías se pueden marcar como desmontadas cuando se cambian.
- Puntaje de 1 a 5 estrellas, quién la armó, y un formulario de sugerencias sobre la app.
- Con cuenta: «Mi escalada» con estadísticas, y proyectos (vías que estás probando, privados).

## Cómo funciona

- **La app** está en `web/` (React + TypeScript + Tailwind/shadcn, ver `web/MIGRACION.md`). En cada push a
  `main`, GitHub Actions corre las pruebas, la compila y la publica en **GitHub Pages** junto con
  `privacidad.html`, `terminos.html` y `cartel/`. Si falla algo, queda publicada la versión anterior.
- **Supabase** (plan gratis) es la base de datos y guarda las fotos nuevas. La página le habla directo,
  con la clave *publishable* de `web/.env`, que es pública a propósito.
- **Las reglas** están en `supabase/esquema.sql`: cualquiera puede leer vías y encadenes, nadie puede
  escribir las tablas directamente y todas las escrituras pasan por funciones que validan los datos
  (`crear_via`, `encadenar`, `cambiar_activa`, `cambiar_activa_sector`, `sugerir`, `guardar_perfil`, `proyectar`). Las sugerencias
  no se pueden leer desde la página, y los proyectos los ve solo su dueño.
- **Las fotos** nuevas van al bucket `fotos` en dos tamaños (`xxx.jpg` y `xxx-chica.jpg` para la lista).
  Las de antes de la mudanza se copiaron desde Drive (`fotos/drive-<id>.jpg`, ver `supabase/fotos-drive-a-supabase.sql`).

La carpeta `apps-script/` es la versión anterior (Google Sheets + Apps Script). Ya no se usa; queda como referencia.

## Instalación desde cero

1. Creá un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor → New query**, pegá `supabase/esquema.sql` y tocá **Run**.
3. En **Project Settings → API Keys** copiá la **Project URL** y la clave **publishable** a `web/.env`.
   Nunca pongas ahí la clave *secret* ni *service_role*.
4. Subí todo a un repositorio de GitHub y en **Settings → Pages** elegí **GitHub Actions** como fuente.

## Cuentas con Google (opcionales)

Sin cuenta se puede usar todo igual. Quien entra con Google elige un nombre que queda reservado
(nadie sin cuenta puede opinar con él) y solo esa cuenta puede cambiar sus opiniones.

1. **Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com)): creá un proyecto.
   - **Google Auth Platform → Branding / Pantalla de consentimiento:** tipo *Externo*, nombre de la app y tu mail.
   - **Clientes → Crear cliente → Aplicación web.**
     - Orígenes de JavaScript autorizados: `https://chonfa.github.io`
     - URI de redireccionamiento autorizados: `https://anuontkibslaicmmlqeh.supabase.co/auth/v1/callback`
   - Copiá el **ID de cliente** y el **secreto**.
   - **Público:** tocá **Publicar app** para que pueda entrar cualquiera (en modo prueba solo entran los usuarios de prueba).
2. **Supabase → Authentication → Sign In / Providers → Google:** activalo y pegá el ID y el secreto.
3. **Supabase → Authentication → URL Configuration:** en *Site URL* y en *Redirect URLs* poné
   `https://chonfa.github.io/Graduador-de-vias/`.
4. Corré `supabase/esquema.sql` de nuevo en el SQL Editor (agrega lo de cuentas sin tocar los datos).
5. En `web/.env` poné el ID de cliente en `VITE_GOOGLE_CLIENT_ID` (es público; el secreto va solo en Supabase).

## Mantenimiento

- **Ver cuánta gente entra:** en [Umami](https://cloud.umami.is). La app manda solo lo que está en `web/src/lib/medir.ts` (sin nombres ni mails);
  si se mide algo nuevo, contarlo también en `privacidad.html`. Para distinguir un link propio (Instagram, WhatsApp), agregarle `?utm_source=instagram` antes del `#`
  (por ejemplo `…/Graduador-de-vias/?utm_source=instagram#/gimnasio/v11`).
- **Ver y corregir datos:** en Supabase, **Table Editor**. Si borrás una vía, se borran solas sus opiniones.
- **Leer las sugerencias:** **Table Editor → sugerencias**.
- **Cuentas:** los nombres elegidos están en **Table Editor → perfiles** y los usuarios en **Authentication → Users**.
- **Pausa por inactividad:** en el plan gratis, si el proyecto pasa una semana sin uso, Supabase lo pausa.
  Se reactiva desde el panel con **Restore**.
- **Administradores:** si un gimnasio tiene `"carga": "admins"` en su `config` (V11 lo tiene), solo sus
  admins cargan vías y las marcan como desmontadas; en los demás puede cualquiera. **Editar** una vía ya
  cargada pueden solo los admins de ese gimnasio, en todos. Para sumar a alguien,
  que entre una vez con Google y después, en el SQL Editor:
  `insert into admins select id, 'v11' from auth.users where email = 'su-mail@gmail.com';`
  (para sacarlo, `delete from admins where ...`). Los mails no van en este repositorio.
- **Desmontar un sector entero:** si el gimnasio tiene `"desmontar_sector": true` en su `config` (Realization lo tiene),
  sus admins ven «Desmontar todo el sector» al elegir un sector en la lista. Pide confirmación, se puede deshacer y conserva las opiniones.
- **Cambiar la escala, los sectores o los estilos de un gimnasio:** se editan en la tabla `gimnasios` (panel de Supabase → Table Editor). La página los lee de ahí.
- **Agregar un gimnasio:** una fila nueva en `gimnasios` (ver los comentarios en `supabase/esquema.sql`). Su link es `…/#/gimnasio/<id>` (para el QR). Con más de un gimnasio activo aparece el botón para cambiar al lado del nombre.
  Las dos listas tienen que ser iguales; después de cambiar el SQL, volvé a correrlo en el SQL Editor.
- **Migrar datos desde la planilla vieja:** `node supabase/migrar.js datos.json > migracion.sql`, donde
  `datos.json` es lo que devuelve la URL del Apps Script. Se puede correr más de una vez sin duplicar nada.
- **Probar en tu compu:** en `web/`, `npm install` y `npm run dev` (ver los comandos en `web/MIGRACION.md`).
