-- 002: seguridad a nivel de fila y permisos (docs/08-seguridad.md, S-06).
-- Sin ninguna política: anon y authenticated no pueden hacer nada.
-- Solo la service role (que omite RLS) accede, desde módulos server-only.

-- RLS activada y forzada: aplica incluso al dueño de la tabla.
alter table public.submissions enable row level security;
alter table public.submissions force row level security;
alter table public.audio_answers enable row level security;
alter table public.audio_answers force row level security;
alter table public.rate_limits enable row level security;
alter table public.rate_limits force row level security;

-- Segunda capa: sin privilegios de tabla para los roles públicos.
revoke all on table public.submissions from anon, authenticated, public;
revoke all on table public.audio_answers from anon, authenticated, public;
revoke all on table public.rate_limits from anon, authenticated, public;

-- Sin acceso a secuencias ni funciones del esquema público.
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

-- Las tablas y funciones que se creen después tampoco quedan abiertas.
alter default privileges in schema public
  revoke all on tables from anon, authenticated;
alter default privileges in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges in schema public
  revoke all on functions from anon, authenticated;
