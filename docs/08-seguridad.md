# 08 · Seguridad

Basado en la revisión de seguridad del diseño. Cada control tiene un identificador para su verificación en la fase 8.

## Activos a proteger
1. Audios de voz y respuestas de las parejas (datos personales).
2. Acceso de administración de Katalina.
3. Claves de Supabase, Vercel y secretos de sesión.

## Amenazas y controles

| ID | Amenaza | Control |
|----|---------|---------|
| S-01 | Abuso de las URL firmadas de subida (archivos enormes, tipos raros, llenar el almacenamiento) | El servidor fija la ruta `pending/{submission_id}/{question_key}-{uuid}`; valida `question_key` contra `questions.ts` y el mimetype contra `audio/webm`, `audio/mp4`, `audio/ogg`; bucket con `file_size_limit` 10 MB y `allowed_mime_types`; máximo 40 audios por envío contado en el servidor; URL de ~2 min |
| S-02 | Envíos falsos o sin consentimiento | `submission_id` emitido y firmado por el servidor solo tras aceptar el consentimiento; `/api/submit` verifica firma, tiempo mínimo y existencia/tamaño/tipo de cada audio |
| S-03 | Spam | Honeypot, tiempo mínimo de llenado, límite por IP con hash con sal y expiración corta, tope diario global de envíos y bytes; Cloudflare Turnstile activo desde el inicio (ver S-16) |
| S-04 | Fuerza bruta contra el admin | Contraseña larga (> 20 caracteres) comparada con hash y `timingSafeEqual`, bloqueo progresivo de intentos, idealmente sin enlace visible desde el sitio público |
| S-05 | Robo o fijación de sesión | Cookie `httpOnly`, `Secure`, `SameSite=Strict`, firmada, ≤ 8 h; sesión verificada en **cada** handler y server action (no solo en middleware); cabeceras `Cache-Control: no-store` |
| S-06 | Lectura pública de datos | RLS activada en todas las tablas sin políticas públicas; permisos de `anon` y `authenticated` revocados; bucket privado sin políticas en `storage.objects` |
| S-07 | Fuga de la `service role` | Solo variable de entorno del servidor; módulo `server-only`; jamás `NEXT_PUBLIC_*`; no se registra en logs |
| S-08 | Audios huérfanos o de envíos abandonados | Subida a `pending/`; cron diario borra lo no confirmado tras 24 h y lo que no tenga fila en `audio_answers` |
| S-09 | Inyección y XSS | Zod en servidor, consultas parametrizadas, React escapa por defecto, sin `dangerouslySetInnerHTML`; CSP estricta |
| S-10 | Contenido malicioso en archivos subidos | El audio solo se reproduce con `<audio>`; nunca se interpreta ni sirve con tipo ejecutable; `X-Content-Type-Options: nosniff` |
| S-11 | Descarga y exposición de datos exportados | CSV solo desde `/admin`; sin enlaces a audios dentro del CSV; neutralización de fórmulas (`=`, `+`, `-`, `@`) al exportar |
| S-12 | Cuentas comprometidas (Vercel, Supabase, GitHub) | 2FA obligatorio en las tres; mínimo de colaboradores; secretos rotados al terminar |
| S-13 | Brecha o incidente | Plan de respuesta (abajo) |
| S-14 | Indexación accidental | `noindex` en `/admin` y API; `robots.txt`; sin sitemap de rutas privadas |

## Refuerzos (regla E): inyección, bots y DDoS
| ID | Amenaza | Control |
|----|---------|---------|
| S-15 | **Inyección SQL** | Nunca SQL armado con texto: solo el cliente de Supabase o consultas parametrizadas/RPC con parámetros tipados; sin SQL dinámico; todo dato pasa por Zod (tipo, largo, formato) antes de tocar la base; el rol de la app tiene permisos mínimos; prueba automática con cargas típicas (`' OR 1=1 --`, `; DROP`, comillas, unicode) |
| S-16 | **Bots** | **Cloudflare Turnstile activo** en la creación de sesión pública (portada de la encuesta) y en el login de admin, ambos ya implementados (script de `challenges.cloudflare.com` permitido solo en `script-src` y `frame-src`; la aplicación no envía la IP a Cloudflare (el navegador del widget sí puede exponerla); botones de sección y formulario bloqueados si falta la clave; el servidor rechaza sin token con 403) (sin cookies de seguimiento; se declara en privacidad y cookies); honeypot; tiempo mínimo; verificación del token en el servidor |
| S-17 | **DDoS y abuso de volumen** | Vercel Firewall/WAF con reglas de límite de peticiones por IP y por ruta, desafío ante tráfico anómalo y bloqueo de países/ASN si hace falta; límite de tamaño de cuerpo; respuestas baratas (sin consultas pesadas en rutas públicas); topes diarios de envíos y bytes; alerta de uso y modo mantenimiento (variable) que cierra subidas |
| S-18 | Spam repetido | Límite por IP (hash con sal) y por sesión firmada; un envío por `submission_id`; rechazo de duplicados idénticos |
| S-19 | Dependencias vulnerables | `npm audit`; versiones fijadas; revisión antes de cada despliegue |
| S-21 | Fuga de datos por el panel de estadísticas | Misma sesión y verificación por handler que `/admin`; solo agregados al navegador; umbral mínimo de 3 con supresión complementaria (no mostrar totales que revelen por resta un grupo oculto); filtros validados con Zod; RPC con parámetros tipados; sin enviar textos a servicios externos |
| S-20 | XSS/CSRF | CSP estricta, cookies `SameSite=Strict`, verificación de origen en POST, sin HTML de usuario |

