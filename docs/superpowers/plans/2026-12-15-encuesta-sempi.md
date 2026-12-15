# Encuesta SEMPI · Plan de implementación

> **Para quienes ejecuten:** SUB-SKILL REQUERIDA: usar `superpowers:subagent-driven-development` (recomendada) o `superpowers:executing-plans`. Los pasos usan casillas `- [ ]`.

**Meta:** construir la encuesta pública con voz, el panel privado de Katalina y su área de estadísticas, desplegados en Vercel.

**Arquitectura:** monolito Next.js 15 (App Router, TypeScript) con Supabase (Postgres + Storage privado). Los audios suben directo a Storage con URL firmada; el servidor valida, confirma y guarda. Detalle en `docs/03-arquitectura.md`.

**Stack:** Next.js 15, TypeScript estricto, Tailwind con tokens propios, Zod, Supabase JS (solo servidor), Cloudflare Turnstile, Vitest, Playwright.

**Spec:** `docs/` completo (requisitos en `02`, arquitectura `03`, reglas `05`, diseño `07`, seguridad `08`, privacidad `09`, preguntas `10`, pruebas `11`).

## Restricciones globales
- Mensajes de commit, push, PR y merge **en español**; respuestas y textos de interfaz en español de Chile.
- **Máximo 150 líneas por archivo de código** (también estilos, pruebas y SQL). Solo `docs/` y README pueden pasarse.
- Trabajar con Haiku 5.5 (decisión de Katalina); escalar a Sonnet 5.5 solo si Haiku no resuelve un problema, avisando a Katalina.
- Sin secretos en el repositorio; `service role` solo en módulos con `import 'server-only'`; nunca `NEXT_PUBLIC_*` para secretos.
- Sin SQL armado con texto: solo cliente de Supabase o RPC con parámetros tipados.
- Todo se valida con Zod en el servidor. Todas las preguntas son opcionales.
- Audios: máx. 5 min, 10 MB, `audio/webm|mp4|ogg`; máx. 40 por envío; URL firmada de ~2 min.
- Broadley Script nunca muestra `á é í ó ú ü ñ ¡ ¿ – —` (ver `docs/07-diseno.md`).
- Diseño 100 % propio: cada pantalla pasa por `design-taste-frontend`, `impeccable`, `frontend-design` y `ui-ux-pro-max`.
- No se pasa de una fase a la siguiente sin la aprobación de Katalina (puertas G3 a G9 en `docs/04-fases-de-trabajo.md`).
- Umbral de estadísticas: grupos de menos de 3 envíos no se muestran.

## Enfoque de revisión (casos que la spec implica y ninguna tarea pensaba)
1. Mimetype con parámetros (`audio/webm;codecs=opus`, típico de Chrome) debe aceptarse y normalizarse a `audio/webm`. Prueba en T11.
2. Pasar P23 de Sí a No tras haber grabado audios en las condicionales: se descartan respuestas y se borran los audios subidos. Prueba en T12 y T14.
3. Sesión de envío vencida tras llenar durante mucho rato: TTL de 4 h y renovación al pedir cada URL; si venció, mensaje claro sin perder el borrador. Prueba en T8 y T10.
4. Doble clic en "Enviar" o reenvío: el mismo `submission_id` no crea dos envíos (idempotente). Prueba en T12.
5. Textos enormes (más de 5.000 caracteres), emojis y caracteres Unicode en el apodo: se aceptan hasta el límite y se neutralizan al exportar CSV. Prueba en T7 y T20.

---

## Fase 3 · Diseño visual (puerta G3)

