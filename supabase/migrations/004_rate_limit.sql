-- 004: conteo atómico del límite de peticiones (tabla rate_limits, S-03, S-18).
-- La función suma 1 a la ventana indicada y devuelve el conteo resultante.
-- Solo recibe parámetros: ningún valor se concatena en SQL dinámico.

create or replace function public.incrementar_limite(
  p_key text,
  p_window_start timestamptz,
  p_expires_at timestamptz
)
returns integer
language sql
security invoker
set search_path = ''
as $$
  insert into public.rate_limits (key, window_start, count, expires_at)
  values (p_key, p_window_start, 1, p_expires_at)
  on conflict (key, window_start) do update set count = rate_limits.count + 1
  returning count;
$$;

-- PUBLIC tiene EXECUTE por defecto en las funciones: hay que quitarlo también.
revoke execute on function public.incrementar_limite(text, timestamptz, timestamptz)
  from public, anon, authenticated;

-- Solo la service role llama a la función, desde módulos server-only.
grant execute on function public.incrementar_limite(text, timestamptz, timestamptz)
  to service_role;
