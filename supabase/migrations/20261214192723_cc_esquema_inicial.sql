-- =============================================================================
-- Chup Chup · esquema inicial dentro del proyecto Supabase compartido (Tandem)
-- Todo lleva el prefijo cc_: tablas, tipos, funciones, vistas, triggers, políticas
-- e índices. No toca nada de otras apps; de auth.users solo referencia el id.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tipos
-- -----------------------------------------------------------------------------
create type public.cc_tipo_plato as enum (
  'carne', 'pescado', 'arroz', 'pasta', 'guisos', 'legumbres', 'verduras', 'sopas-y-cremas',
  'ensaladas', 'masas-y-panes', 'pizzas', 'salsas', 'aperitivos', 'postres'
);
create type public.cc_dificultad as enum ('facil', 'media', 'dificil');
-- Fases de los pasos, en el orden en que se hacen
create type public.cc_fase as enum ('dia_antes', 'previa', 'preparacion', 'al_servir');
create type public.cc_etiqueta_nota as enum ('consejo', 'variante', 'se_conserva', 'para_servir', 'truco');
create type public.cc_fuente_macros as enum ('mercadona', 'bedca', 'usda', 'etiqueta', 'estimacion');
create type public.cc_momento as enum ('desayuno', 'almuerzo', 'comida', 'merienda', 'cena');
create type public.cc_tipo_comida as enum ('receta', 'sobras', 'alimento', 'fuera', 'texto');

-- -----------------------------------------------------------------------------
-- Utilidades
-- -----------------------------------------------------------------------------
create function public.cc_tocar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Hogar y miembros. La app no crea usuarios: los miembros se dan de alta a mano
-- con cuentas que ya existen en auth.users.
-- -----------------------------------------------------------------------------
create table public.cc_hogares (
  id     uuid primary key default gen_random_uuid(),
  nombre text not null,
  creado timestamptz not null default now()
);

create table public.cc_miembros (
  usuario_id    uuid primary key references auth.users (id) on delete cascade,
  hogar_id      uuid not null references public.cc_hogares (id) on delete cascade,
  nombre        text not null,
  aviso_vispera boolean not null default true,
  creado        timestamptz not null default now()
);
create index cc_miembros_hogar_idx on public.cc_miembros (hogar_id);

create function public.cc_mi_hogar()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select hogar_id from public.cc_miembros where usuario_id = (select auth.uid())
$$;

create function public.cc_es_miembro()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.cc_miembros where usuario_id = (select auth.uid()))
$$;

-- -----------------------------------------------------------------------------
-- Tiendas, pasillos e ingredientes (catálogo común)
-- -----------------------------------------------------------------------------
create table public.cc_tiendas (
  id     uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  orden  smallint not null default 0
);

create table public.cc_pasillos (
  id        uuid primary key default gen_random_uuid(),
  tienda_id uuid not null references public.cc_tiendas (id) on delete cascade,
  nombre    text not null,
  orden     smallint not null default 0,
  unique (tienda_id, nombre),
  unique (id, tienda_id)
);

create table public.cc_ingredientes (
  id             uuid primary key default gen_random_uuid(),
  nombre         text not null,              -- genérico, como se diría que está en la nevera
  plural         text,
  tienda_id      uuid references public.cc_tiendas (id) on delete set null,
  pasillo_id     uuid,
  basico         boolean not null default false,  -- sal, aceite de oliva, agua: se dan por hechos
  se_compra      boolean not null default true,
  -- valores por 100 g
  kcal           numeric(6,1) not null check (kcal >= 0),
  proteinas      numeric(5,1) not null check (proteinas >= 0),
  hidratos       numeric(5,1) not null check (hidratos >= 0),
  grasas         numeric(5,1) not null check (grasas >= 0),
  fibra          numeric(5,1) check (fibra >= 0),
  azucares       numeric(5,1) check (azucares >= 0),
  saturadas      numeric(5,1) check (saturadas >= 0),
  sal            numeric(5,2) check (sal >= 0),
  densidad       numeric(5,3) check (densidad > 0),  -- g por ml, para medidas de volumen
  fuente         public.cc_fuente_macros not null,
  fuente_detalle text,                        -- producto o referencia de la fuente
  creado_por     uuid default auth.uid() references auth.users (id) on delete set null,
  creado         timestamptz not null default now(),
  actualizado    timestamptz not null default now(),
  foreign key (pasillo_id, tienda_id) references public.cc_pasillos (id, tienda_id) on delete set null (pasillo_id),
  check (pasillo_id is null or tienda_id is not null)
);
create unique index cc_ingredientes_nombre_key on public.cc_ingredientes (lower(nombre));
create index cc_ingredientes_tienda_idx on public.cc_ingredientes (tienda_id);
create index cc_ingredientes_pasillo_idx on public.cc_ingredientes (pasillo_id, tienda_id);
create index cc_ingredientes_creado_por_idx on public.cc_ingredientes (creado_por);
create trigger cc_ingredientes_actualizado before update on public.cc_ingredientes
  for each row execute function public.cc_tocar_actualizado();