### Task 1: Tokens de diseño y chequeo de fuente
**Archivos:** crear `src/styles/tokens.css`, `src/lib/font-coverage.ts`, `src/lib/font-coverage.test.ts`.
**Produce:** `assertBroadleySafe(text: string): void` (lanza si hay caracteres ausentes en Broadley) y variables CSS de la paleta (`--marino #222752`, `--azul #022BC1`, `--periwinkle #879AFF`, `--rosa #FFBCD0`, `--fucsia #FA4078`, `--lima #E7F6A2`, `--oliva #637600`).
- [ ] Prueba: `assertBroadleySafe("Sempi")` pasa; `assertBroadleySafe("¡Hola!")` lanza con el carácter `¡`; también `ñ` y `á`.
- [ ] Implementar leyendo el conjunto de glifos permitidos (lista de los 101 glifos, extraída con `fontTools` y guardada como constante).
- [ ] Verificar contrastes de la tabla de `docs/07-diseno.md` con una herramienta y corregir la tabla si algún par falla.
- [ ] Commit: `feat: tokens de diseño y chequeo de caracteres de Broadley Script`.

### Task 2: Portar los diseños aprobados a componentes Next.js
**Decisión de Katalina (2026-12-15): sin prototipos HTML; los diseños ya hechos están aprobados (G3) y se implementan directo en el código real.** No hay galería ni ronda de diseño aparte: cada componente se porta cuando la tarea que lo usa lo necesita (T15 a T22), tomando como referencia la etiqueta git `prototipos-html-descartados` (cinta, sello perforado, hoja con espiral, micrófono con anillo de matasellos, portada en marino, barras por color, supresión complementaria en estadísticas) y los tokens de `src/styles/tokens.css`.
**Archivos:** crear `src/components/ui/{Hoja,Cinta,SelloProgreso,Boton,Campo,Escala,Casillas,Cifra,Sticker}.tsx` y `src/styles/{base,componentes}.css` (≤150 líneas cada uno); stickers desde `design/stickers/` a `public/stickers/`.
- [ ] Portar solo los componentes que T16 y T17 usan primero (Hoja, Cinta, SelloProgreso, Boton, Campo, Escala, Casillas, Sticker); el resto con T20 a T22.
- [ ] Pruebas de render con Vitest + Testing Library: roles y etiquetas, escala con teclado, `assertBroadleySafe` en textos Broadley.
- [ ] Cumplir las correcciones de accesibilidad ya acordadas (enlace de salto, foco, `role=alert`, textos alternativos de gráficos, objetivos ≥ 44 px, cero emojis). Commit: `feat: componentes de interfaz portados de los diseños aprobados`.

## Fase 4 · Base técnica y datos (puerta G4)

### Task 3: Proyecto Next.js
**Archivos:** crear `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.env.example`, `src/app/layout.tsx`.
- [ ] Crear el proyecto Next.js 15 + TypeScript estricto + Tailwind + ESLint con regla `max-lines: 150`; Vitest y Playwright.
- [ ] Fuentes con `next/font/local` (Poppins y Broadley desde `assets-privados/` hacia `src/fonts/`; decisión de repositorio privado en esta fase).
- [ ] Verificar `npm run build`, `npm run lint`, `npx tsc --noEmit`. Esperado: sin errores. Despliegue vacío en Vercel responde.
- [ ] Commit: `feat: proyecto base Next.js con TypeScript, Tailwind y pruebas`.

### Task 4: Migración y seguridad de la base
**Archivos:** crear `supabase/migrations/001_tablas.sql`, `002_rls_y_permisos.sql`, `003_buckets.sql`.
**Produce:** tablas `submissions`, `audio_answers`, `rate_limits` según `docs/03-arquitectura.md`; RLS activada; permisos de `anon` y `authenticated` revocados; bucket privado `audios` (10 MB, `audio/webm|mp4|ogg`).
- [ ] Prueba negativa (`supabase/tests/acceso.test.ts`): con la clave `anon`, `select` e `insert` sobre ambas tablas y listar el bucket fallan.
- [ ] Aplicar migraciones al proyecto de desarrollo y ejecutar la prueba. Esperado: todo rechazado.
- [ ] Commit: `feat: esquema de base de datos con RLS y bucket privado`.

