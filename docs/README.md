# SEMPI · Encuesta web — Documentación del proyecto

Encuesta web para el proyecto de título **SEMPI · Estudio creativo** de Katalina Sandoval Garrido (Diseño Gráfico, Santo Tomás). Sirve para conocer cómo las parejas buscan y contratan papelería para su matrimonio, con respuestas escritas o grabadas con la voz.

> Estado: **fase de documentación**. Todavía no existe código. Nada se construye hasta que Katalina apruebe estos documentos (ver [fases](04-fases-de-trabajo.md), puerta G1).

## Índice

| # | Documento | Para qué sirve |
|---|-----------|----------------|
| 01 | [Visión y alcance](01-vision-y-alcance.md) | Por qué existe, metas, no metas, riesgos |
| 02 | [Requisitos](02-requisitos.md) | Funcionales, no funcionales y criterios de aceptación |
| 03 | [Arquitectura](03-arquitectura.md) | Stack, datos, flujos, estructura de carpetas |
| 04 | [Fases de trabajo](04-fases-de-trabajo.md) | Fases, entregables y puertas de aprobación |
| 05 | [Reglas de oro](05-reglas-de-oro.md) | Reglas que no se rompen |
| 06 | [Skills y agentes](06-skills-y-agentes.md) | Qué herramientas locales usar en cada fase |
| 07 | [Diseño](07-diseno.md) | Paleta, fuentes, composición, "diseño no genérico" |
| 08 | [Seguridad](08-seguridad.md) | Modelo de amenazas y controles |
| 09 | [Privacidad y cumplimiento](09-privacidad-y-cumplimiento.md) | Datos, retención, derechos, checklist legal |
| 10 | [Preguntas de la encuesta](10-preguntas-de-la-encuesta.md) | Texto exacto y tipo de cada pregunta |
| 11 | [Pruebas y despliegue](11-pruebas-y-despliegue.md) | Verificación, Vercel y Supabase |
| L | [Borradores legales](legal/) | Política de privacidad, términos, cookies, consentimiento |

## Fuentes originales
- `SEMPI · Brief y encuesta para página web.pdf` (brief y preguntas, 7 páginas).
- `archivos sempi kata.pdf` (línea gráfica: logo, colores, tipografías, imágenes, ilustraciones, textura).

## Decisiones ya tomadas
| Tema | Decisión | Quién |
|------|----------|-------|
| Arquitectura | Monolito Next.js + Supabase (Postgres + Storage privado) | Acordado |
| Hosting | Vercel, dirección `*.vercel.app` | Acordado |
| Retención | Hasta la aprobación del título + 6 meses | Acordado |
| Revisión del texto legal | Solo Katalina | Acordado |
| Audios | Suben directo a Storage con URL firmada (no pasan por el servidor) | Propuesta de Claude |

## Pendientes de Katalina
- **Broadley Script**: se usará la versión **DEMO** por decisión de Katalina (sin tildes, `ñ` ni `¡¿`; riesgo de licencia asumido). Reglas de uso en [07-diseno](07-diseno.md).
- Logotipo en SVG o PNG de alta calidad (con las variaciones de color).
- Correo de contacto para derechos de las personas participantes.
- Fecha estimada de aprobación del título (define la fecha de borrado).
- Ilustraciones/stickers en archivo individual (hoy solo están en una lámina del PDF).
- Confirmar el texto legal (los borradores no son asesoría jurídica).
