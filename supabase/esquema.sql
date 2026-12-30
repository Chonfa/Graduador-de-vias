-- Base de datos de la app en Supabase. Se pega entera en SQL Editor → New query → Run.
-- Se puede volver a correr sin romper nada: solo crea lo que falta y reemplaza las funciones.
--
-- Cómo está armado:
--   * Cualquiera puede LEER vías y encadenes (la página los muestra a todo el mundo).
--   * Nadie puede escribir las tablas directamente. Todas las escrituras pasan por las
--     funciones de abajo (crear_via, editar_via, encadenar, cambiar_activa, cambiar_activa_sector, sugerir), que validan los datos.
--   * Las sugerencias no se pueden leer desde la página: solo se ven en el panel de Supabase.
--   * Las fotos van al bucket público "fotos".
--   * Cuentas (opcionales, con Google): quien entra elige un nombre en "perfiles". Ese nombre queda
--     reservado: nadie sin cuenta puede opinar con él. Sin cuenta se puede seguir usando todo igual:
--     cada celular tiene una clave propia, y solo desde él se cambian sus opiniones.
--   * Varios gimnasios: cada vía es de un gimnasio, y cada gimnasio tiene su escala de grados,
--     sus sectores y sus estilos (top / primero; en boulder puede no haber ninguno).
--     La cuenta y el nombre de cada persona sirven en todos los gimnasios.
--   * Proyectos (con cuenta): las vías que alguien está probando. Son privados: cada uno ve solo
--     los suyos. Al encadenar la vía, sale sola de sus proyectos.

create or replace function nuevo_id() returns text language sql volatile as $$
  select substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)
$$;

-- Gimnasios. La página lee esta tabla para saber qué escala, sectores y estilos mostrar.
--   tipo:     'vias' (con cuerda) o 'boulder'.
--   grados:   la escala, de más fácil a más difícil. En boulder pueden ser colores.
--   estilos:  cómo se puede encadenar ('top', 'primero'). Vacío = no se pregunta.
--   sectores: los que se ofrecen al cargar una vía.
--   config:   ajustes extra que lee la página:
--               colores:      el color de cada grado ({"Verde": "#2f9e44", …}), para pintarlo.
--               opinion:      'sensacion' = en vez de un grado se opina suave / normal / dura.
--               presas_extra: colores de presas que solo tiene ese gimnasio (["Marmolado"]).
--               carga:        'admins' = solo sus administradores (tabla admins) cargan y desmontan vías.
--               desmontar_sector: true = sus administradores pueden desmontar un sector entero de una vez.
create table if not exists gimnasios (
  id       text primary key check (id ~ '^[a-z0-9-]{2,30}$'),
  nombre   text not null check (char_length(nombre) between 1 and 60),
  tipo     text not null default 'vias' check (tipo in ('vias', 'boulder')),
  grados   text[] not null check (cardinality(grados) > 0),
  estilos  text[] not null default '{}',
  sectores text[] not null default '{}',
  config   jsonb not null default '{}',
  activo   boolean not null default true,
  orden    int not null default 0
);

-- V11 ya estaba antes de que hubiera varios gimnasios: todo lo viejo queda a su nombre.
-- Si ya existe no se toca (para cambiarlo, editalo en el panel o con un update).
insert into gimnasios (id, nombre, tipo, grados, estilos, sectores, orden) values (
  'v11', 'V11 Escalada', 'vias',
  array['4','4+','5','5+',
        '6a','6a+','6b','6b+','6c','6c+',
        '7a','7a+','7b','7b+','7c','7c+',
        '8a','8a+','8b','8b+','8c','8c+','9a'],
  array['top', 'primero'],
  array['Placa izquierda', 'Placa derecha', 'Desplome izquierdo', 'Desplome derecho'],
  1
) on conflict (id) do nothing;