**Pendiente de aprobación de Katalina (provisional):** el límite de 60 caracteres para respuestas de tipo `corto` (nombre o apodo) se mantiene como decisión provisional. El largo se cuenta en code points (un emoji cuenta como 1). Ver `src/lib/schema.ts` y docs/10.

## Cabeceras (en `next.config` y middleware)
`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: microphone=(self), camera=(), geolocation=()`, `X-Frame-Options: DENY` se definen en `src/config/headers.ts` (`next.config.ts`). `/admin` y `/api` añaden `X-Robots-Tag: noindex, nofollow` y `Cache-Control: no-store`.

### Política de contenido (CSP)
Se construye en `src/config/csp.ts` y la aplica `src/middleware.ts` con un nonce por petición. No va en `headers()`, para no duplicarla.
- `script-src 'self' 'nonce-…' 'strict-dynamic'`: sin `'unsafe-inline'` ni `'unsafe-eval'`. Next aplica el nonce a sus scripts; por eso el layout raíz lee las cabeceras y las páginas son dinámicas (coste aceptado para una encuesta con `/admin`).
- `style-src 'self' 'unsafe-inline'`: se mantiene porque React y Next escriben atributos `style` en el HTML del servidor. Solo afecta a estilos.
- `connect-src 'self'` más el origen de `SUPABASE_URL` (subida de audios a Storage). Sin comodines. Si la variable falta en build, solo `'self'`.
- `media-src 'self' blob:` más el origen de Supabase (audios firmados y previsualizaciones).
- `img-src 'self'` (sin `data:`), `font-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
- Al arrancar en producción, `src/instrumentation.ts` registra un error en español si falta `SUPABASE_URL` (la app responde 500 hasta corregirlo).

### HSTS preload
`Strict-Transport-Security` incluye `preload`. Enviar el dominio a la lista de precarga de navegadores requiere confirmación expresa de Katalina; no se hace sin su aprobación.

## Gestión de secretos
- `.env.local` fuera del repositorio (`.gitignore`); `.env.example` sin valores.
- Escaneo de secretos antes de cada commit y revisión final.
- Rotación de `SESSION_SECRET`, contraseña de admin y claves de Supabase al finalizar el proyecto.

## Plan ante incidentes
1. **Detectar**: aviso de Vercel/Supabase, comportamiento anómalo, reporte de una persona.
2. **Contener**: cambiar contraseña de admin y claves, deshabilitar subida (variable de mantenimiento), revocar URLs.
3. **Evaluar**: qué datos, cuántas personas, desde cuándo (registros de Supabase y Vercel).
4. **Notificar**: a las personas afectadas y, si corresponde, a la autoridad y al docente guía, con lo ocurrido y qué hacer.
5. **Corregir y documentar** en `docs/cumplimiento.md`.

## Reporte de vulnerabilidades
`SECURITY.md` y página `/seguridad` indicarán un correo de contacto y piden divulgación responsable. Pendiente: correo definido por Katalina.

## Verificación
Ver pruebas S-xx en [11-pruebas-y-despliegue](11-pruebas-y-despliegue.md). La fase 7 incluye revisión con `security-auditor` y pruebas de acceso no autorizado con `penetration-tester`, solo sobre este sistema.

### Alcance de las pruebas automáticas (tests/seguridad/)
- Las pruebas de inyección (S-09, S-15) usan **almacenes falsos** en memoria. Demuestran que la validación Zod rechaza o neutraliza las cargas y que ningún valor llega al almacén sin tipo. **No demuestran la parametrización del cliente real** de Supabase: eso requiere una prueba contra una base de desarrollo (`tests/db/`, que necesita credenciales y queda para la fase 8).
- Las pruebas de acceso (S-05, S-06, S-14) usan un almacén admin que lanza si se llama: si el control de sesión falla, la prueba falla y no toca ninguna base.
- La CSP se prueba con el middleware real (`src/middleware.ts`): comprueba que la cabecera lleva nonce y que `script-src` no admite `'unsafe-inline'` ni `'unsafe-eval'`.

### Dependencias (estado del 15 de diciembre de 2026)
- `next` (15.5.31) es **dependencia de producción**, no de desarrollo. Su alerta de `postcss` (alta) está dentro de `next` y no tiene corrección sin pasar a next 16 (cambio de versión mayor, pendiente de decisión de Katalina).
- `vite` no está en `package.json`: llega por `vitest` y `@vitejs/plugin-react`, que son de desarrollo. Pasó de 5.4.21 a 7.3.8 con `npm audit fix` (salto de versión mayor en una herramienta de desarrollo; las pruebas y el build pasan).
- `vitest` y `tinypool` (críticas) son de desarrollo y no llegan al bundle de producción; su corrección exige vitest 5.
