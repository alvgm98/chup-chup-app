-- Recetario entero en una llamada, para guardarlo en el móvil y abrirlo sin cobertura.
-- Cada receta va en el formato de cc_receta_json, más la fecha del último cambio y los macros de cada variante
-- (por ración, o por unidad entera si va con «rinde»), con la clave del slug de la variante ('' si es la única).
create function public.cc_recetario()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    public.cc_receta_json(r.slug) || jsonb_build_object(
      'actualizado', r.actualizado,
      'macros', coalesce((
        select jsonb_object_agg(v.slug, jsonb_strip_nulls(jsonb_build_object(
          'kcal', m.kcal, 'proteinas', m.proteinas, 'hidratos', m.hidratos, 'grasas', m.grasas,
          'fibra', m.fibra, 'azucares', m.azucares, 'saturadas', m.saturadas, 'sal', m.sal,
          'lineas_sin_peso', m.lineas_sin_peso)))
        from public.cc_variantes v
        join public.cc_variantes_macros m on m.variante_id = v.id
        where v.receta_id = r.id), '{}'::jsonb)
    ) order by r.titulo), '[]'::jsonb)
  from public.cc_recetas r
$$;

-- La tarta de queso se hace entera y se reparte: cuenta por tarta (10 porciones), no por raciones.
update public.cc_recetas
set rinde = 'tarta', rinde_plural = 'tartas', porciones = 10
where slug = 'tarta-de-queso';

update public.cc_variantes
set raciones = 1
where receta_id = (select id from public.cc_recetas where slug = 'tarta-de-queso');
