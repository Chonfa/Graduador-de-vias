// Proyecto de Supabase (Project Settings → API Keys / Data API).
// La clave "publishable" está hecha para ir en páginas públicas: los permisos los ponen
// las reglas de supabase/esquema.sql. Nunca pongas acá la clave "secret" ni "service_role".
window.SUPABASE_URL = 'https://anuontkibslaicmmlqeh.supabase.co';
window.SUPABASE_KEY = 'sb_publishable_EV3zpxF4H0ZqNY7j5wjabQ_wlmaT1pC';

// Cuentas con Google (opcionales). Necesitan Google activado en Supabase
// (Authentication → Sign In / Providers → Google). Con false se apagan y la app funciona sin cuentas.
window.LOGIN_GOOGLE = true;

// ID de cliente de Google (Google Cloud → Clientes; es público). Con él, el login usa el botón de Google
// en la página y Google muestra "chonfa.github.io" en vez del dominio de Supabase. Necesita
// https://chonfa.github.io en "Orígenes autorizados de JavaScript". Vacío = login redirigiendo por Supabase.
window.GOOGLE_CLIENT_ID = '85662621450-hhijtb72t8c642fcqsa80g7fdg2p11a2.apps.googleusercontent.com';
