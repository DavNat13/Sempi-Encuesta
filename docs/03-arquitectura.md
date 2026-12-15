# 03 · Arquitectura

## Visión general
Un **monolito** Next.js (App Router, TypeScript) que contiene frontend y backend en un solo repositorio, desplegado en Vercel. Supabase aporta la base de datos (Postgres) y el almacenamiento privado de audios. Los audios nunca pasan por el servidor de la aplicación: el navegador los sube directo a Storage con una URL firmada.

```
 Navegador (celular/PC)                 Vercel (Next.js)                  Supabase
 ───────────────────────          ─────────────────────────       ───────────────────────
 Formulario por pasos  ──────────▶ POST /api/session            (crea submission_id firmado)
 Grabadora (MediaRecorder)
   │  pide permiso de subida ───▶ POST /api/upload-url ───────▶ Storage: URL firmada (2 min)
   └─ sube el audio ───────────────────────────────────────────▶ bucket privado "audios/pending/…"
 Envío final ──────────────────▶ POST /api/submit ────────────▶ Postgres: submissions + audio_answers
                                   (valida, confirma audios)      Storage: mueve pending → final
 Katalina ─────────────────────▶ /admin (sesión)  ────────────▶ lee con service role; audios por URL firmada corta
```

## Stack
| Capa | Tecnología | Motivo |
|------|-----------|--------|
| Framework | Next.js 15, App Router | Frontend + backend en uno; nativo de Vercel |
| Lenguaje | TypeScript estricto | Menos errores; tipos compartidos con las preguntas |
| Estilos | Tailwind con **tokens propios** (ver [07-diseno](07-diseno.md)) | Rapidez sin apariencia predeterminada |
| Validación | Zod | Mismo esquema en cliente y servidor |
| Audio | `MediaRecorder` nativo | Sin dependencias; `isTypeSupported` para el formato |
| Datos | Supabase Postgres | Relacional, RLS |
| Archivos | Supabase Storage (bucket privado) | URLs firmadas, límites de tamaño y tipo |
| Hosting | Vercel | HTTPS, cron, variables de entorno |
| Tareas programadas | Vercel Cron | Limpieza de audios huérfanos y borrado por retención |

## Modelo de datos

**`submissions`**
| Campo | Tipo | Nota |
|-------|------|------|
| id | uuid (PK) | Lo emite el servidor |
| code | text único | Código corto que ve la pareja en `/gracias` para pedir borrado |
| section | enum `casados` \| `por_casarse` | |
| consent_version | text | Versión del texto aceptado |
| consent_at | timestamptz | |
| is_adult | boolean | Casilla de mayoría de edad |
| nickname | text null | Opcional |
| age_range | enum null | 18–24, 25–34, 35–44, 45+ |
| answers | jsonb | `{ "p07": "texto", … }` por clave de pregunta |
| stationery_pieces | text[] | Piezas marcadas |
| satisfaction | smallint null (1–5) | |
| has_stationery | boolean null | Solo sección 2 (P23) |
| created_at | timestamptz | |

**`audio_answers`**
| Campo | Tipo | Nota |
|-------|------|------|
| id | uuid (PK) | |
| submission_id | uuid FK → submissions ON DELETE CASCADE | |
| question_key | text | Validada contra `questions.ts` |
| storage_path | text | |
| mime | text | |
| duration_s | integer | ≤ 300 |
| size_bytes | integer | ≤ 10 MB |

**`rate_limits`** (opcional): hash de IP con sal, contador, expiración corta.

RLS activada en todas las tablas, sin políticas públicas; permisos de `anon` y `authenticated` revocados. Solo el servidor (service role) lee y escribe.

## Flujos clave

### Envío
1. La persona acepta el consentimiento → `POST /api/session` devuelve un `submission_id` firmado (HMAC) y una marca de tiempo.
2. Al terminar de grabar una respuesta de voz → `POST /api/upload-url` (valida id firmado, `question_key`, mimetype, tope de audios) → URL firmada de ~2 min a `pending/{submission_id}/{question_key}-{uuid}`.
3. El navegador sube el audio y guarda solo el `storage_path` en el borrador local.
4. `POST /api/submit` valida todo con Zod, comprueba que cada audio exista con tamaño y tipo esperados, mueve los archivos a su ubicación final y escribe `submissions` y `audio_answers` en una transacción.
5. Responde con el `code` de envío; el cliente borra el borrador y muestra `/gracias`.

### Limpieza
Un cron diario borra de `pending/` lo que tenga más de 24 h y los objetos sin fila en `audio_answers`.

### Administración
`/admin` exige sesión (cookie firmada). Las lecturas usan service role en módulos `server-only`. Los audios se reproducen con URLs firmadas de ~60 s generadas por petición.

### Estadísticas (área privada)
- Ruta `/admin/estadisticas`, protegida por la misma sesión que `/admin` (verificada en servidor, `no-store`, `noindex`).
- Los agregados se calculan en Postgres con **vistas o funciones (RPC) con parámetros tipados** (sección, fechas, edad), nunca SQL armado con texto; el servidor las llama con service role y entrega a la página solo números ya agregados.
- Gráficos en componentes pequeños y accesibles (SVG propio o librería ligera, a decidir en el plan con la skill `dataviz`), con tabla/cifra equivalente. Paleta SEMPI.
- Conteo de palabras del texto abierto en servidor (normalización, lista de palabras vacías en español); sin enviar textos a servicios externos ni usar IA.
- Umbral mínimo de 3 envíos por grupo filtrado.
- Archivos pequeños (regla de 150 líneas): una consulta, un componente de gráfico y un bloque por archivo.

### Borrado
Borrar un envío elimina la fila, sus `audio_answers` (cascada) y los archivos de Storage. Un script de retención borra todo al cumplirse la fecha definida.

## Estructura de carpetas (objetivo)
```
src/
  app/
    page.tsx                    portada + consentimiento + elección
    encuesta/[seccion]/         formulario por pasos
    gracias/
    privacidad/  terminos/  cookies/  seguridad/
    admin/                      login, lista, detalle
    admin/estadisticas/         panel de estadísticas (privado)
    api/ session/ upload-url/ submit/ cron/
  components/                   AudioRecorder, Question, ScaleInput, CheckboxGroup, Stepper, Sticker…
  lib/
    questions.ts                fuente única de las preguntas
    schema.ts                   esquemas Zod
    supabase-server.ts          solo servidor
    session.ts  rate-limit.ts  admin-auth.ts
  styles/                       tokens de diseño
supabase/migrations/            SQL versionado
docs/                           esta documentación
```

## Variables de entorno
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (solo servidor), `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `RATE_LIMIT_SALT`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`. Nunca con prefijo `NEXT_PUBLIC_` salvo la URL del sitio. Se documentan en `.env.example` sin valores reales.

## Decisiones y alternativas descartadas
- **Supabase (elegido)** frente a Neon + Vercel Blob (dos servicios, audios privados más manuales) y Google Sheets/Drive (frágil, no es un sistema sólido).
- **Subida directa** frente a subir por el servidor: Vercel limita ~4,5 MB por petición y no tiene disco persistente.
- **Sin cuentas de participantes**: reduce datos personales y fricción.