-- Cuánto pesa una unidad de medida de un ingrediente: 'ud' (una pieza), 'diente', 'cda', 'lata'…
create table public.cc_equivalencias (
  ingrediente_id uuid not null references public.cc_ingredientes (id) on delete cascade,
  unidad         text not null,
  gramos         numeric(7,2) not null check (gramos > 0),
  primary key (ingrediente_id, unidad)
);

-- Gramos de una cantidad: equivalencia propia del ingrediente, masa, volumen × densidad o pizca.
-- Devuelve null si no se puede convertir.
create function public.cc_gramos(p_ingrediente uuid, p_cantidad numeric, p_unidad text, p_gramos_unidad numeric default null)
returns numeric
language sql
stable
set search_path = ''
as $$
  select case
    when p_cantidad is null then null
    when p_gramos_unidad is not null then p_cantidad * p_gramos_unidad
    when p_unidad = 'g' then p_cantidad
    when p_unidad = 'kg' then p_cantidad * 1000
    else coalesce(
      (select p_cantidad * e.gramos from public.cc_equivalencias e
        where e.ingrediente_id = p_ingrediente and e.unidad = coalesce(p_unidad, 'ud')),
      (select p_cantidad * v.ml * i.densidad
         from (values ('ml', 1), ('l', 1000), ('cda', 15), ('cdta', 5), ('taza', 240), ('vaso', 200)) as v (u, ml)
         join public.cc_ingredientes i on i.id = p_ingrediente
        where v.u = p_unidad and i.densidad is not null),
      case when p_unidad = 'pizca' then p_cantidad * 0.5 end
    )
  end
$$;

-- -----------------------------------------------------------------------------
-- Recetas
-- -----------------------------------------------------------------------------
create table public.cc_recetas (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo          text not null,
  descripcion     text not null default '',
  tipos           public.cc_tipo_plato[] not null check (cardinality(tipos) >= 1),
  etiquetas       text[] not null default '{}',
  -- «rinde»: se hace entero y se reparte; las raciones cuentan unidades enteras
  rinde           text,
  rinde_plural    text,
  porciones       smallint check (porciones >= 2),
  foto            text,
  alta            date not null default current_date,
  creado          timestamptz not null default now(),
  actualizado     timestamptz not null default now(),
  actualizado_por uuid default auth.uid() references auth.users (id) on delete set null,
  check (rinde is not null or (rinde_plural is null and porciones is null))
);
create index cc_recetas_actualizado_por_idx on public.cc_recetas (actualizado_por);
create trigger cc_recetas_actualizado before update on public.cc_recetas
  for each row execute function public.cc_tocar_actualizado();