insert into gimnasios (id, nombre, tipo, grados, estilos, sectores, config, orden) values (
  'realization', 'Realization Escalada', 'boulder',
  array['Gris', 'Verde', 'Amarillo', 'Azul', 'Rojo', 'Negro'],
  '{}',
  array['Placa', 'Desplome', 'Sala verde', 'Sala jabalina'],
  '{"opinion": "sensacion",
    "presas_extra": ["Marmolado", "Blocar", "Blocar blanca", "Fucsia", "Arrampicata", "Tenaci"],
    "colores": {"Gris": "#868e96", "Verde": "#2f9e44", "Amarillo": "#fcc419",
                "Azul": "#1c7ed6", "Rojo": "#e03131", "Negro": "#212529"}}',
  2
) on conflict (id) do nothing;

-- Presas que se agregaron después de crear el gimnasio (no pisa el resto de la config).
-- Agrega al final las que falten, en este orden.
update gimnasios
   set config = jsonb_set(config, '{presas_extra}', coalesce(config->'presas_extra', '[]') || (
         select coalesce(jsonb_agg(p.nombre order by p.n), '[]')
           from unnest(array['Blocar', 'Blocar blanca', 'Fucsia', 'Arrampicata', 'Tenaci']) with ordinality as p(nombre, n)
          where not coalesce(config->'presas_extra', '[]') ? p.nombre))
 where id = 'realization';

-- En V11 solo los administradores cargan y desmontan vías.
update gimnasios set config = config || '{"carga": "admins"}'
 where id = 'v11' and config->>'carga' is distinct from 'admins';

-- En Realization sus administradores pueden desmontar un sector entero de una vez.
update gimnasios set config = config || '{"desmontar_sector": true}'
 where id = 'realization' and not config ? 'desmontar_sector';

-- Tablas. El grado no se valida acá (sí en las funciones) para poder importar vías
-- viejas con grados que ya no están en la escala, como 5b.
create table if not exists vias (
  id          text primary key default nuevo_id(),
  nombre      text not null default '' check (char_length(nombre) <= 80),
  sector      text not null default '' check (char_length(sector) <= 60),
  color       text not null default '' check (char_length(color) <= 30),
  grado       text not null check (char_length(grado) <= 30),
  descripcion text not null default '' check (char_length(descripcion) <= 1000),
  foto        text not null default '',
  activa      boolean not null default true,
  creada      timestamptz not null default now(),
  armador     text not null default '' check (char_length(armador) <= 60)
);

create table if not exists encadenes (
  id             text primary key default nuevo_id(),
  via_id         text not null references vias (id) on delete cascade,
  escalador      text not null check (char_length(escalador) between 1 and 60),
  estilo         text check (char_length(estilo) <= 20),
  grado_sugerido text not null check (char_length(grado_sugerido) <= 30),
  comentario     text not null default '' check (char_length(comentario) <= 500),
  fecha          timestamptz not null default now(),
  estrellas      smallint check (estrellas between 1 and 5)
);

create table if not exists sugerencias (
  id     text primary key default nuevo_id(),
  fecha  timestamptz not null default now(),
  nombre text not null default '' check (char_length(nombre) <= 60),
  texto  text not null check (char_length(texto) between 1 and 2000)
);

-- Cuentas. usuario_id queda vacío en lo que se cargó sin cuenta.
alter table encadenes add column if not exists usuario_id uuid references auth.users (id) on delete set null;
alter table sugerencias add column if not exists usuario_id uuid references auth.users (id) on delete set null;

-- Clave de cada celular, para lo que se opina sin cuenta: solo desde el mismo celular se puede cambiar.
-- Acá va su huella (sha256), nunca la clave, y nadie la puede leer desde la página. con_clave avisa si tiene:
-- las opiniones de antes de este cambio no tienen, y las puede reclamar quien diga que son suyas.
alter table encadenes add column if not exists con_clave boolean not null default false;
create table if not exists encadenes_claves (
  encadene_id text primary key references encadenes (id) on delete cascade,
  huella      text not null
);
alter table encadenes_claves enable row level security;
revoke all on encadenes_claves from anon, authenticated;

-- Una opinión por persona y vía: sin cuenta, por nombre (sin importar mayúsculas); con cuenta, por usuario.
-- Alguien con cuenta y alguien sin cuenta pueden llamarse igual: quedan las dos.
create unique index if not exists encadenes_una_sin_cuenta on encadenes (via_id, lower(escalador)) where usuario_id is null;
create unique index if not exists encadenes_una_con_cuenta on encadenes (via_id, usuario_id) where usuario_id is not null;
drop index if exists encadenes_una_por_persona;

