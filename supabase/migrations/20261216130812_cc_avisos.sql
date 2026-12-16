-- Avisos en el móvil (Web Push): temporizadores con el móvil bloqueado y aviso de la víspera.
-- pg_cron y pg_net se activan con permiso expreso del usuario (16-12-2026), porque el proyecto es compartido.
-- Todo lo demás lleva el prefijo cc_, también las tareas programadas.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- Ajustes del servidor (claves VAPID, secreto de la tarea programada). Nadie los ve desde la app:
-- RLS sin políticas, solo los leen la función cc-avisos (service_role) y las funciones security definer de aquí.
create table public.cc_ajustes_servidor (
  clave text primary key,
  valor text not null
);
alter table public.cc_ajustes_servidor enable row level security;
revoke all on public.cc_ajustes_servidor from anon, authenticated;
insert into public.cc_ajustes_servidor (clave, valor) values ('secreto_avisos', encode(extensions.gen_random_bytes(32), 'hex'));

-- Dónde avisar a cada uno: una fila por móvil o navegador con los avisos activados.
create table public.cc_suscripciones (
  endpoint   text primary key,
  usuario_id uuid not null references public.cc_miembros (usuario_id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  creado     timestamptz not null default now()
);
create index cc_suscripciones_usuario_idx on public.cc_suscripciones (usuario_id);
alter table public.cc_suscripciones enable row level security;
create policy cc_suscripciones_select on public.cc_suscripciones for select to authenticated using (usuario_id = (select auth.uid()));
create policy cc_suscripciones_delete on public.cc_suscripciones for delete to authenticated using (usuario_id = (select auth.uid()));

-- Se guarda por aquí: si el navegador ya estaba apuntado con otra cuenta, pasa a la de quien lo activa.
create function public.cc_guardar_suscripcion(p_endpoint text, p_p256dh text, p_auth text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.cc_suscripciones (endpoint, usuario_id, p256dh, auth)
  select p_endpoint, m.usuario_id, p_p256dh, p_auth from public.cc_miembros m where m.usuario_id = auth.uid()
  on conflict (endpoint) do update set usuario_id = excluded.usuario_id, p256dh = excluded.p256dh, auth = excluded.auth, creado = now();
$$;
revoke execute on function public.cc_guardar_suscripcion(text, text, text) from public, anon;
grant execute on function public.cc_guardar_suscripcion(text, text, text) to authenticated;

-- Avisos por enviar. Los temporizadores los pone la app al arrancar uno (y los quita al pausarlo o quitarlo);
-- los de la víspera, cc_preparar_vispera.
create table public.cc_avisos (
  id         uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references public.cc_miembros (usuario_id) on delete cascade,
  clave      text not null,
  cuando     timestamptz not null,
  titulo     text not null,
  cuerpo     text not null default '',
  url        text not null default '/',
  creado     timestamptz not null default now(),
  unique (usuario_id, clave)
);
create index cc_avisos_cuando_idx on public.cc_avisos (cuando);
alter table public.cc_avisos enable row level security;
create policy cc_avisos_select on public.cc_avisos for select to authenticated using (usuario_id = (select auth.uid()));
create policy cc_avisos_insert on public.cc_avisos for insert to authenticated with check (usuario_id = (select auth.uid()));
create policy cc_avisos_update on public.cc_avisos for update to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy cc_avisos_delete on public.cc_avisos for delete to authenticated using (usuario_id = (select auth.uid()));

-- Cada 15 segundos: si hay algún aviso que toca, llama a la función cc-avisos para que lo envíe.
create function public.cc_disparar_avisos()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.cc_avisos where cuando <= now() + interval '5 seconds') then
    perform net.http_post(
      url := 'https://uhflxccisnlwdlsihhrh.supabase.co/functions/v1/cc-avisos',
      body := '{"accion":"enviar"}'::jsonb,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cc-secreto', (select valor from public.cc_ajustes_servidor where clave = 'secreto_avisos')),
      timeout_milliseconds := 10000);
  end if;
end;
$$;
revoke execute on function public.cc_disparar_avisos() from public, anon, authenticated;

-- Por la noche: a quien tenga el aviso activado y mañana coma algo con pasos de «el día antes», qué tiene que hacer hoy.
-- De paso, limpia el historial de las tareas cc_ de pg_cron (la de los avisos corre cada 15 segundos).
create function public.cc_preparar_vispera()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.cc_avisos (usuario_id, clave, cuando, titulo, cuerpo, url)
  select k.usuario_id, 'vispera-' || c.id, now(), 'Para mañana',
    r.titulo || ', para '
      || case c.momento when 'desayuno' then 'el desayuno' when 'almuerzo' then 'el almuerzo' when 'comida' then 'la comida'
                        when 'merienda' then 'la merienda' else 'la cena' end
      || ': ' || p.primero
      || case when p.n = 2 then ' Y 1 paso más.' when p.n > 2 then ' Y ' || (p.n - 1) || ' pasos más.' else '' end,
    '/'
  from public.cc_comidas c
  join public.cc_comensales k on k.comida_id = c.id
  join public.cc_miembros m on m.usuario_id = k.usuario_id and m.aviso_vispera
  join public.cc_recetas r on r.id = c.receta_id
  cross join lateral (
    select (array_agg(s.texto order by s.orden))[1] as primero, count(*) as n
    from public.cc_receta_pasos s
    where s.receta_id = c.receta_id and s.fase = 'dia_antes' and (s.variante_id is null or s.variante_id = c.variante_id)
  ) p
  where c.tipo = 'receta'
    and c.fecha = (now() at time zone 'Europe/Madrid')::date + 1
    and p.n > 0
  on conflict (usuario_id, clave) do nothing;

  delete from public.cc_avisos where cuando < now() - interval '1 day';
  delete from cron.job_run_details
  where jobid in (select jobid from cron.job where jobname like 'cc\_%') and end_time < now() - interval '1 day';
end;
$$;
revoke execute on function public.cc_preparar_vispera() from public, anon, authenticated;

-- Tareas programadas (hora UTC: 19:30 son las 20:30 en invierno y las 21:30 en verano).
select cron.schedule('cc_avisos', '15 seconds', 'select public.cc_disparar_avisos()');
select cron.schedule('cc_vispera', '30 19 * * *', 'select public.cc_preparar_vispera()');