-- Toda receta tiene al menos una variante. La de orden 0 es la de por defecto;
-- si la receta no tiene variantes, la única lleva slug '' y nombre null.
create table public.cc_variantes (
  id          uuid primary key default gen_random_uuid(),
  receta_id   uuid not null references public.cc_recetas (id) on delete cascade,
  slug        text not null default '' check (slug = '' or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre      text,
  orden       smallint not null default 0,
  preparacion smallint not null default 0 check (preparacion >= 0),  -- minutos
  coccion     smallint not null default 0 check (coccion >= 0),
  reposo      smallint not null default 0 check (reposo >= 0),
  raciones    smallint not null check (raciones between 1 and 50),
  dificultad  public.cc_dificultad not null,
  unique (receta_id, slug),
  unique (id, receta_id)
);

-- Ingredientes de una receta. variante_id null: en todas las variantes.
create table public.cc_receta_ingredientes (
  id             uuid primary key default gen_random_uuid(),
  receta_id      uuid not null references public.cc_recetas (id) on delete cascade,
  variante_id    uuid,
  orden          smallint not null,
  clave          text not null,     -- para las menciones de los pasos: [texto|clave]
  grupo          text,              -- «Para la salsa»
  ingrediente_id uuid not null references public.cc_ingredientes (id) on delete restrict,
  nombre         text not null,     -- como se lee en la lista
  plural         text,
  cantidad       numeric(8,3) check (cantidad > 0),
  unidad         text,
  nota           text,              -- «al gusto», «para servir»
  opcional       boolean not null default false,
  cuenta_macros  boolean not null default true,  -- false: se desecha (aceite de freír, líquido de curado)
  gramos_unidad  numeric(7,2) check (gramos_unidad > 0),  -- peso propio de una unidad si no vale el del catálogo
  foreign key (variante_id, receta_id) references public.cc_variantes (id, receta_id) on delete cascade,
  unique nulls not distinct (receta_id, variante_id, clave)
);
create index cc_receta_ingredientes_receta_idx on public.cc_receta_ingredientes (receta_id);
create index cc_receta_ingredientes_variante_idx on public.cc_receta_ingredientes (variante_id, receta_id);
create index cc_receta_ingredientes_ingrediente_idx on public.cc_receta_ingredientes (ingrediente_id);

-- Opciones intercambiables de un ingrediente («queso camembert, o brie, o reblochon»)
create table public.cc_receta_opciones (
  linea_id       uuid not null references public.cc_receta_ingredientes (id) on delete cascade,
  orden          smallint not null,
  ingrediente_id uuid not null references public.cc_ingredientes (id) on delete restrict,
  nombre         text not null,
  primary key (linea_id, orden)
);
create index cc_receta_opciones_ingrediente_idx on public.cc_receta_opciones (ingrediente_id);

create table public.cc_receta_pasos (
  id               uuid primary key default gen_random_uuid(),
  receta_id        uuid not null references public.cc_recetas (id) on delete cascade,
  variante_id      uuid,
  fase             public.cc_fase not null default 'preparacion',
  orden            smallint not null,
  texto            text not null,          -- menciones: [texto|clave]
  temporizador     integer check (temporizador > 0),  -- segundos
  consejo_etiqueta text,
  consejo          text,
  foreign key (variante_id, receta_id) references public.cc_variantes (id, receta_id) on delete cascade,
  check ((consejo is null) = (consejo_etiqueta is null))
);
create index cc_receta_pasos_receta_idx on public.cc_receta_pasos (receta_id);
create index cc_receta_pasos_variante_idx on public.cc_receta_pasos (variante_id, receta_id);

create table public.cc_receta_notas (
  id          uuid primary key default gen_random_uuid(),
  receta_id   uuid not null references public.cc_recetas (id) on delete cascade,
  variante_id uuid,
  orden       smallint not null,
  etiqueta    public.cc_etiqueta_nota not null,
  texto       text not null,
  foreign key (variante_id, receta_id) references public.cc_variantes (id, receta_id) on delete cascade
);
create index cc_receta_notas_receta_idx on public.cc_receta_notas (receta_id);
create index cc_receta_notas_variante_idx on public.cc_receta_notas (variante_id, receta_id);

-- Macros por ración de cada variante (por unidad entera si la receta va con «rinde»).
-- No cuentan lo opcional, lo que no tiene cantidad («al gusto») ni lo que se desecha.
create view public.cc_variantes_macros with (security_invoker = true) as
select
  v.id as variante_id,
  v.receta_id,
  round(sum(g.gramos * i.kcal) / 100 / v.raciones)              as kcal,
  round(sum(g.gramos * i.proteinas) / 100 / v.raciones, 1)      as proteinas,
  round(sum(g.gramos * i.hidratos) / 100 / v.raciones, 1)       as hidratos,
  round(sum(g.gramos * i.grasas) / 100 / v.raciones, 1)         as grasas,
  round(sum(g.gramos * i.fibra) / 100 / v.raciones, 1)          as fibra,
  round(sum(g.gramos * i.azucares) / 100 / v.raciones, 1)       as azucares,
  round(sum(g.gramos * i.saturadas) / 100 / v.raciones, 1)      as saturadas,
  round(sum(g.gramos * i.sal) / 100 / v.raciones, 2)            as sal,
  count(*) filter (where g.gramos is null)::int                 as lineas_sin_peso
from public.cc_variantes v
join public.cc_receta_ingredientes l
  on l.receta_id = v.receta_id and (l.variante_id is null or l.variante_id = v.id)
join public.cc_ingredientes i on i.id = l.ingrediente_id
cross join lateral (select public.cc_gramos(l.ingrediente_id, l.cantidad, l.unidad, l.gramos_unidad) as gramos) g
where l.cantidad is not null and not l.opcional and l.cuenta_macros
group by v.id, v.receta_id, v.raciones;

-- Variantes a las que se aplica una línea, paso o nota: null = todas.
create function public.cc_ids_variantes(p_receta uuid, p_lista jsonb)
returns uuid[]
language plpgsql
stable
set search_path = ''
as $$
declare
  v_ids   uuid[] := '{}';
  v_total int;
  v_slug  text;
  v_id    uuid;
begin
  if p_lista is null or jsonb_typeof(p_lista) = 'null' then
    return array[null::uuid];
  end if;
  select count(*) into v_total from public.cc_variantes where receta_id = p_receta;
  for v_slug in select jsonb_array_elements_text(p_lista) loop
    select id into v_id from public.cc_variantes where receta_id = p_receta and slug = v_slug;
    if v_id is null then
      raise exception 'La variante «%» no existe', v_slug;
    end if;
    v_ids := v_ids || v_id;
  end loop;
  if cardinality(v_ids) >= v_total then
    return array[null::uuid];
  end if;
  return v_ids;
end;
$$;

-- Guarda una receta entera (alta o cambio) a partir de su JSON. Las variantes se conservan
-- por slug (el cuadrante las referencia); ingredientes, pasos y notas se reescriben.
create function public.cc_guardar_receta(p jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_slug   text := p->>'slug';
  v_receta uuid;
  v_item   jsonb;
  v_op     jsonb;
  v_ord    bigint;
  v_op_ord bigint;
  v_vid    uuid;
  v_ing    uuid;
  v_linea  uuid;
  v_paso   record;
  v_m      text[];
  v_var    record;
begin
  if v_slug is null or p->>'titulo' is null then
    raise exception 'La receta necesita slug y titulo';
  end if;
  if jsonb_typeof(p->'variantes') is distinct from 'array' or jsonb_array_length(p->'variantes') = 0 then
    raise exception '%: falta la lista de variantes (al menos una)', v_slug;
  end if;

  insert into public.cc_recetas (slug, titulo, descripcion, tipos, etiquetas, rinde, rinde_plural, porciones, foto, alta, actualizado_por)
  values (
    v_slug,
    p->>'titulo',
    coalesce(p->>'descripcion', ''),
    (select array_agg(x::public.cc_tipo_plato) from jsonb_array_elements_text(p->'tipos') as x),
    coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p->'etiquetas', '[]')) as x), '{}'),
    p->'rinde'->>'nombre',
    p->'rinde'->>'plural',
    (p->'rinde'->>'porciones')::smallint,
    p->>'foto',
    coalesce((p->>'alta')::date, current_date),
    auth.uid()
  )
  on conflict (slug) do update set
    titulo = excluded.titulo, descripcion = excluded.descripcion, tipos = excluded.tipos,
    etiquetas = excluded.etiquetas, rinde = excluded.rinde, rinde_plural = excluded.rinde_plural,
    porciones = excluded.porciones, foto = excluded.foto, alta = excluded.alta,
    actualizado_por = excluded.actualizado_por
  returning id into v_receta;

  -- Variantes
  for v_item, v_ord in select value, ordinality - 1 from jsonb_array_elements(p->'variantes') with ordinality loop
    insert into public.cc_variantes (receta_id, slug, nombre, orden, preparacion, coccion, reposo, raciones, dificultad)
    values (
      v_receta, coalesce(v_item->>'slug', ''), v_item->>'nombre', v_ord,
      coalesce((v_item->>'preparacion')::smallint, 0), coalesce((v_item->>'coccion')::smallint, 0),
      coalesce((v_item->>'reposo')::smallint, 0), (v_item->>'raciones')::smallint,
      (v_item->>'dificultad')::public.cc_dificultad
    )
    on conflict (receta_id, slug) do update set
      nombre = excluded.nombre, orden = excluded.orden, preparacion = excluded.preparacion,
      coccion = excluded.coccion, reposo = excluded.reposo, raciones = excluded.raciones,
      dificultad = excluded.dificultad;
  end loop;
  delete from public.cc_variantes
   where receta_id = v_receta
     and slug not in (select coalesce(value->>'slug', '') from jsonb_array_elements(p->'variantes'));

  delete from public.cc_receta_ingredientes where receta_id = v_receta;
  delete from public.cc_receta_pasos where receta_id = v_receta;
  delete from public.cc_receta_notas where receta_id = v_receta;

  -- Ingredientes
  for v_item, v_ord in select value, ordinality from jsonb_array_elements(coalesce(p->'ingredientes', '[]')) with ordinality loop
    select id into v_ing from public.cc_ingredientes where lower(nombre) = lower(v_item->>'ingrediente');
    if v_ing is null then
      raise exception '%: el ingrediente «%» no está en el catálogo', v_slug, v_item->>'ingrediente';
    end if;
    foreach v_vid in array public.cc_ids_variantes(v_receta, v_item->'variantes') loop
      insert into public.cc_receta_ingredientes
        (receta_id, variante_id, orden, clave, grupo, ingrediente_id, nombre, plural, cantidad, unidad, nota, opcional, cuenta_macros, gramos_unidad)
      values (
        v_receta, v_vid, v_ord, coalesce(v_item->>'clave', v_item->>'ingrediente'), v_item->>'grupo', v_ing,
        v_item->>'nombre', v_item->>'plural', (v_item->>'cantidad')::numeric, v_item->>'unidad', v_item->>'nota',
        coalesce((v_item->>'opcional')::boolean, false), coalesce((v_item->>'cuenta_macros')::boolean, true),
        (v_item->>'gramos_unidad')::numeric
      )
      returning id into v_linea;
      for v_op, v_op_ord in select value, ordinality from jsonb_array_elements(coalesce(v_item->'opciones', '[]')) with ordinality loop
        select id into v_ing from public.cc_ingredientes where lower(nombre) = lower(v_op->>'ingrediente');
        if v_ing is null then
          raise exception '%: el ingrediente «%» (opción) no está en el catálogo', v_slug, v_op->>'ingrediente';
        end if;
        insert into public.cc_receta_opciones (linea_id, orden, ingrediente_id, nombre)
        values (v_linea, v_op_ord, v_ing, coalesce(v_op->>'nombre', v_op->>'ingrediente'));
      end loop;
    end loop;
  end loop;

  -- Pasos
  for v_item, v_ord in select value, ordinality from jsonb_array_elements(coalesce(p->'pasos', '[]')) with ordinality loop
    foreach v_vid in array public.cc_ids_variantes(v_receta, v_item->'variantes') loop
      insert into public.cc_receta_pasos (receta_id, variante_id, fase, orden, texto, temporizador, consejo_etiqueta, consejo)
      values (
        v_receta, v_vid, coalesce((v_item->>'fase')::public.cc_fase, 'preparacion'), v_ord, v_item->>'texto',
        (v_item->>'temporizador')::integer, v_item->'consejo'->>'etiqueta', v_item->'consejo'->>'texto'
      );
    end loop;
  end loop;

  -- Notas
  for v_item, v_ord in select value, ordinality from jsonb_array_elements(coalesce(p->'notas', '[]')) with ordinality loop
    foreach v_vid in array public.cc_ids_variantes(v_receta, v_item->'variantes') loop
      insert into public.cc_receta_notas (receta_id, variante_id, orden, etiqueta, texto)
      values (v_receta, v_vid, v_ord, (v_item->>'etiqueta')::public.cc_etiqueta_nota, v_item->>'texto');
    end loop;
  end loop;

  -- Comprobaciones por variante
  for v_var in select id, slug from public.cc_variantes where receta_id = v_receta loop
    if not exists (select 1 from public.cc_receta_ingredientes where receta_id = v_receta and (variante_id is null or variante_id = v_var.id)) then
      raise exception '%: la variante «%» no tiene ingredientes', v_slug, v_var.slug;
    end if;
    if not exists (select 1 from public.cc_receta_pasos where receta_id = v_receta and (variante_id is null or variante_id = v_var.id)) then
      raise exception '%: la variante «%» no tiene pasos', v_slug, v_var.slug;
    end if;
    if exists (
      select 1 from public.cc_receta_ingredientes
       where receta_id = v_receta and (variante_id is null or variante_id = v_var.id)
       group by clave having count(*) > 1
    ) then
      raise exception '%: en la variante «%» hay claves de ingrediente repetidas', v_slug, v_var.slug;
    end if;
  end loop;

  -- Menciones de los pasos: [texto|clave], resueltas en cada variante a la que se aplica el paso
  for v_paso in select id, variante_id, orden, texto from public.cc_receta_pasos where receta_id = v_receta loop
    if v_paso.texto ~ '\[[^\]|]*\]' then
      raise exception '%: en el paso %, cada mención debe ser [texto|clave]', v_slug, v_paso.orden;
    end if;
    for v_m in select regexp_matches(v_paso.texto, '\[([^\]|]+)\|([^\]]+)\]', 'g') loop
      for v_var in select id, slug from public.cc_variantes
                    where receta_id = v_receta and (v_paso.variante_id is null or id = v_paso.variante_id) loop
        if not exists (
          select 1 from public.cc_receta_ingredientes
           where receta_id = v_receta and (variante_id is null or variante_id = v_var.id) and clave = v_m[2]
        ) then
          raise exception '%: en el paso %, [%|%] no es un ingrediente de la variante «%»', v_slug, v_paso.orden, v_m[1], v_m[2], v_var.slug;
        end if;
      end loop;
    end loop;
  end loop;

  return v_receta;
