-- 001: tablas de la encuesta SEMPI (docs/03-arquitectura.md, "Modelo de datos").
-- Solo el servidor (service role) lee y escribe; ver 002 para RLS y permisos.

-- Envíos: una fila por pareja que responde la encuesta.
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  -- Código corto que la pareja ve en /gracias para pedir el borrado.
  code text not null unique,
  section text not null check (section in ('casados', 'por_casarse')),
  -- Versión y fecha del texto de consentimiento aceptado.
  consent_version text not null,
  consent_at timestamptz not null,
  -- Casilla de mayoría de edad: siempre verdadera.
  is_adult boolean not null check (is_adult),
  -- Apodo opcional; no se piden apellidos ni otros datos personales.
  nickname text null check (nickname is null or char_length(nickname) <= 60),
  age_range text null check (age_range is null or age_range in ('18-24', '25-34', '35-44', '45+')),
  -- Respuestas por clave de pregunta: { "p07": "texto" }.
  answers jsonb not null default '{}',
  -- Piezas de papelería marcadas.
  stationery_pieces text[] not null default '{}',
  satisfaction smallint null check (satisfaction is null or satisfaction between 1 and 5),
  -- Solo sección "por casarse" (P23).
  has_stationery boolean null,
  created_at timestamptz not null default now()
);

-- Para las estadísticas del área privada (conteos por sección y fecha).
create index submissions_created_at_section_idx
  on public.submissions (created_at, section);

-- Respuestas de voz: el archivo vive en el bucket privado "audios".
create table public.audio_answers (
  id uuid primary key default gen_random_uuid(),
  -- Al borrar un envío se borran sus audios (derecho de borrado).
  submission_id uuid not null references public.submissions (id) on delete cascade,
  -- Validada contra src/lib/questions.ts en el servidor.
  question_key text not null,
  storage_path text not null unique,
  mime text not null check (mime in ('audio/webm', 'audio/mp4', 'audio/ogg')),
  -- Máximo 5 minutos.
  duration_s integer not null check (duration_s between 0 and 300),
  -- Máximo 10 MB.
  size_bytes integer not null check (size_bytes between 1 and 10485760)
);

create index audio_answers_submission_id_idx
  on public.audio_answers (submission_id);

-- Límite de frecuencia: clave = hash de IP con sal (nunca la IP en claro).
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 1,
  -- Expiración corta; un cron limpia las filas vencidas.
  expires_at timestamptz not null,
  primary key (key, window_start)
);

create index rate_limits_expires_at_idx
  on public.rate_limits (expires_at);