### Task 5: Cabeceras y configuración de seguridad
**Archivos:** modificar `next.config.ts` (se divide en `src/config/headers.ts` si pasa de 150 líneas), crear `src/app/robots.ts`.
- [ ] Prueba: respuesta de `/` incluye `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: microphone=(self)`, `X-Frame-Options: DENY`; `/admin` incluye `noindex`.
- [ ] Implementar. Commit: `feat: cabeceras de seguridad y robots`. **G4**.

## Fase 5 · Encuesta (puerta G5)

### Task 6: Preguntas (fuente única)
**Archivos:** crear `src/lib/questions/types.ts`, `shared.ts`, `casados.ts`, `por-casarse.ts`, `index.ts`, `questions.test.ts`.
**Produce:** `type Section = 'casados' | 'por_casarse'`; `interface Question { key: string; n: number; text: string; type: 'corto'|'abierta'|'opcion'|'numero'|'edad'|'casillas'|'escala'|'si_no'; options?: string[]; step: number; when?: { key: string; equals: string } }`; `getQuestions(section: Section): Question[]`; `visibleQuestions(section: Section, answers: Record<string,string>): Question[]`; `PIEZAS` (8) y `EDAD_RANGOS` (4).
- [ ] Pruebas: `casados` tiene 29 preguntas y `por_casarse` 33; `visibleQuestions('por_casarse', {p23:'no'})` tiene 23 y con `{p23:'si'}` 33; claves únicas; textos iguales a `docs/10-preguntas-de-la-encuesta.md`.
- [ ] Implementar copiando el texto del documento. Commit: `feat: preguntas de la encuesta como fuente única`.

### Task 7: Esquemas de validación
**Archivos:** crear `src/lib/schema.ts`, `src/lib/schema.test.ts`.
**Produce:** `buildSubmissionSchema(section: Section): z.ZodType<SubmissionInput>`; `type SubmissionInput = { sessionToken: string; answers: Record<string,string>; pieces: string[]; satisfaction: number|null; audios: { questionKey: string; path: string; mime: string; durationS: number; sizeBytes: number }[]; website: string }` (`website` es el honeypot).
- [ ] Pruebas: acepta envío vacío; rechaza clave de pregunta desconocida, `satisfaction` 6, pieza fuera de `PIEZAS`, texto de 5.001 caracteres, honeypot con valor, más de 40 audios, audio de 301 s o 10 MB + 1; acepta emojis en apodo.
- [ ] Implementar. Commit: `feat: esquemas Zod de envío`.

### Task 8: Token de sesión de envío
**Archivos:** crear `src/lib/session.ts`, `src/lib/session.test.ts`.
**Produce:** `signSessionToken(id: string, issuedAt: number): string`; `verifySessionToken(token: string, now?: number): { id: string; issuedAt: number } | null` (HMAC con `SESSION_SECRET`, TTL 4 h, comparación `timingSafeEqual`).
- [ ] Pruebas: round-trip válido; token alterado → null; vencido (4 h + 1 s) → null; menor que el tiempo mínimo de llenado se evalúa aparte en T12.
- [ ] Implementar. Commit: `feat: token de sesión firmado para envíos`.

### Task 9: Antiabuso (Turnstile y límites)
**Archivos:** crear `src/lib/turnstile.ts`, `src/lib/rate-limit.ts` y sus pruebas.
**Produce:** `verifyTurnstile(token: string, ip: string): Promise<boolean>`; `hashIp(ip: string): string` (HMAC con `RATE_LIMIT_SALT`); `checkRateLimit(key: string, limit: number, windowSec: number): Promise<{ allowed: boolean }>` (tabla `rate_limits`, expira sola).
- [ ] Pruebas: `verifyTurnstile` con respuesta simulada `success:false` → false; `hashIp` es estable y no contiene la IP; el límite bloquea la petición `limit + 1` y libera al pasar la ventana.
- [ ] Implementar. Commit: `feat: Turnstile y límite de peticiones por IP con hash`.

