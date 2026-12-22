-- Borrar la opinión propia (ya incluido en esquema.sql). Se puede correr más de una vez.
-- Solo crea una función: no borra ni cambia ninguna opinión.
begin;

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

revoke execute on function borrar_encadene from public;
grant execute on function borrar_encadene to anon, authenticated;

commit;