end;
$$;

-- La receta entera en el mismo formato que acepta cc_guardar_receta
create function public.cc_receta_json(p_slug text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'slug', r.slug,
    'titulo', r.titulo,
    'descripcion', r.descripcion,
    'tipos', to_jsonb(r.tipos),
    'etiquetas', to_jsonb(r.etiquetas),
    'rinde', case when r.rinde is not null then jsonb_build_object('nombre', r.rinde, 'plural', r.rinde_plural, 'porciones', r.porciones) end,
    'foto', r.foto,
    'alta', r.alta,
    'variantes', (
      select jsonb_agg(jsonb_build_object(
        'slug', v.slug, 'nombre', v.nombre, 'preparacion', v.preparacion, 'coccion', v.coccion,
        'reposo', v.reposo, 'raciones', v.raciones, 'dificultad', v.dificultad) order by v.orden)
      from public.cc_variantes v where v.receta_id = r.id),
    'ingredientes', (
      select jsonb_agg(jsonb_build_object(
        'clave', l.clave,
        'variantes', case when v.slug is not null then jsonb_build_array(v.slug) end,
        'grupo', l.grupo,
        'ingrediente', i.nombre,
        'nombre', l.nombre,
        'plural', l.plural,
        'cantidad', trim_scale(l.cantidad),
        'unidad', l.unidad,
        'nota', l.nota,
        'opcional', case when l.opcional then true end,
        'cuenta_macros', case when not l.cuenta_macros then false end,
        'gramos_unidad', trim_scale(l.gramos_unidad),
        'opciones', (
          select jsonb_agg(jsonb_build_object('ingrediente', i2.nombre, 'nombre', o.nombre) order by o.orden)
          from public.cc_receta_opciones o join public.cc_ingredientes i2 on i2.id = o.ingrediente_id
          where o.linea_id = l.id)
      ) order by l.orden, v.orden nulls first)
      from public.cc_receta_ingredientes l
      join public.cc_ingredientes i on i.id = l.ingrediente_id
      left join public.cc_variantes v on v.id = l.variante_id
      where l.receta_id = r.id),
    'pasos', (
      select jsonb_agg(jsonb_build_object(
        'variantes', case when v.slug is not null then jsonb_build_array(v.slug) end,
        'fase', s.fase,
        'texto', s.texto,
        'temporizador', s.temporizador,
        'consejo', case when s.consejo is not null then jsonb_build_object('etiqueta', s.consejo_etiqueta, 'texto', s.consejo) end
      ) order by s.orden, v.orden nulls first)
      from public.cc_receta_pasos s left join public.cc_variantes v on v.id = s.variante_id
      where s.receta_id = r.id),
    'notas', (
      select jsonb_agg(jsonb_build_object(
        'variantes', case when v.slug is not null then jsonb_build_array(v.slug) end,
        'etiqueta', n.etiqueta,
        'texto', n.texto
      ) order by n.orden, v.orden nulls first)
      from public.cc_receta_notas n left join public.cc_variantes v on v.id = n.variante_id
      where n.receta_id = r.id)
  ))
  from public.cc_recetas r
  where r.slug = p_slug
