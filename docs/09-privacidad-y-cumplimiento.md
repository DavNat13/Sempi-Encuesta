# 09 · Privacidad y cumplimiento

> Documento de trabajo, **no es asesoría jurídica**. Los textos finales los revisa Katalina (decisión acordada). Marco de referencia: Ley N° 19.628 sobre protección de la vida privada y Ley N° 21.719 (en vigencia desde el 1 de diciembre de 2026 según la revisión de seguridad); se recomienda verificar su aplicación a un proyecto académico antes de publicar.

## 1. Principios aplicados
Licitud y consentimiento, finalidad limitada (proyecto académico), minimización, exactitud, plazo de conservación limitado, seguridad, transparencia, y derechos de las personas.

## 2. Inventario de datos

| Dato | Para qué | Dónde | Quién accede | Cuándo se borra |
|------|----------|-------|--------------|-----------------|
| Respuestas escritas | Análisis del proyecto | Supabase (Postgres) | Katalina | Aprobación + 6 meses |
| Audios de voz | Análisis del proyecto | Supabase Storage (privado) | Katalina | Aprobación + 6 meses |
| Apodo (opcional) | Referirse a la pareja | Postgres | Katalina | Ídem |
| Rango de edad | Segmentar resultados | Postgres | Katalina | Ídem |
| Versión de consentimiento, fecha, mayoría de edad | Prueba del consentimiento | Postgres | Katalina | Ídem |
| Código de envío | Atender solicitudes de borrado | Postgres | Katalina | Ídem |
| Hash de IP con sal | Anti-spam | Memoria/tabla con expiración | Sistema | Horas/días |
| Borrador de respuestas | Que no se pierda lo escrito | `localStorage` del dispositivo | La propia persona | Al enviar o limpiar el navegador |
| Cookie de sesión de admin | Acceso de Katalina | Navegador de Katalina | Katalina | ≤ 8 h |

**No se recogen**: nombre y apellido, RUT, correo, teléfono, dirección, ubicación, datos de menores, ni se usan analítica ni publicidad.

Nota: la voz puede identificar a una persona; por eso se trata como dato personal y se dice "confidencial" y no "anónimo".

Las estadísticas son **agregados** calculados sobre estos mismos datos, dentro del área privada; no crean datos nuevos ni se publican. Al borrar un envío o al cumplirse la retención, las cifras se recalculan y desaparecen con ellos. Si Katalina usa gráficos o citas en su informe, deben ser agregados o citas que no identifiquen a nadie (ver política de privacidad, punto 5).

## 3. Base de licitud
Consentimiento libre, informado, específico y revocable: casilla sin premarcar "Acepto participar" (incluye audios) y casilla "Soy mayor de 18 años". Se guarda la versión del texto y la fecha.

## 4. Retención y borrado
- Plazo: hasta la **aprobación del título + 6 meses**.
- Borrado de todo el conjunto en esa fecha (script de retención, registrado en `docs/cumplimiento.md`).
- Borrado individual por solicitud: la persona entrega su código de envío; Katalina lo elimina desde el panel y confirma por correo si hay contacto.
- Respaldos: sin respaldos manuales fuera de Supabase; si se exportan CSV/audios para análisis, se guardan cifrados y se borran en la misma fecha.

## 5. Encargados y transferencia internacional
- **Vercel** (hosting) y **Supabase** (base de datos y archivos) tratan datos por cuenta de Katalina. Sus servidores pueden estar fuera de Chile. Se informa en la política de privacidad. Se elige la región de Supabase más cercana disponible y se documenta.
- Pendiente: revisar los términos de procesamiento de datos de ambos proveedores.

## 6. Derechos de las personas
Acceso, rectificación, supresión (borrado), oposición y portabilidad. Cómo ejercerlos: correo de contacto + código de envío mostrado al terminar. Respuesta en un plazo máximo definido en la política (propuesta: 15 días hábiles).

## 7. Menores
Encuesta solo para mayores de 18 años. Casilla obligatoria; el texto lo explica. No se recogen datos que identifiquen a menores. Se pide no mencionar datos de terceros ni de menores en los audios.

## 8. Transparencia
Páginas públicas enlazadas desde el pie y desde las casillas de consentimiento:
- [Política de privacidad](legal/politica-de-privacidad.md)
- [Términos y condiciones](legal/terminos-y-condiciones.md)
- [Política de cookies y almacenamiento](legal/politica-de-cookies.md)
- [Texto de consentimiento](legal/texto-de-consentimiento.md)
- Seguridad (`/seguridad` y `SECURITY.md`, a partir de [08-seguridad](08-seguridad.md))

Cada texto lleva **versión y fecha**; cuando cambie, se sube la versión y se registra cuál aceptó cada envío.

## 9. Checklist de cumplimiento (se completa en la fase 7)
- [ ] Consentimiento con dos casillas sin premarcar y enlaces a política y términos
- [ ] Versión y fecha de consentimiento guardadas por envío
- [ ] Política de privacidad publicada con responsable, finalidad, plazo y derechos
- [ ] Términos y condiciones publicados
- [ ] Política de cookies/almacenamiento publicada (solo almacenamiento técnico)
- [ ] Correo de contacto activo y revisado
- [ ] Procedimiento probado de búsqueda y borrado por código de envío
- [ ] Script de retención probado y fecha de borrado registrada
- [ ] Declaración de transferencia internacional incluida
- [ ] Bucket privado y RLS verificados con prueba negativa
- [ ] 2FA activado en GitHub, Vercel y Supabase
- [ ] `docs/cumplimiento.md` con inventario, retención e incidentes
- [ ] Katalina revisó y aprobó los textos finales
- [ ] Docente guía informado del tratamiento de voz (recomendado, no obligatorio)

## 10. Registro de cumplimiento (`docs/cumplimiento.md`, se crea en la fase 7)
Inventario, versiones de textos legales, solicitudes de derechos recibidas, incidentes, y acta del borrado final.
