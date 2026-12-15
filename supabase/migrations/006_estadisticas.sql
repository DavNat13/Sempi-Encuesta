-- 006: consultas parametrizadas de estadísticas (docs/02 RF-19 y RF-20; docs/08 S-21).
-- Todas reciben (p_section, p_from, p_to, p_age) con tipos explícitos y sin SQL dinámico.
-- Null significa "sin filtro". Solo la service role las ejecuta, desde módulos server-only.
-- Los grupos de menos de 3 envíos se ocultan en TypeScript (src/lib/stats/threshold.ts).

-- Envíos que cumplen los filtros. La fecha se compara en hora de Chile.
create or replace function public.stats_envios_filtrados(p_section text, p_from date, p_to date, p_age text)
returns setof public.submissions
language sql stable security invoker set search_path = ''
as $$
  select s.*
  from public.submissions s
  where (p_section is null or s.section = p_section)
    and (p_age is null or s.age_range = p_age)
    and (p_from is null or (s.created_at at time zone 'America/Santiago')::date >= p_from)
    and (p_to is null or (s.created_at at time zone 'America/Santiago')::date <= p_to);
$$;

-- Resumen por sección: total, envíos con audio, segundos de audio y últimos 7 días.
create or replace function public.stats_resumen(p_section text, p_from date, p_to date, p_age text)
returns table (seccion text, total bigint, con_audio bigint, segundos_audio bigint, ultimos_7_dias bigint)
language sql stable security invoker set search_path = ''
as $$
  with f as (
    select e.id, e.section, e.created_at,
      (select count(*) from public.audio_answers a where a.submission_id = e.id) as audios,
      (select coalesce(sum(a.duration_s), 0) from public.audio_answers a where a.submission_id = e.id) as segundos
    from public.stats_envios_filtrados(p_section, p_from, p_to, p_age) e
  )
  select
    f.section as seccion,
    count(*)::bigint as total,
    (count(*) filter (where f.audios > 0))::bigint as con_audio,
    coalesce(sum(f.segundos), 0)::bigint as segundos_audio,
    (count(*) filter (where (f.created_at at time zone 'America/Santiago')::date
      >= (now() at time zone 'America/Santiago')::date - 6))::bigint as ultimos_7_dias
  from f
  group by f.section;
$$;

-- Participantes por sección y rango de edad (sin_dato si no se respondió).
create or replace function public.stats_edad(p_section text, p_from date, p_to date, p_age text)
returns table (seccion text, rango text, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select f.section as seccion, coalesce(f.age_range, 'sin_dato') as rango, count(*)::bigint as total
  from public.stats_envios_filtrados(p_section, p_from, p_to, p_age) f
  group by f.section, coalesce(f.age_range, 'sin_dato');
$$;

-- Piezas de papelería elegidas, por sección.
create or replace function public.stats_piezas(p_section text, p_from date, p_to date, p_age text)
returns table (seccion text, pieza text, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select f.section as seccion, p.pieza, count(*)::bigint as total
  from public.stats_envios_filtrados(p_section, p_from, p_to, p_age) f
  cross join lateral unnest(f.stationery_pieces) as p(pieza)
  group by f.section, p.pieza;
$$;

-- Conformidad (escala 1 a 5) por sección.
create or replace function public.stats_satisfaccion(p_section text, p_from date, p_to date, p_age text)
returns table (seccion text, calificacion smallint, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select f.section as seccion, f.satisfaction as calificacion, count(*)::bigint as total
  from public.stats_envios_filtrados(p_section, p_from, p_to, p_age) f
  where f.satisfaction is not null
  group by f.section, f.satisfaction;
$$;

-- Envíos por día (hora de Chile).
create or replace function public.stats_diario(p_section text, p_from date, p_to date, p_age text)
returns table (dia date, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select (f.created_at at time zone 'America/Santiago')::date as dia, count(*)::bigint as total
  from public.stats_envios_filtrados(p_section, p_from, p_to, p_age) f
  group by 1
  order by 1;
$$;

-- PUBLIC tiene EXECUTE por defecto en las funciones: hay que quitarlo también.
revoke execute on function public.stats_envios_filtrados(text, date, date, text) from public, anon, authenticated;
revoke execute on function public.stats_resumen(text, date, date, text) from public, anon, authenticated;
revoke execute on function public.stats_edad(text, date, date, text) from public, anon, authenticated;
revoke execute on function public.stats_piezas(text, date, date, text) from public, anon, authenticated;
revoke execute on function public.stats_satisfaccion(text, date, date, text) from public, anon, authenticated;
revoke execute on function public.stats_diario(text, date, date, text) from public, anon, authenticated;

-- Solo la service role llama a estas funciones, desde módulos del servidor.
grant execute on function public.stats_envios_filtrados(text, date, date, text) to service_role;
grant execute on function public.stats_resumen(text, date, date, text) to service_role;
grant execute on function public.stats_edad(text, date, date, text) to service_role;
grant execute on function public.stats_piezas(text, date, date, text) to service_role;
grant execute on function public.stats_satisfaccion(text, date, date, text) to service_role;
grant execute on function public.stats_diario(text, date, date, text) to service_role;