$$;

-- -----------------------------------------------------------------------------
-- Cuadrante
-- -----------------------------------------------------------------------------
-- Una cosa en un hueco (fecha + momento): receta, sobras, alimento suelto, comida fuera o texto.
create table public.cc_comidas (
  id                 uuid primary key default gen_random_uuid(),
  hogar_id           uuid not null default public.cc_mi_hogar() references public.cc_hogares (id) on delete cascade,
  fecha              date not null,
  momento            public.cc_momento not null,
  orden              smallint not null default 0,
  tipo               public.cc_tipo_comida not null,
  receta_id          uuid references public.cc_recetas (id) on delete restrict,
  variante_id        uuid,
  raciones_cocinadas numeric(5,2) check (raciones_cocinadas > 0),  -- receta: lo que se cocina; lo que no se come aquí, sobras
  sobras_de          uuid references public.cc_comidas (id) on delete cascade,   -- sobras: la comida en la que se cocinó
  sobras_descartadas boolean not null default false,
  ingrediente_id     uuid references public.cc_ingredientes (id) on delete restrict,  -- alimento suelto
  unidad             text,             -- alimento: unidad de la cantidad de cada comensal
  texto              text,             -- comida fuera o texto libre
  creado_por         uuid default auth.uid() references auth.users (id) on delete set null,
  creado             timestamptz not null default now(),
  actualizado        timestamptz not null default now(),
  foreign key (variante_id, receta_id) references public.cc_variantes (id, receta_id) on delete restrict,
  constraint cc_comidas_tipo_check check (
    case tipo
      when 'receta' then receta_id is not null and variante_id is not null and raciones_cocinadas is not null
                         and sobras_de is null and ingrediente_id is null
      when 'sobras' then sobras_de is not null and receta_id is not null and variante_id is not null
                         and raciones_cocinadas is null and ingrediente_id is null
      when 'alimento' then ingrediente_id is not null and receta_id is null and sobras_de is null and raciones_cocinadas is null
      else texto is not null and receta_id is null and ingrediente_id is null and sobras_de is null and raciones_cocinadas is null
    end
  )
);
create index cc_comidas_hogar_fecha_idx on public.cc_comidas (hogar_id, fecha);
create index cc_comidas_receta_idx on public.cc_comidas (variante_id, receta_id);
create index cc_comidas_receta_sola_idx on public.cc_comidas (receta_id);
create index cc_comidas_sobras_de_idx on public.cc_comidas (sobras_de);
create index cc_comidas_ingrediente_idx on public.cc_comidas (ingrediente_id);
create index cc_comidas_creado_por_idx on public.cc_comidas (creado_por);
create trigger cc_comidas_actualizado before update on public.cc_comidas
  for each row execute function public.cc_tocar_actualizado();