create table if not exists perfiles (
  id     uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  creado timestamptz not null default now()
);
create unique index if not exists perfiles_nombre on perfiles (lower(nombre));

create table if not exists proyectos (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  via_id     text not null references vias (id) on delete cascade,
  creado     timestamptz not null default now(),
  primary key (usuario_id, via_id)
);

-- Administradores de cada gimnasio. Se agregan a mano en el SQL Editor (ver README).
create table if not exists admins (
  usuario_id  uuid not null references auth.users on delete cascade,
  gimnasio_id text not null references gimnasios on delete cascade,
  primary key (usuario_id, gimnasio_id)
);

-- Varios gimnasios. Lo que no dice de qué gimnasio es, es de V11 (así la versión anterior
-- de la página sigue andando mientras se actualiza).
alter table vias add column if not exists gimnasio_id text not null default 'v11' references gimnasios (id);
alter table sugerencias add column if not exists gimnasio_id text not null default 'v11' references gimnasios (id);
create index if not exists vias_gimnasio on vias (gimnasio_id);
-- Los grados pueden ser colores ("Amarillo") y los estilos dependen del gimnasio: se validan
-- en las funciones con la configuración de cada uno. En boulder el estilo puede quedar vacío.
alter table vias drop constraint if exists vias_grado_check;
alter table vias add constraint vias_grado_check check (char_length(grado) <= 30);
alter table encadenes drop constraint if exists encadenes_grado_sugerido_check;
alter table encadenes add constraint encadenes_grado_sugerido_check check (char_length(grado_sugerido) <= 30);
alter table encadenes drop constraint if exists encadenes_estilo_check;
alter table encadenes add constraint encadenes_estilo_check check (char_length(estilo) <= 20);
alter table encadenes alter column estilo drop not null;

-- Permisos: solo lectura de vías y encadenes. Sin políticas de escritura, nadie escribe directo.
alter table gimnasios enable row level security;
alter table vias enable row level security;
alter table encadenes enable row level security;
alter table sugerencias enable row level security;
alter table perfiles enable row level security;
alter table proyectos enable row level security;
alter table admins enable row level security;

drop policy if exists "leer gimnasios" on gimnasios;
create policy "leer gimnasios" on gimnasios for select to anon, authenticated using (true);
drop policy if exists "leer vias" on vias;
create policy "leer vias" on vias for select to anon, authenticated using (true);
drop policy if exists "leer encadenes" on encadenes;
create policy "leer encadenes" on encadenes for select to anon, authenticated using (true);

-- Cada uno ve solo su propio perfil (los nombres ya se ven en los encadenes).
drop policy if exists "ver mi perfil" on perfiles;
create policy "ver mi perfil" on perfiles for select to authenticated using (id = auth.uid());
drop policy if exists "ver mis proyectos" on proyectos;
create policy "ver mis proyectos" on proyectos for select to authenticated using (usuario_id = auth.uid());
-- Cada uno ve solo de qué gimnasios es admin (para mostrarle los botones).
drop policy if exists "ver si soy admin" on admins;
create policy "ver si soy admin" on admins for select to authenticated using (usuario_id = auth.uid());

revoke all on gimnasios, vias, encadenes, sugerencias, perfiles, proyectos, admins from anon, authenticated;
grant select on gimnasios, vias, encadenes to anon, authenticated;
grant select on perfiles, proyectos, admins to authenticated;

-- Escrituras. "security definer" hace que corran con permisos del dueño de la base,
-- así pueden escribir aunque la página no pueda. Por eso validan todo lo que reciben.
create or replace function limpiar(v text, max int) returns text language sql immutable as $$
  select left(btrim(coalesce(v, '')), max)
$$;

-- Si el gimnasio limita la carga a sus admins, solo ellos pueden cargar y desmontar.
create or replace function puede_cargar(gimnasio text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select g.config->>'carga' from gimnasios g where g.id = puede_cargar.gimnasio), '') <> 'admins'
      or exists (select 1 from admins a where a.usuario_id = auth.uid() and a.gimnasio_id = puede_cargar.gimnasio)