### Task 10: API de sesión
**Archivos:** crear `src/app/api/session/route.ts` y prueba.
**Consume:** T8, T9. **Produce:** `POST /api/session` con `{ turnstileToken, consentVersion, isAdult: true }` → `{ sessionToken, submissionId }`.
- [ ] Pruebas: sin `isAdult` → 400; Turnstile inválido → 403; límite superado → 429; renueva el token vigente si se envía uno válido.
- [ ] Implementar. Commit: `feat: API de sesión de envío`.

### Task 11: API de URL firmada de subida
**Archivos:** crear `src/lib/audio-path.ts`, `src/app/api/upload-url/route.ts` y pruebas.
**Produce:** `normalizeMime(mime: string): 'audio/webm'|'audio/mp4'|'audio/ogg'|null`; `buildPendingPath(submissionId: string, questionKey: string): string` → `pending/{id}/{key}-{uuid}`; `POST /api/upload-url` `{ sessionToken, questionKey, mime }` → `{ uploadUrl, path }` (~2 min).
- [ ] Pruebas: `normalizeMime('audio/webm;codecs=opus') === 'audio/webm'`; `video/mp4` y `text/html` → null; clave desconocida → 400; el audio 41 del mismo envío → 429; sin sesión válida → 401.
- [ ] Implementar. Commit: `feat: URL firmada de subida de audios con validación`.

### Task 12: API de envío
**Archivos:** crear `src/lib/submit.ts`, `src/app/api/submit/route.ts` y pruebas.
**Consume:** T6, T7, T8. **Produce:** `submitSurvey(input: SubmissionInput, section: Section): Promise<{ code: string }>`.
- [ ] Pruebas: envío menor a 20 s desde la sesión → 400; con `p23 = 'no'` se descartan respuestas y audios de las condicionales y se borran los archivos; audio que no existe o de tamaño distinto → rechazo; el mismo `submissionId` enviado dos veces devuelve el mismo `code` y deja una sola fila; dos envíos distintos no se mezclan; los archivos pasan de `pending/` a su ruta final.
- [ ] Implementar en transacción (RPC). Commit: `feat: API de envío con confirmación de audios`.

### Task 13: Limpieza de audios huérfanos
**Archivos:** crear `src/app/api/cron/limpieza/route.ts`, `vercel.json`, prueba.
- [ ] Pruebas: sin `Authorization: Bearer CRON_SECRET` → 401; borra de `pending/` lo de más de 24 h y no toca lo reciente ni lo confirmado.
- [ ] **Obligatorio (ronda 3 de Task 12):** reconciliar huérfanos. Hay dos casos: (a) audios en `final/{id}/` sin fila en `submissions` (quedaron por un fallo de la RPC con compensación incompleta; el registro `console.error` de `submit-guardar.ts` lista sus `question_key`), y (b) filas de `audio_answers` cuyas rutas siguen en `pending/`. Decidir con Katalina qué hacer con cada caso antes de borrar nada.
- [ ] Implementar y programar el cron diario. Commit: `feat: limpieza programada de audios huérfanos`.

### Task 14: Borrador local
**Archivos:** crear `src/lib/draft.ts`, `src/lib/draft.test.ts`.
**Produce:** `saveDraft(section, state)`, `loadDraft(section): DraftState | null`, `clearDraft(section)`; clave `sempi-draft-v1-{section}`.
- [ ] Pruebas: round-trip; versión distinta → null; cambiar P23 a "no" quita del borrador respuestas y rutas de audio condicionales y devuelve las rutas a borrar.
- [ ] Implementar con debounce de 500 ms. Commit: `feat: autoguardado del borrador`.

### Task 15: Grabadora de audio
**Archivos:** crear `src/components/audio/recorderState.ts`, `useRecorder.ts`, `AudioRecorder.tsx` y pruebas.
**Produce:** `recorderReducer(state, event)` con estados `idle | permission | recording | recorded | uploading | error`; `pickMimeType(): string | null`.
- [ ] Pruebas: transiciones válidas e inválidas; a los 300 s se detiene solo; permiso denegado → `error` con texto de ayuda; sin `MediaRecorder` el componente no muestra micrófono.
- [ ] Implementar con `aria-live`, liberación de pistas del stream y pausa al perder foco. Commit: `feat: componente de grabación de audio`.

