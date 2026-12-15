# 02 · Requisitos

Prioridad: **M** = imprescindible, **D** = deseable. Cada requisito tiene un identificador para trazarlo en pruebas.

## Requisitos funcionales

| ID | Requisito | Prio |
|----|-----------|------|
| RF-01 | **Portada** que presenta SEMPI y a Katalina, el fin educativo y cómo se protegen las respuestas (texto en [legal/texto-de-consentimiento.md](legal/texto-de-consentimiento.md)). | M |
| RF-02 | **Consentimiento** antes de empezar: casilla "Acepto participar" (incluye uso de audios) y casilla "Soy mayor de 18 años", sin premarcar, con enlaces a privacidad y términos. Se guarda versión del texto y fecha. | M |
| RF-03 | **Elección de sección**: botones "¡Ya nos casamos!" y "¡Nos vamos a casar!"; cada uno lleva solo a sus preguntas. Deshabilitados hasta aceptar el consentimiento. | M |
| RF-04 | **Respuesta escrita**: cuadro de texto en cada pregunta abierta. | M |
| RF-05 | **Respuesta por voz**: ícono de micrófono junto a cada cuadro; graba desde el micrófono del dispositivo sin abrir archivos; permite detener, escuchar, volver a grabar y borrar antes de enviar. | M |
| RF-06 | **Preguntas cerradas**: rango de edad, casillas múltiples (8 piezas de papelería), escala 1–5, Sí/No. | M |
| RF-07 | **Sección condicional** "Si ya tienen su papelería" (preguntas 24–33 de la sección 2): aparece solo si P23 = Sí; si cambia a No, se descartan esas respuestas y audios. | M |
| RF-08 | **Respuestas separadas**: cada envío es un registro independiente con sus respuestas y audios; nunca se mezclan. | M |
| RF-09 | **Saltar preguntas**: toda pregunta es opcional. Nombre/apodo opcional. | M |
| RF-10 | **Formulario por pasos** (3–5 preguntas por paso) con barra de progreso, Atrás/Siguiente/Saltar. | M |
| RF-11 | **Autoguardado** del borrador en el dispositivo y opción "Continuar donde quedaste / Empezar de nuevo". | M |
| RF-12 | **Mensaje de cierre** de agradecimiento al enviar, con invitación a compartir y código de envío para pedir borrado. | M |
| RF-13 | **Panel de administración** (solo Katalina): lista con filtro por sección, detalle con respuestas y reproductor de audios, borrado de un envío, exportación a CSV. | M |
| RF-14 | **Respaldo sin micrófono**: si el navegador no soporta grabación o se deniega el permiso, la página sigue funcionando solo con texto y lo explica con amabilidad. | M |
| RF-15 | **Páginas legales** públicas: privacidad, términos, cookies/almacenamiento, seguridad. | M |
| RF-16 | **Ejercicio de derechos**: correo de contacto y código de envío; Katalina puede localizar y borrar un envío. | M |
| RF-17 | **Borrado programado**: procedimiento para eliminar todos los datos al cumplirse la retención (aprobación + 6 meses). | M |
| RF-19 | **Área privada de estadísticas** (`/admin/estadisticas`, solo Katalina, misma sesión que el panel): resumen de la encuesta con gráficos y cifras (ver detalle abajo). | M |
| RF-20 | Filtros del panel de estadísticas: sección, rango de fechas y rango de edad. Cifras calculadas en el servidor. | M |
| RF-21 | Exportar las estadísticas (CSV de agregados e imagen/PDF de los gráficos) para el informe del título. | D |
| RF-18 | Exportación de audios para análisis (descarga controlada desde el panel). | D |

### Detalle de RF-19: qué muestran las estadísticas
| Bloque | Contenido |
|--------|-----------|
| Resumen | Total de envíos, por sección, últimos 7 días, envíos con al menos un audio, minutos de audio totales |
| Evolución | Envíos por día/semana |
| Participantes | Distribución por rango de edad y por sección |
| Papelería (cerradas) | Piezas más elegidas (ranking de las 8), para ambas secciones |
| Conformidad | Escala 1–5: promedio y distribución (sección 1 P28 y sección 2 P33) |
| Papelería actual | % de "Sí/No" en P23 (sección 2) |
| Preferencias | Impresa/digital/ambas, aire libre/bajo techo (preguntas de opción) |
| Texto abierto | Frecuencia de palabras y frases (conteo simple, sin IA), con enlace a las respuestas originales |
| Voz vs texto | Proporción de respuestas por voz y por escrito por pregunta |
| Calidad de datos | Preguntas más saltadas y tasa de envíos completos |

Reglas: sin página pública; no mostrar un grupo con menos de 3 envíos al filtrar (evita identificar a una pareja) y aplicar **supresión complementaria**: si se oculta un grupo, tampoco se muestra un total que permita deducirlo por resta; cada gráfico lleva su cifra en texto y es accesible.

## Requisitos no funcionales

| ID | Requisito | Prio |
|----|-----------|------|
| RNF-01 | **Mobile-first**: diseñado primero para 375 px; objetivos táctiles ≥ 44 px (≥ 56 px en botones de sección). | M |
| RNF-02 | **Accesibilidad** WCAG 2.2 AA: contraste, foco visible, teclado, `aria-live` en la grabadora, `prefers-reduced-motion`. | M |
| RNF-03 | **Rendimiento**: LCP < 2,5 s en 4G; imágenes optimizadas; sin librerías pesadas; sin saltos de layout. | M |
| RNF-04 | **HTTPS** obligatorio (requisito del micrófono). | M |
| RNF-05 | **Compatibilidad**: Safari iOS 16+, Chrome Android, Chrome/Edge/Firefox/Safari escritorio. Formato de audio real guardado (`audio/webm`, `audio/mp4`, `audio/ogg`). | M |
| RNF-06 | **Seguridad**: ver [08-seguridad](08-seguridad.md). | M |
| RNF-07 | **Privacidad por diseño**: mínimo de datos, sin trackers, IP solo como hash temporal. | M |
| RNF-08 | **Idioma**: español de Chile, tono cercano, sin jerga técnica. | M |
| RNF-09 | **Capacidad**: decenas a pocos cientos de envíos; audio máx. 5 min y 10 MB cada uno. | M |
| RNF-10 | **Costo**: dentro de los planes gratuitos de Vercel y Supabase. | M |
| RNF-11 | **Mantenibilidad**: preguntas definidas en un solo archivo; textos legales versionados. | M |
| RNF-12 | **Trazabilidad**: cada requisito se verifica en [11-pruebas-y-despliegue](11-pruebas-y-despliegue.md). | M |

## Criterios de aceptación (resumen)
1. Dos recorridos completos de punta a punta, en celular y computador.
2. Grabar → detener → escuchar → regrabar → enviar funciona en iOS y Android.
3. Un envío produce 1 registro + N audios; dos envíos no se mezclan.
4. Sin sesión, `/admin` y cualquier URL de audio responden "no autorizado".
5. La condicional P23 aparece y desaparece correctamente.
6. Micrófono denegado: se puede terminar la encuesta escribiendo.
7. Todos los textos legales publicados y enlazados desde el pie y la casilla de consentimiento.
8. Auditoría de seguridad y de cumplimiento sin hallazgos críticos abiertos.

## Fuera de alcance (v1)
Transcripción automática, estadísticas públicas, multi-idioma, múltiples administradores, correo automático a participantes.