-- Las sobras copian receta y variante de la comida en la que se cocinaron (del mismo hogar)
create function public.cc_comidas_sobras()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_origen public.cc_comidas;
begin
  if new.tipo = 'sobras' then
    select * into v_origen from public.cc_comidas where id = new.sobras_de;
    if v_origen.id is null or v_origen.tipo <> 'receta' or v_origen.hogar_id <> new.hogar_id then
      raise exception 'Las sobras deben venir de una receta cocinada en el mismo hogar';
    end if;
    new.receta_id := v_origen.receta_id;
    new.variante_id := v_origen.variante_id;
  end if;
  return new;
end;
$$;
create trigger cc_comidas_sobras before insert or update on public.cc_comidas
  for each row execute function public.cc_comidas_sobras();

-- Quién come cada cosa y cuánto
create table public.cc_comensales (
  comida_id  uuid not null references public.cc_comidas (id) on delete cascade,
  usuario_id uuid not null references public.cc_miembros (usuario_id) on delete cascade,
  cantidad   numeric(7,2) check (cantidad > 0),  -- receta/sobras: raciones (o unidades de «rinde»); alimento: en su unidad
  kcal       numeric(6,0) check (kcal >= 0),     -- comida fuera o texto: aproximadas, opcionales
  primary key (comida_id, usuario_id)
);
create index cc_comensales_usuario_idx on public.cc_comensales (usuario_id);

