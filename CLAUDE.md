# SEMPI · Encuesta web

Encuesta para el proyecto de título SEMPI de Katalina Sandoval Garrido (Diseño Gráfico, Santo Tomás). Next.js + Supabase en Vercel. Respuestas escritas o con voz, confidenciales.

**Estado**: documentación (fase 1). **No escribir código de producto** hasta que Katalina apruebe la puerta correspondiente en `docs/04-fases-de-trabajo.md`.

## Leer primero
- `docs/README.md` índice y decisiones.
- `docs/05-reglas-de-oro.md` reglas que no se rompen.
- `docs/04-fases-de-trabajo.md` fases y puertas.
- `docs/06-skills-y-agentes.md` qué skill o agente usar en cada fase.

## Reglas de Katalina (obligatorias)
1. Commits, push, PR y merges **siempre en español**.
2. Responder **siempre en español**, nunca en inglés.
3. **Máximo 150 líneas por archivo de código**; si se pasa, dividir. Solo documentación/README pueden superarlo.
4. Cumplir las políticas de privacidad y de uso (`docs/legal/`, proveedores).
5. Seguridad excelente: anti inyección SQL, spam, bots, DDoS (`docs/08-seguridad.md`).
6. Diseño 100 % personalizado, no de IA ni predeterminado; usar las skills de diseño.
8. **Cero emojis** en interfaz, código, documentación, commits, PR y respuestas.
7. Trabajar con **Haiku 5.5** (decisión de Katalina, para ahorrar tokens); escalar a **Sonnet 5.5** solo si la calidad no alcanza, avisando.

## Resumen operativo
- Idioma: español de Chile en la interfaz, textos y documentación.
- Stack: Next.js 15 (App Router) + TypeScript + Tailwind con tokens propios; Supabase (Postgres + Storage privado); Vercel.
- Audios: suben directo a Storage con URL firmada (~2 min); bucket privado; nunca URL pública.
- Datos: `submissions` y `audio_answers`, RLS activada, sin políticas públicas; `service role` solo en módulos `server-only`.
- Dos áreas: encuesta **pública** y área **privada** `/admin` (envíos, audios) con `/admin/estadisticas` (solo Katalina; agregados server-side, umbral mínimo de 3 envíos, sin página pública de resultados).
- Preguntas: una sola fuente, carpeta `src/lib/questions/` (types, shared, casados, por-casarse, index), copiando `docs/10-preguntas-de-la-encuesta.md`.
- Diseño: línea gráfica SEMPI (`docs/07-diseno.md`). Nada predeterminado ni de aspecto genérico. Poppins + Broadley Script (solo títulos y decoración).
- Legal: borradores en `docs/legal/`; son borradores hasta que Katalina los apruebe. No presentarlos como asesoría jurídica.

## Nunca
- Subir secretos o `.env*` al repositorio.
- Hacer públicos audios o tablas.
- Pedir datos que no se usen (correo, teléfono, apellidos, RUT).
- Añadir analítica, trackers o scripts de terceros sin actualizar `docs/legal/politica-de-cookies.md` y pedir aprobación.
- Dar por terminado algo sin ejecutar la verificación y mostrar su resultado.
- Borrar, sobrescribir o publicar sin confirmar con Katalina.

## Pendientes conocidos
Broadley Script: se usa la versión DEMO por decisión de Katalina (sin tildes, `ñ` ni `¡¿`: esos textos van en Poppins Bold; el archivo no se sube al repositorio sin decidirlo en la fase 4). Logo SVG, stickers individuales, correo de contacto, fecha de aprobación del título, confirmar derechos de las fotos.
