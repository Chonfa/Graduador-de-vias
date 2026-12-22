-- Clave por celular para las opiniones sin cuenta (ya incluido en esquema.sql). Se puede correr más de una vez.
begin;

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

revoke execute on function encadenar from public;
grant execute on function encadenar to anon, authenticated;

commit;