### Task 16: Componentes del formulario
**Archivos:** crear `src/components/form/{Stepper,QuestionField,ScaleInput,CheckboxGroup,AgeRange}.tsx` y pruebas.
- [ ] Pruebas: Siguiente/Atrás/Saltar; barra "Paso 3 de 8"; la escala se maneja con teclado; recalcular pasos al cambiar P23.
- [ ] Implementar con los tokens y prototipos de G3; objetivos táctiles ≥ 44 px. Commit: `feat: componentes del formulario por pasos`.

### Task 17: Páginas públicas de la encuesta
**Archivos:** crear `src/app/page.tsx`, `src/app/encuesta/[seccion]/page.tsx`, `src/app/gracias/page.tsx`, `src/components/cover/*`.
- [ ] Prueba E2E (`e2e/encuesta.spec.ts`): botones deshabilitados sin ambas casillas; recorrido completo de cada sección; micrófono denegado permite terminar; en la portada, `assertBroadleySafe` pasa para todos los textos en Broadley.
- [ ] Implementar. Commit: `feat: portada, encuesta por pasos y página de gracias`.

### Task 18: Páginas legales
**Archivos:** crear `src/app/{privacidad,terminos,cookies,seguridad}/page.tsx`, `src/components/Footer.tsx`, `SECURITY.md`.
- [ ] Pasar `docs/legal/*.md` a páginas con versión y fecha; enlazar en el pie y en las casillas; completar `[campos]` con los datos de Katalina.
- [ ] Prueba: cada enlace del consentimiento responde 200. Commit: `feat: páginas legales publicadas`. **G5**.

## Fase 6 · Panel de administración (puerta G6)

### Task 19: Autenticación de administración
**Archivos:** crear `src/lib/admin-auth.ts`, `src/app/admin/login/page.tsx`, `src/app/api/admin/login/route.ts` y pruebas.
**Produce:** `verifyAdminPassword(plain: string): Promise<boolean>` (hash + `timingSafeEqual`); `createAdminSession(): string`; `requireAdmin(): Promise<void>` (lanza redirección).
- [ ] Pruebas: contraseña incorrecta → false; 5 intentos seguidos → bloqueo progresivo; cookie `httpOnly`, `Secure`, `SameSite=Strict`, ≤ 8 h; toda ruta `/admin/*` y `/api/admin/*` sin sesión → 401/redirección.
- [ ] Implementar con Turnstile en el login. Commit: `feat: autenticación del panel de administración`.

### Task 20: Lista, detalle, borrado y CSV
**Archivos:** crear `src/app/admin/page.tsx`, `src/app/admin/[id]/page.tsx`, `src/app/api/admin/{audio,delete,export}/route.ts`, `src/lib/csv.ts` y pruebas.
**Produce:** `escapeCsvCell(value: string): string` (prefija `'` si empieza con `=`, `+`, `-`, `@`).
- [ ] Pruebas: `escapeCsvCell('=1+1')` → `'=1+1`; borrar un envío elimina fila, `audio_answers` y archivos; URL de audio con vida ≤ 60 s; sin sesión → 401.
- [ ] Implementar. Commit: `feat: panel con lista, detalle, borrado y exportación`.

### Task 21: Consultas de estadísticas
**Archivos:** crear `supabase/migrations/004_estadisticas.sql`, `src/lib/stats/{queries,threshold,words}.ts` y pruebas.
**Produce:** funciones SQL `stats_resumen`, `stats_edad`, `stats_piezas`, `stats_satisfaccion`, `stats_diario`, todas con `(p_section text, p_from date, p_to date, p_age text)`; `applyMinGroup<T extends {count:number}>(rows: T[], min = 3): T[]`; `wordFrequency(texts: string[]): { word: string; count: number }[]` (sin palabras vacías en español).
- [ ] Pruebas con datos de prueba conocidos: las cifras coinciden con un conteo manual; filtro con `p_section = "x'; DROP TABLE submissions;--"` se rechaza por Zod antes de llegar a SQL; grupos de 1 o 2 envíos no aparecen y, si uno se oculta, tampoco se devuelve un total que permita deducirlo por resta (supresión complementaria; `applyMinGroup` debe devolver también `totalVisible: number | null`); `wordFrequency` ignora "de", "la", "que".
- [ ] Implementar. Commit: `feat: consultas parametrizadas de estadísticas`.

