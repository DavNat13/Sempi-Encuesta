-- 003: bucket privado de audios (docs/08-seguridad.md, S-01 y S-06).
-- Idempotente: se puede volver a ejecutar sin error.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'audios',
  'audios',
  false,
  10485760,
  array['audio/webm', 'audio/mp4', 'audio/ogg']
)
on conflict (id) do update
  set public = false,
      file_size_limit = 10485760,
      allowed_mime_types = array['audio/webm', 'audio/mp4', 'audio/ogg'];

-- Intencionalmente NO hay políticas sobre storage.objects para anon ni
-- authenticated. Todo acceso (subida y reproducción) pasa por URLs firmadas
-- de corta duración que genera el servidor con la service role: ~2 min para
-- subir y ~60 s para reproducir. Nunca hay URL pública.
