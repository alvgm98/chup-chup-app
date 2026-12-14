-- Chup Chup · la burrata Hacendado pesa 150 g escurrida (la tarrina de 250 g lleva suero)

update public.cc_equivalencias e
   set gramos = 150
  from public.cc_ingredientes i
 where e.ingrediente_id = i.id and i.nombre = 'burrata' and e.unidad = 'ud';

update public.cc_ingredientes
   set fuente_detalle = 'Burrata fresca Hacendado (Mercadona 51218), tarrina de 250 g con 150 g escurrida'
 where nombre = 'burrata';