-- Raciones que quedan de cada receta cocinada
create view public.cc_sobras with (security_invoker = true) as
select
  c.id as comida_id,
  c.hogar_id,
  c.fecha,
  c.momento,
  c.receta_id,
  c.variante_id,
  c.raciones_cocinadas
    - coalesce((select sum(k.cantidad) from public.cc_comensales k where k.comida_id = c.id), 0)
    - coalesce((select sum(k.cantidad) from public.cc_comidas s join public.cc_comensales k on k.comida_id = s.id
                 where s.sobras_de = c.id), 0) as quedan
from public.cc_comidas c
where c.tipo = 'receta' and not c.sobras_descartadas;

-- Lo comido por cada comensal (aproximado)
create view public.cc_comido with (security_invoker = true) as
select
  k.usuario_id,
  c.hogar_id,
  c.fecha,
  c.momento,
  c.id as comida_id,
  c.tipo,
  case when c.tipo in ('receta', 'sobras') then k.cantidad * m.kcal
       when c.tipo = 'alimento' then g.gramos * i.kcal / 100
       else k.kcal end as kcal,
  case when c.tipo in ('receta', 'sobras') then k.cantidad * m.proteinas
       when c.tipo = 'alimento' then g.gramos * i.proteinas / 100 end as proteinas,
  case when c.tipo in ('receta', 'sobras') then k.cantidad * m.hidratos
       when c.tipo = 'alimento' then g.gramos * i.hidratos / 100 end as hidratos,
  case when c.tipo in ('receta', 'sobras') then k.cantidad * m.grasas
       when c.tipo = 'alimento' then g.gramos * i.grasas / 100 end as grasas
from public.cc_comensales k
join public.cc_comidas c on c.id = k.comida_id
left join public.cc_variantes_macros m on m.variante_id = c.variante_id
left join public.cc_ingredientes i on i.id = c.ingrediente_id
cross join lateral (select public.cc_gramos(c.ingrediente_id, k.cantidad, c.unidad) as gramos) g;

-- -----------------------------------------------------------------------------
-- Listas de la compra: comunes (dueno_id null) o personales
-- -----------------------------------------------------------------------------
create table public.cc_listas (
  id          uuid primary key default gen_random_uuid(),
  hogar_id    uuid not null default public.cc_mi_hogar() references public.cc_hogares (id) on delete cascade,
  nombre      text not null,
  dueno_id    uuid references public.cc_miembros (usuario_id) on delete cascade,
  orden       smallint not null default 0,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index cc_listas_hogar_idx on public.cc_listas (hogar_id);
create index cc_listas_dueno_idx on public.cc_listas (dueno_id);
create trigger cc_listas_actualizado before update on public.cc_listas
  for each row execute function public.cc_tocar_actualizado();

create table public.cc_lista_items (
  id             uuid primary key default gen_random_uuid(),
  lista_id       uuid not null references public.cc_listas (id) on delete cascade,
  ingrediente_id uuid references public.cc_ingredientes (id) on delete set null,
  texto          text not null,       -- lo que se lee: «cebollas», «papel de cocina»
  cantidad       numeric(8,2) check (cantidad > 0),
  unidad         text,
  nota           text,                -- «para gyros y pizza»
  tienda_id      uuid references public.cc_tiendas (id) on delete set null,   -- si no, la del ingrediente
  pasillo_id     uuid,
  marcado        boolean not null default false,
  marcado_en     timestamptz,
  creado_por     uuid default auth.uid() references auth.users (id) on delete set null,
  creado         timestamptz not null default now(),
  actualizado    timestamptz not null default now(),
  foreign key (pasillo_id, tienda_id) references public.cc_pasillos (id, tienda_id) on delete set null (pasillo_id),
  check (pasillo_id is null or tienda_id is not null)
);
create index cc_lista_items_lista_idx on public.cc_lista_items (lista_id);
create index cc_lista_items_ingrediente_idx on public.cc_lista_items (ingrediente_id);
create index cc_lista_items_tienda_idx on public.cc_lista_items (tienda_id);
create index cc_lista_items_pasillo_idx on public.cc_lista_items (pasillo_id, tienda_id);
create index cc_lista_items_creado_por_idx on public.cc_lista_items (creado_por);
create trigger cc_lista_items_actualizado before update on public.cc_lista_items
  for each row execute function public.cc_tocar_actualizado();

-- -----------------------------------------------------------------------------
-- Seguridad (RLS)
-- -----------------------------------------------------------------------------
-- Recetario y catálogo: los lee cualquiera (también sin sesión); los escriben los miembros.
do $$
declare
  t text;
begin
  foreach t in array array[
    'cc_tiendas', 'cc_pasillos', 'cc_ingredientes', 'cc_equivalencias', 'cc_recetas',
    'cc_variantes', 'cc_receta_ingredientes', 'cc_receta_opciones', 'cc_receta_pasos', 'cc_receta_notas'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.cc_es_miembro()))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.cc_es_miembro())) with check ((select public.cc_es_miembro()))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select public.cc_es_miembro()))', t || '_delete', t);
  end loop;
end;
$$;

-- Hogar y miembros
alter table public.cc_hogares enable row level security;
create policy cc_hogares_select on public.cc_hogares for select to authenticated
  using (id = (select public.cc_mi_hogar()));

