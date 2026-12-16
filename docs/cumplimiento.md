# Registro de cumplimiento

> Documento de trabajo, **no es asesoría jurídica**. Los textos finales los aprueba Katalina Sandoval Garrido. Base: [09-privacidad-y-cumplimiento](09-privacidad-y-cumplimiento.md) y [08-seguridad](08-seguridad.md).

## 1. Responsable y contacto
- Responsable: Katalina Sandoval Garrido, estudiante de Diseño Gráfico, Santo Tomás.
- Contacto para derechos y consultas: `katasandovalgarrido@gmail.com` (pendiente de confirmar que está activo y revisado).

## 2. Inventario de datos
Fuente: [09 §2](09-privacidad-y-cumplimiento.md#2-inventario-de-datos).

| Dato | Para qué | Dónde | Quién accede | Cuándo se borra |
|------|----------|-------|--------------|-----------------|
| Respuestas escritas | Análisis del proyecto | Supabase (Postgres, tabla `submissions`) | Katalina | Aprobación del título + 6 meses |
| Audios de voz | Análisis del proyecto | Supabase Storage (bucket privado `audios`) | Katalina | Aprobación del título + 6 meses |
| Apodo (opcional) | Referirse a la pareja | Postgres | Katalina | Ídem |
| Rango de edad | Segmentar resultados | Postgres | Katalina | Ídem |
| Versión de consentimiento y fecha | Prueba del consentimiento | Postgres (`consent_version`, `consent_at`) | Katalina | Ídem |
| Código de envío | Atender solicitudes de borrado | Postgres | Katalina | Ídem |
| Hash de IP con sal | Anti-spam | Tabla de límites con expiración | Sistema | Horas o días |
| Borrador de respuestas | Que no se pierda lo escrito | `localStorage` del dispositivo | La propia persona | Al enviar o al limpiar el navegador |
| Cookie de sesión de admin | Acceso de Katalina | Navegador de Katalina | Katalina | 8 h como máximo |

No se recogen nombre, RUT, correo, teléfono, dirección, ubicación ni datos de menores. No hay analítica ni publicidad.

## 3. Fecha de borrado
- Regla: **aprobación del título + 6 meses**.
- Fecha de aprobación del título: **[fecha de aprobación del título]** (pendiente: la define Katalina).
- Fecha de borrado resultante: **[fecha de aprobación del título] + 6 meses** (se registra en la sección 6 al confirmar).

## 4. Procedimiento de borrado

### 4.1 Borrado del conjunto (corte)
Script: `scripts/retencion.ts`. Recibe la fecha de corte (AAAA-MM-DD, medianoche UTC) y borra envíos, filas de audio y objetos de `final/` y `pending/` creados antes de esa fecha.
1. Simulación (no borra nada): `npx vite-node -c scripts/vite-retencion.config.mjs scripts/retencion.ts AAAA-MM-DD`
2. Revisar los conteos que imprime.
3. Borrado real: el mismo comando con `--confirmar`.
4. Anotar en la sección 6: fecha, conteos y resultado. No pegar ids, códigos ni rutas.

El script no escribe archivos locales. Los objetos sin fecha no se borran solos: se cuentan para revisión.

### 4.2 Borrado individual por código
1. La persona entrega su código de envío (se muestra al terminar la encuesta).
2. Simulación: `npx vite-node -c scripts/vite-retencion.config.mjs scripts/retencion.ts --codigo CODIGO`
3. Borrado: el mismo comando con `--confirmar`. Se borran el envío, sus filas de audio y sus objetos.
4. Si hay contacto, confirmar por correo. Anotar la solicitud en la sección 5 sin el código.

## 5. Solicitudes de derechos recibidas

| Fecha | Tipo (acceso, rectificación, supresión, oposición, portabilidad) | Respuesta enviada | Observaciones |
|-------|------------------------------------------------------------------|-------------------|---------------|
|       |                                                                  |                   |               |

## 6. Acta de borrados
| Fecha de ejecución | Corte o código | Modo (simulación o confirmado) | Envíos | Filas de audio | Objetos | Responsable |
|--------------------|----------------|--------------------------------|--------|----------------|---------|-------------|
|                    |                |                                |        |                |         |             |

## 7. Versiones de textos legales
| Documento | Versión | Fecha | Aprobado por Katalina |
|-----------|---------|-------|-----------------------|
| Texto de consentimiento | Borrador | [fecha] | No |
| Política de privacidad | Borrador | [fecha] | No |
| Términos y condiciones | Borrador | [fecha] | No |
| Política de cookies | Borrador | [fecha] | No |

## 8. Incidentes
Fuente: [08-seguridad, plan ante incidentes (S-13)](08-seguridad.md#plan-ante-incidentes).
1. **Detectar**: aviso de Vercel o Supabase, comportamiento anómalo o reporte de una persona.
2. **Contener**: cambiar contraseña de admin y claves; activar el modo de mantenimiento para deshabilitar la subida; revocar URLs firmadas.
3. **Evaluar**: qué datos, cuántas personas y desde cuándo, con los registros de Supabase y Vercel.
4. **Notificar**: a las personas afectadas y, si corresponde, a la autoridad y al docente guía.
5. **Corregir y documentar** aquí, en la sección 9.

Registro de incidentes: ninguno a la fecha.

## 9. Lista de incidentes resueltos
| Fecha | Descripción breve | Acciones | Estado |
|-------|-------------------|----------|--------|
|       |                   |          |        |

## 10. Checklist de cumplimiento
Fuente: [09 §9](09-privacidad-y-cumplimiento.md#9-checklist-de-cumplimiento-se-completa-en-la-fase-7).

| Ítem | Estado | Motivo o evidencia |
|------|--------|--------------------|
| Consentimiento con dos casillas sin premarcar y enlaces a política y términos | Hecho (código) | Casillas inician en `false` (`Portada.tsx`). Falta prueba en navegador real. |
| Versión y fecha de consentimiento guardadas por envío | Hecho (código) | Columnas `consent_version` y `consent_at` en `001_tablas.sql`. |
| Política de privacidad publicada con responsable, finalidad, plazo y derechos | Pendiente | Página `/privacidad` existe, pero el texto es borrador y tiene campos `[fecha]`, `[región]`. Lo aprueba Katalina. |
| Términos y condiciones publicados | Pendiente | Página `/terminos` existe; texto borrador pendiente de aprobación. |
| Política de cookies y almacenamiento publicada (solo técnico) | Pendiente | Página `/cookies` existe; texto borrador pendiente de aprobación. |
| Correo de contacto activo y revisado | Pendiente | Requiere que Katalina confirme la bandeja. |
| Procedimiento probado de búsqueda y borrado por código | Parcial | Probado con almacén falso (`retencion-servicio.test.ts`, `ejecutarCodigo`). Falta prueba contra base de desarrollo. |
| Script de retención probado y fecha de borrado registrada | Parcial | Probado con almacén falso. Fecha pendiente: depende de la aprobación del título. Nunca ejecutado contra el proyecto real. |
| Declaración de transferencia internacional incluida | Hecho (texto) | Política de privacidad indica que los servidores pueden estar fuera de Chile. Región de Supabase `[región]` pendiente de completar. |
| Bucket privado y RLS verificados con prueba negativa | Pendiente | Migraciones 002 y 003 definen RLS y bucket privado. Las pruebas en `tests/db/` necesitan credenciales de desarrollo (fase 8). |
| 2FA activado en GitHub, Vercel y Supabase | Pendiente | Requiere la cuenta de Katalina. No se verifica desde el repositorio. |
| `docs/cumplimiento.md` con inventario, retención e incidentes | Hecho | Este documento. |
| Katalina revisó y aprobó los textos finales | Pendiente | Decisión de Katalina. |
| Docente guía informado del tratamiento de voz (recomendado) | Pendiente | Recomendado, no obligatorio. Lo hace Katalina. |
