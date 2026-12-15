# Base de datos (Supabase)

Las migraciones están en `supabase/migrations/` y se aplican **en orden**:

1. `001_tablas.sql`: tablas `submissions`, `audio_answers`, `rate_limits`.
2. `002_rls_y_permisos.sql`: RLS activada y forzada, permisos de `anon` y `authenticated` revocados, sin políticas.
3. `003_buckets.sql`: bucket privado `audios` (10 MB, `audio/webm`, `audio/mp4`, `audio/ogg`).

## Crear el proyecto de desarrollo

1. En supabase.com crea un proyecto nuevo (solo para desarrollo, nunca con datos reales).
2. Aplica las migraciones, con una de estas opciones:
   - Panel de Supabase, **SQL Editor**: pega y ejecuta cada archivo en orden.
   - CLI: `supabase link --project-ref <ref>` y luego `supabase db push`.
3. En **Project Settings, API** copia la URL y la clave `anon`.

Las `alter default privileges` de `002` aplican al rol que ejecuta la migración. En Supabase suele ser `postgres`, así que hay que aplicar las migraciones con ese rol (SQL Editor o `supabase db push`). Si se ejecutan con otro rol, los privilegios por defecto de ese rol no quedan revocados.

## Prueba de acceso anónimo

Con la clave `anon`, `select` e `insert` sobre las tablas y listar el bucket deben fallar:

```
SUPABASE_TEST_URL=https://<ref>.supabase.co SUPABASE_TEST_ANON_KEY=<anon> npm test
```

Sin esas variables, `tests/db/acceso.test.ts` queda **omitida** (skipped).

La prueba inserta un envío válido y comprueba que `anon` no puede escribir ni leer. Si además se define `SUPABASE_TEST_SERVICE_ROLE_KEY`, la prueba siembra una fila y un audio sentinela con la service role, verifica que `anon` no los ve y los borra al final. Esa clave solo debe usarse contra el proyecto de desarrollo, nunca se escribe en el código y no se guarda en el repositorio. Las pruebas de `tests/db/migraciones.test.ts` revisan los `.sql` sin conexión y siempre corren.

No subas claves al repositorio.
