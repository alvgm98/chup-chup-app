-- Lista de la compra: en qué se compra cada ingrediente del catálogo y quién ha cogido cada cosa.
-- Solo toca tablas cc_.

alter table public.cc_ingredientes add column envase text;
comment on column public.cc_ingredientes.envase is
  'Unidad en la que se compra: g (a peso) o una de sus equivalencias (cabeza, bote, lata, ud…). Null: se apunta lo que piden las recetas.';

alter table public.cc_lista_items add column marcado_por uuid references public.cc_miembros (usuario_id) on delete set null;
create index cc_lista_items_marcado_por_idx on public.cc_lista_items (marcado_por);

-- Envases del catálogo actual. Los envasados, con el tamaño de Mercadona (mercaapi); lo fresco, por unidad o a peso.
create temporary table cc_tmp_envases (nombre text primary key, envase text not null, gramos numeric) on commit drop;
insert into cc_tmp_envases (nombre, envase, gramos) values
  ('aceite de girasol', 'botella', 920),
  ('aceitunas negras', 'bote', 150),
  ('ajo', 'cabeza', null),
  ('albahaca', 'manojo', null),
  ('anchoas', 'lata', 30),
  ('azúcar', 'paquete', 1000),
  ('boniato', 'ud', null),
  ('burrata', 'tarrina', 250),
  ('cacahuetes', 'bolsa', 200),
  ('cacao puro en polvo', 'bote', 265),
  ('calabacín', 'ud', null),
  ('caldo de carne', 'brik', 1000),
  ('caldo de pollo', 'brik', 1000),
  ('canela', 'bote', 45),
  ('carne picada mixta', 'g', null),
  ('carrilleras de cerdo', 'g', null),
  ('cayena', 'bote', 15),
  ('cebolla', 'ud', null),
  ('cebolla caramelizada', 'tarro', 190),
  ('cebolla roja', 'ud', null),
  ('cebolleta', 'ud', null),
  ('cecina', 'paquete', 100),
  ('chalota', 'ud', null),
  ('chocolate negro', 'tableta', 200),
  ('cilantro', 'manojo', null),
  ('comino', 'bote', 45),
  ('contramuslos de pollo', 'g', null),
  ('crema de cacahuete', 'tarro', 500),
  ('eneldo', 'manojo', null),
  ('espaguetis', 'paquete', 500),
  ('espinacas', 'bolsa', 300),
  ('galletas María', 'paquete', 800),
  ('gambas', 'g', null),
  ('gorgonzola', 'cuña', 170),
  ('gyozas', 'paquete', 230),
  ('harina', 'paquete', 1000),
  ('harina de avena', 'paquete', 500),
  ('huevos', 'docena', 660),
  ('jamón serrano', 'paquete', 100),
  ('jengibre en polvo', 'bote', 30),
  ('laurel', 'bote', 8),
  ('leche de coco', 'lata', null),
  ('lechuga', 'ud', null),
  ('levadura química', 'sobre', null),
  ('lima', 'ud', null),
  ('limón', 'ud', null),
  ('maicena', 'caja', 400),
  ('mantequilla', 'pastilla', 250),
  ('masa de empanada', 'lámina', null),
  ('masa de hojaldre', 'lámina', null),
  ('masa de pizza', 'lámina', 260),
  ('miel', 'bote', 500),
  ('mortadela', 'paquete', 150),
  ('mostaza', 'tarro', 200),
  ('mozzarella fresca', 'ud', null),
  ('mozzarella rallada', 'bolsa', 200),
  ('nata para cocinar', 'brik', 200),
  ('nata para montar', 'brik', 200),
  ('noodles de arroz', 'paquete', 200),
  ('ñoquis', 'paquete', 500),
  ('nueces', 'bolsa', 200),
  ('orégano', 'bote', 12),
  ('panceta', 'g', null),
  ('patatas', 'ud', null),
  ('pepino', 'ud', null),
  ('pepperoni', 'paquete', 80),
  ('pera', 'ud', null),
  ('perejil', 'manojo', null),
  ('pesto', 'tarro', 190),
  ('pimentón', 'bote', 75),
  ('pimienta negra', 'bote', 50),
  ('pimiento rojo', 'ud', null),
  ('pistachos', 'bolsa', 200),
  ('queso camembert', 'ud', null),
  ('queso crema', 'tarrina', 250),
  ('queso de cabra', 'rulo', 180),
  ('queso feta', 'paquete', 200),
  ('queso fresco', 'tarrina', 250),
  ('queso parmesano', 'cuña', 200),
  ('ricotta', 'tarrina', 250),
  ('salchichas frescas', 'g', null),
  ('salmón', 'g', null),
  ('salmón ahumado', 'paquete', 100),
  ('salsa de soja', 'bote', 170),
  ('setas', 'bandeja', 250),
  ('solomillo de cerdo', 'g', null),
  ('tomate', 'ud', null),
  ('tomate concentrado', 'lata', 170),
  ('tomate triturado', 'lata', 400),
  ('tomates cherry', 'tarrina', 250),
  ('tomillo', 'bote', 15),
  ('tortillas de trigo', 'paquete', 480),
  ('vinagre de Jerez', 'botella', 500),
  ('vino blanco', 'botella', 740),
  ('vino de Oporto', 'botella', 770),
  ('vino tinto', 'botella', 740),
  ('yogur griego', 'ud', null),
  ('yogur natural', 'ud', null),
  ('zanahoria', 'ud', null);

insert into public.cc_equivalencias (ingrediente_id, unidad, gramos)
select i.id, t.envase, t.gramos
from cc_tmp_envases t join public.cc_ingredientes i on i.nombre = t.nombre
where t.gramos is not null
on conflict (ingrediente_id, unidad) do nothing;

update public.cc_ingredientes i set envase = t.envase
from cc_tmp_envases t
where i.nombre = t.nombre
  and (t.envase = 'g' or exists (select 1 from public.cc_equivalencias e where e.ingrediente_id = i.id and e.unidad = t.envase));
