-- Desmontar un sector entero en Realization (ya incluido en esquema.sql). Se puede correr más de una vez.
-- Solo crea una función y habilita la opción: no desmonta ni cambia ninguna vía.
-- Quién la puede usar: los administradores de Realization (tabla admins, ver «Administradores» en el README).
begin;

-- En Realization sus administradores pueden desmontar un sector entero de una vez.
update gimnasios set config = config || '{"desmontar_sector": true}'
 where id = 'realization' and not config ? 'desmontar_sector';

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

revoke execute on function cambiar_activa_sector from public, anon;
grant execute on function cambiar_activa_sector to authenticated;

commit;
