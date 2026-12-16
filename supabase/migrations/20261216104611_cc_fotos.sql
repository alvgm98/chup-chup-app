-- Fotos de las recetas: bucket público para leer (el recetario se ve sin sesión) y escritura solo para miembros.
-- La app las sube ya en WebP, de 1600 px de ancho como mucho y unos 200 KB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cc_fotos', 'cc_fotos', true, 400000, array['image/webp']);

-- Cada política se limita al bucket cc_fotos: no cambia nada de otros buckets.
create policy cc_fotos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'cc_fotos' and (select public.cc_es_miembro()));
create policy cc_fotos_update on storage.objects for update to authenticated
  using (bucket_id = 'cc_fotos' and (select public.cc_es_miembro()))
  with check (bucket_id = 'cc_fotos' and (select public.cc_es_miembro()));
create policy cc_fotos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'cc_fotos' and (select public.cc_es_miembro()));
-- Para borrar una foto que se cambia, la API de Storage también necesita poder leer la fila.
create policy cc_fotos_select on storage.objects for select to authenticated
  using (bucket_id = 'cc_fotos' and (select public.cc_es_miembro()));