### Task 22: Interfaz de estadísticas
**Archivos:** crear `src/app/admin/estadisticas/page.tsx`, `src/components/stats/*` (un bloque por archivo) y prueba E2E.
- [ ] Con `dataviz` e `impeccable`: tarjetas de cifras, gráficos con paleta SEMPI, tabla equivalente por gráfico, filtros por sección, fechas y edad.
- [ ] Prueba E2E: sin sesión redirige; con datos de prueba muestra las cifras esperadas; los gráficos cumplen contraste AA. Commit: `feat: panel de estadísticas privado`. **G6**.

## Fase 7 y 8 · Seguridad, legal y pruebas (puertas G7 y G8)

### Task 23: Pruebas de seguridad
**Archivos:** crear `tests/seguridad/{inyeccion,abuso,acceso}.test.ts`.
- [ ] Cargas de inyección (`' OR 1=1 --`, `; DROP`, comillas, unicode) en todos los campos: sin errores 500 y sin efecto en la base. Honeypot, ráfaga de peticiones, archivo de 10 MB + 1 y tipo no permitido: rechazados. Todas las rutas privadas sin sesión: 401.
- [ ] Revisión con `security-auditor` y `penetration-tester` (solo sobre este sistema); `npm audit` sin críticos; corregir hallazgos. Commit: `test: pruebas de seguridad y acceso`.

### Task 24: Pruebas extremo a extremo y accesibilidad
**Archivos:** crear `e2e/{movil,audio,condicional,a11y}.spec.ts`.
- [ ] Recorridos en 375 px; grabar → detener → escuchar → regrabar → enviar; condicional P23; axe sin fallas AA; Lighthouse móvil con LCP < 2,5 s.
- [ ] Prueba manual en un iPhone y un Android reales (audio `audio/mp4` en iOS). Revisión con `accessibility-tester` y `code-reviewer`.

### Task 25: Cumplimiento y retención
**Archivos:** crear `scripts/retencion.ts`, `docs/cumplimiento.md`.
- [ ] Prueba: el script borra todos los envíos, audios y archivos con una fecha de corte simulada y deja acta; borrar por código funciona.
- [ ] Contrastar textos con `compliance-auditor` y `gdpr-ccpa-compliance`; completar el checklist de `docs/09-privacidad-y-cumplimiento.md`; Katalina aprueba textos. Commit: `docs: registro de cumplimiento y script de retención`. **G7 y G8**.

## Fase 9 · Despliegue (puerta G9)

### Task 26: Producción
- [ ] Proyectos de Supabase y Vercel de producción con 2FA; variables de entorno cargadas; WAF y límites de peticiones en Vercel; cron y Turnstile activos.
- [ ] Envío real de prueba (con audio), verificación en el panel y estadísticas, y **borrarlo** comprobando también el archivo.
- [ ] Katalina da el visto bueno. Commit: `docs: despliegue en producción verificado`. **G9**.

---

## Autorrevisión
- **Cobertura:** RF-01 a RF-17 y RF-19/20 cubiertos (T6–T22); RF-21 y RF-18 quedan como deseables fuera de este plan. RNF en T1, T3, T5, T23, T24. Seguridad S-01 a S-21 en T9–T13, T19–T21, T23.
- **Tamaño de archivos:** cada módulo tiene una responsabilidad; las tareas que podrían crecer (T5, T15, T22) ya listan la división.
- **Consistencia de tipos:** `Section`, `Question`, `SubmissionInput`, `submitSurvey` y `requireAdmin` se definen una vez y se reutilizan con el mismo nombre.