alter table public.cc_miembros enable row level security;
create policy cc_miembros_select on public.cc_miembros for select to authenticated
  using (hogar_id = (select public.cc_mi_hogar()));
create policy cc_miembros_update on public.cc_miembros for update to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));
revoke update on public.cc_miembros from authenticated;
grant update (nombre, aviso_vispera) on public.cc_miembros to authenticated;

-- Cuadrante: todo el hogar (cada uno ve en la app lo suyo y lo compartido)
alter table public.cc_comidas enable row level security;
create policy cc_comidas_select on public.cc_comidas for select to authenticated
  using (hogar_id = (select public.cc_mi_hogar()));
create policy cc_comidas_insert on public.cc_comidas for insert to authenticated
  with check (hogar_id = (select public.cc_mi_hogar()));
create policy cc_comidas_update on public.cc_comidas for update to authenticated
  using (hogar_id = (select public.cc_mi_hogar()))
  with check (hogar_id = (select public.cc_mi_hogar()));
create policy cc_comidas_delete on public.cc_comidas for delete to authenticated
  using (hogar_id = (select public.cc_mi_hogar()));

alter table public.cc_comensales enable row level security;
create policy cc_comensales_select on public.cc_comensales for select to authenticated
  using (exists (select 1 from public.cc_comidas c where c.id = comida_id and c.hogar_id = (select public.cc_mi_hogar())));
create policy cc_comensales_insert on public.cc_comensales for insert to authenticated
  with check (
    exists (select 1 from public.cc_comidas c where c.id = comida_id and c.hogar_id = (select public.cc_mi_hogar()))
    and exists (select 1 from public.cc_miembros m where m.usuario_id = cc_comensales.usuario_id and m.hogar_id = (select public.cc_mi_hogar()))
  );
create policy cc_comensales_update on public.cc_comensales for update to authenticated
  using (exists (select 1 from public.cc_comidas c where c.id = comida_id and c.hogar_id = (select public.cc_mi_hogar())))
  with check (
    exists (select 1 from public.cc_comidas c where c.id = comida_id and c.hogar_id = (select public.cc_mi_hogar()))
    and exists (select 1 from public.cc_miembros m where m.usuario_id = cc_comensales.usuario_id and m.hogar_id = (select public.cc_mi_hogar()))
  );
create policy cc_comensales_delete on public.cc_comensales for delete to authenticated
  using (exists (select 1 from public.cc_comidas c where c.id = comida_id and c.hogar_id = (select public.cc_mi_hogar())));

-- Listas: las comunes del hogar y las personales propias
alter table public.cc_listas enable row level security;
create policy cc_listas_select on public.cc_listas for select to authenticated
  using (hogar_id = (select public.cc_mi_hogar()) and (dueno_id is null or dueno_id = (select auth.uid())));
create policy cc_listas_insert on public.cc_listas for insert to authenticated
  with check (hogar_id = (select public.cc_mi_hogar()) and (dueno_id is null or dueno_id = (select auth.uid())));
create policy cc_listas_update on public.cc_listas for update to authenticated
  using (hogar_id = (select public.cc_mi_hogar()) and (dueno_id is null or dueno_id = (select auth.uid())))
  with check (hogar_id = (select public.cc_mi_hogar()) and (dueno_id is null or dueno_id = (select auth.uid())));
create policy cc_listas_delete on public.cc_listas for delete to authenticated
  using (hogar_id = (select public.cc_mi_hogar()) and (dueno_id is null or dueno_id = (select auth.uid())));

alter table public.cc_lista_items enable row level security;
create policy cc_lista_items_select on public.cc_lista_items for select to authenticated
  using (exists (select 1 from public.cc_listas l where l.id = lista_id));
create policy cc_lista_items_insert on public.cc_lista_items for insert to authenticated
  with check (exists (select 1 from public.cc_listas l where l.id = lista_id));
create policy cc_lista_items_update on public.cc_lista_items for update to authenticated
  using (exists (select 1 from public.cc_listas l where l.id = lista_id))
  with check (exists (select 1 from public.cc_listas l where l.id = lista_id));
create policy cc_lista_items_delete on public.cc_lista_items for delete to authenticated
  using (exists (select 1 from public.cc_listas l where l.id = lista_id));

-- Lo del hogar no se abre a anon ni a través de las vistas
revoke all on public.cc_hogares, public.cc_miembros, public.cc_comidas, public.cc_comensales,
  public.cc_listas, public.cc_lista_items, public.cc_sobras, public.cc_comido from anon;

-- Funciones: las de escritura y las del hogar, solo con sesión
revoke execute on function public.cc_mi_hogar(), public.cc_es_miembro(), public.cc_guardar_receta(jsonb),
  public.cc_ids_variantes(uuid, jsonb), public.cc_comidas_sobras(), public.cc_tocar_actualizado() from public, anon;
grant execute on function public.cc_mi_hogar(), public.cc_es_miembro(), public.cc_guardar_receta(jsonb),
  public.cc_ids_variantes(uuid, jsonb) to authenticated;