$$;

-- Las versiones anteriores de crear_via y sugerir no tenían el gimnasio: se borran para que no
-- queden dos funciones con el mismo nombre. La escala fija grados() ya no se usa.
drop function if exists crear_via(text, text, text, text, text, text, text);
drop function if exists sugerir(text, text);
drop function if exists grados();

-- Sin gimnasio es de V11 (lo que manda la versión anterior de la página).
create or replace function crear_via(
  nombre text, sector text, color text, grado text,
  descripcion text default '', foto text default '', armador text default '',
  gimnasio text default 'v11'
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_id text := nuevo_id();
  v_grados text[];
begin
  select g.grados into v_grados from gimnasios g where g.id = crear_via.gimnasio and g.activo;
  if v_grados is null then
    raise exception 'Gimnasio no encontrado';
  end if;
  if not puede_cargar(crear_via.gimnasio) then
    raise exception 'En este gimnasio solo los administradores cargan vías';
  end if;
  if grado is null or not (limpiar(grado, 30) = any (v_grados)) then
    raise exception 'Grado inválido';
  end if;
  if limpiar(nombre, 80) = '' and limpiar(color, 30) = '' then
    raise exception 'Si no le ponés nombre, elegí el color de las presas';
  end if;
  insert into vias (id, nombre, sector, color, grado, descripcion, foto, armador, gimnasio_id)
  values (v_id, limpiar(nombre, 80), limpiar(sector, 60), limpiar(color, 30), limpiar(grado, 30),
          limpiar(descripcion, 1000), limpiar(foto, 200), limpiar(armador, 60), crear_via.gimnasio);
  return v_id;
end $$;

-- Con cuenta, el nombre sale del perfil (lo que mande la página se ignora).
-- Sin cuenta, no se puede usar un nombre que tenga reservado alguien con cuenta.
-- Si ya había una opinión sin cuenta con ese nombre en la vía:
--   * hecha desde este celular (misma clave): se cambia; si ahora tiene cuenta, pasa a la cuenta.
--   * de otro celular: no se toca. Sin cuenta hay que usar otro nombre; con cuenta quedan las dos.
--   * de antes de las claves: se cambia solo si la persona dijo que es suya (reemplazar).
-- La versión anterior de la página no manda clave: con las que no tienen, sigue como antes.
-- Devuelve el id de la opinión.
drop function if exists encadenar(text, text, text, text, text, int);
create or replace function encadenar(
  via_id text, escalador text, estilo text, grado_sugerido text,
  comentario text default '', estrellas int default null,
  clave text default null, reemplazar boolean default false
) returns text
language plpgsql security definer set search_path = public as $$
-- Los parámetros se llaman igual que las columnas (así los manda la página):
-- adentro se los nombra siempre como encadenar.x para no confundirlos.
#variable_conflict use_column
declare
  v_usuario uuid := auth.uid();
  v_nombre text;
  v_grados text[];
  v_estilos text[];
  v_estilo text;
  v_huella text;
  v_id text;
  v_con_clave boolean;
  v_es_mia boolean;
begin
  -- La escala y los estilos válidos son los del gimnasio de la vía. Si el gimnasio opina por
  -- sensación, en vez de un grado se guarda 'suave', 'normal' o 'dura'.
  select case when g.config ->> 'opinion' = 'sensacion' then array['suave', 'normal', 'dura'] else g.grados end,
         g.estilos
    into v_grados, v_estilos
  from vias v join gimnasios g on g.id = v.gimnasio_id where v.id = encadenar.via_id;
  if v_grados is null then
    raise exception 'Vía no encontrada';
  end if;
  if v_usuario is not null then
    select p.nombre into v_nombre from perfiles p where p.id = v_usuario;
    if v_nombre is null then
      raise exception 'Antes de opinar, elegí tu nombre en tu cuenta';
    end if;
  else
    v_nombre := limpiar(encadenar.escalador, 60);
    if v_nombre = '' then
      raise exception 'Falta tu nombre';
    end if;
    if exists (select 1 from perfiles p where lower(p.nombre) = lower(v_nombre)) then
      raise exception 'Ese nombre es de alguien con cuenta. Si sos vos, entrá con Google; si no, usá otro nombre.';
    end if;
  end if;
  -- Si el gimnasio no pregunta el estilo (boulder), se guarda vacío.
  if cardinality(v_estilos) > 0 then
    if encadenar.estilo is null or not (encadenar.estilo = any (v_estilos)) then
      raise exception 'Estilo inválido';
    end if;
    v_estilo := encadenar.estilo;
  end if;
  -- Opinar el grado es opcional: sin opinión se guarda ''.
  if encadenar.grado_sugerido is null or not (encadenar.grado_sugerido = any (array_append(v_grados, ''))) then
    raise exception 'Grado inválido';
  end if;
  if encadenar.estrellas is not null and encadenar.estrellas not between 1 and 5 then
    raise exception 'Puntaje inválido';
  end if;
  if encadenar.clave is not null then
    if char_length(encadenar.clave) not between 20 and 100 then
      raise exception 'Clave inválida';
    end if;
    v_huella := encode(sha256(convert_to(encadenar.clave, 'UTF8')), 'hex');
  end if;

  if v_usuario is not null then
    select e.id into v_id from encadenes e where e.via_id = encadenar.via_id and e.usuario_id = v_usuario for update;
  end if;
  if v_id is null then
    select e.id, e.con_clave into v_id, v_con_clave from encadenes e
     where e.via_id = encadenar.via_id and e.usuario_id is null and lower(e.escalador) = lower(v_nombre) for update;
    v_es_mia := (v_con_clave and exists (select 1 from encadenes_claves c where c.encadene_id = v_id and c.huella = v_huella))
             or (not v_con_clave and (v_huella is null or coalesce(encadenar.reemplazar, false)));
    if v_id is not null and not v_es_mia then
      if v_usuario is not null then
        v_id := null; -- es de otra persona: la de la cuenta va aparte
      elsif v_con_clave then
        raise exception 'Otra persona ya opinó con ese nombre. Agregale algo al tuyo para distinguirte.';
      else
        raise exception 'Ya hay una opinión con ese nombre. Contanos si es tuya.';
      end if;
    end if;
  end if;

  if v_id is null then
    insert into encadenes (via_id, escalador, estilo, grado_sugerido, comentario, estrellas, usuario_id)
    values (encadenar.via_id, v_nombre, v_estilo, encadenar.grado_sugerido,
            limpiar(encadenar.comentario, 500), encadenar.estrellas, v_usuario)
    returning id into v_id;
  else
    -- Editar no cambia la fecha: queda la del encadene.
    update encadenes e set
      escalador      = v_nombre,
      estilo         = v_estilo,
      grado_sugerido = encadenar.grado_sugerido,
      comentario     = limpiar(encadenar.comentario, 500),
      estrellas      = encadenar.estrellas,
      usuario_id     = v_usuario
    where e.id = v_id;
  end if;
  -- Con cuenta la opinión es de la cuenta y no necesita clave.
  if v_usuario is not null then
    delete from encadenes_claves c where c.encadene_id = v_id;
    update encadenes e set con_clave = false where e.id = v_id and e.con_clave;
  elsif v_huella is not null then
    insert into encadenes_claves (encadene_id, huella) values (v_id, v_huella) on conflict (encadene_id) do nothing;
    update encadenes e set con_clave = true where e.id = v_id and not e.con_clave;
  end if;
  -- Encadenada: deja de ser proyecto.
  if v_usuario is not null then
    delete from proyectos p where p.usuario_id = v_usuario and p.via_id = encadenar.via_id;
  end if;
  return v_id;
exception when unique_violation then
  -- Dos envíos a la vez con el mismo nombre.
  raise exception 'Alguien acaba de opinar con ese nombre. Probá de nuevo.';
end $$;

-- Borra una opinión propia: con cuenta, las de la cuenta; sin cuenta, las hechas desde este celular (misma clave).
-- Las de antes de las claves no se sabe de quién son: primero hay que editarla diciendo que es suya.
create or replace function borrar_encadene(encadene_id text, clave text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from encadenes e
   where e.id = borrar_encadene.encadene_id
     and case when e.usuario_id is not null then e.usuario_id = auth.uid()
              else exists (select 1 from encadenes_claves c where c.encadene_id = e.id
                            and c.huella = encode(sha256(convert_to(borrar_encadene.clave, 'UTF8')), 'hex')) end;
  if not found then
    raise exception 'Esta opinión no se puede borrar desde este celular';
  end if;
end $$;

-- Crea o cambia el nombre de la cuenta, y lo actualiza en todas sus opiniones.
create or replace function guardar_perfil(nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_usuario uuid := auth.uid();
  v_nombre text := limpiar(guardar_perfil.nombre, 60);
begin
  if v_usuario is null then
    raise exception 'Tenés que entrar con tu cuenta';
  end if;
  if v_nombre = '' then
    raise exception 'Falta tu nombre';
  end if;
  if exists (select 1 from perfiles p where lower(p.nombre) = lower(v_nombre) and p.id <> v_usuario) then
    raise exception 'Ese nombre ya lo usa otra persona';
  end if;
  insert into perfiles (id, nombre) values (v_usuario, v_nombre)
  on conflict (id) do update set nombre = excluded.nombre;
  update encadenes e set escalador = v_nombre where e.usuario_id = v_usuario;
exception when unique_violation then
  raise exception 'Ese nombre ya lo usa otra persona';
end $$;

create or replace function cambiar_activa(via_id text, activa boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_gimnasio text;
begin
  select v.gimnasio_id into v_gimnasio from vias v where v.id = cambiar_activa.via_id;
  if v_gimnasio is null then
    raise exception 'Vía no encontrada';
  end if;
  if not puede_cargar(v_gimnasio) then
    raise exception 'En este gimnasio solo los administradores desmontan vías';
  end if;
  update vias v set activa = cambiar_activa.activa where v.id = cambiar_activa.via_id;
end $$;

-- Desmonta de una vez todas las vías activas de un sector (o las vuelve a activar, para deshacer).
-- Solo administradores, y solo en los gimnasios que lo tienen en su config. Es todo o nada.
-- via_ids son las que la persona vio al confirmar: si mientras tanto cambió el sector, no se toca nada.
create or replace function cambiar_activa_sector(gimnasio text, sector text, via_ids text[], activa boolean) returns void
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_ids text[];
begin
  if not exists (select 1 from admins a where a.usuario_id = auth.uid() and a.gimnasio_id = cambiar_activa_sector.gimnasio) then
    raise exception 'Solo los administradores del gimnasio pueden desmontar un sector entero';
  end if;
  if not exists (select 1 from gimnasios g where g.id = cambiar_activa_sector.gimnasio and g.config->'desmontar_sector' = 'true') then
    raise exception 'En este gimnasio no se puede desmontar un sector entero';
  end if;
  if cambiar_activa_sector.activa is null or coalesce(cardinality(cambiar_activa_sector.via_ids), 0) = 0 then
    raise exception 'No hay nada para cambiar en este sector';
  end if;
  -- Al desmontar tienen que ser justo las activas del sector; al reactivar, alcanza con que sean del sector.
  select array_agg(x.id) into v_ids from (
    select v.id from vias v
     where v.gimnasio_id = cambiar_activa_sector.gimnasio and v.sector = cambiar_activa_sector.sector
       and case when cambiar_activa_sector.activa then v.id = any (cambiar_activa_sector.via_ids) else v.activa end
     order by v.id for update
  ) x;
  if v_ids is null or not (v_ids @> cambiar_activa_sector.via_ids and v_ids <@ cambiar_activa_sector.via_ids) then
    raise exception 'El sector cambió mientras tanto y no se tocó nada. Cerrá y probá de nuevo.';
  end if;
  update vias v set activa = cambiar_activa_sector.activa where v.id = any (v_ids);
end $$;

-- Editar una vía mal cargada: solo los administradores de su gimnasio, también donde cualquiera puede cargar.
-- No toca la fecha, las opiniones ni si está activa. Sin foto nueva (null) queda la que tenía.
create or replace function editar_via(
  via_id text, nombre text, sector text, color text, grado text,
  descripcion text, armador text, foto text default null
) returns void
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_via vias;
  v_grados text[];
begin
  select * into v_via from vias v where v.id = editar_via.via_id;
  if v_via.id is null then
    raise exception 'Vía no encontrada';
  end if;
  if not exists (select 1 from admins a where a.usuario_id = auth.uid() and a.gimnasio_id = v_via.gimnasio_id) then
    raise exception 'Solo los administradores del gimnasio pueden editar';
  end if;
  select g.grados into v_grados from gimnasios g where g.id = v_via.gimnasio_id;
  -- Un grado viejo que ya no está en la escala se puede dejar como estaba.
  if editar_via.grado is null or not (editar_via.grado = any (array_append(v_grados, v_via.grado))) then
    raise exception 'Grado inválido';
  end if;
  if limpiar(editar_via.nombre, 80) = '' and limpiar(editar_via.color, 30) = '' then
    raise exception 'Si no le ponés nombre, elegí el color de las presas';
  end if;
  update vias v set
    nombre      = limpiar(editar_via.nombre, 80),
    sector      = limpiar(editar_via.sector, 60),
    color       = limpiar(editar_via.color, 30),
    grado       = editar_via.grado,
    descripcion = limpiar(editar_via.descripcion, 1000),
    armador     = limpiar(editar_via.armador, 60),
    foto        = coalesce(nullif(limpiar(editar_via.foto, 200), ''), v.foto)
  where v.id = editar_via.via_id;
end $$;

create or replace function sugerir(texto text, nombre text default '', gimnasio text default 'v11') returns void
language plpgsql security definer set search_path = public as $$
begin
  if limpiar(sugerir.texto, 2000) = '' then
    raise exception 'Escribí tu sugerencia';
  end if;
  if not exists (select 1 from gimnasios g where g.id = sugerir.gimnasio) then
    raise exception 'Gimnasio no encontrado';
  end if;
  insert into sugerencias (nombre, texto, usuario_id, gimnasio_id)
  values (limpiar(sugerir.nombre, 60), limpiar(sugerir.texto, 2000), auth.uid(), sugerir.gimnasio);
end $$;

-- Marca o desmarca una vía como proyecto de la cuenta que llama.
create or replace function proyectar(via_id text, si boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_usuario uuid := auth.uid();
begin
  if v_usuario is null then
    raise exception 'Entrá con tu cuenta para guardar proyectos';
  end if;
  if not exists (select 1 from vias v where v.id = proyectar.via_id) then
    raise exception 'Vía no encontrada';
  end if;
  if proyectar.si then
    -- Un tope generoso para que nadie llene la tabla con un script.
    if (select count(*) from proyectos p where p.usuario_id = v_usuario) >= 300 then
      raise exception 'Llegaste al máximo de proyectos';
    end if;
    insert into proyectos (usuario_id, via_id) values (v_usuario, proyectar.via_id)
    on conflict do nothing;
  else
    delete from proyectos p where p.usuario_id = v_usuario and p.via_id = proyectar.via_id;
  end if;
end $$;

revoke execute on function crear_via, editar_via, encadenar, borrar_encadene, cambiar_activa, cambiar_activa_sector, sugerir, guardar_perfil, proyectar, puede_cargar from public;
revoke execute on function puede_cargar from anon, authenticated;
grant execute on function crear_via, encadenar, borrar_encadene, cambiar_activa, sugerir, guardar_perfil, proyectar to anon, authenticated;
revoke execute on function editar_via, cambiar_activa_sector from anon;
grant execute on function editar_via, cambiar_activa_sector to authenticated;

-- Fotos: bucket público de solo JPEG de hasta 2 MB (la página ya las achica antes de subirlas).
-- Se puede subir pero no reemplazar ni borrar desde la página.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg'])
on conflict (id) do update set
  public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg'];

drop policy if exists "subir fotos" on storage.objects;
create policy "subir fotos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'fotos');
