# 01 · Visión y alcance

## Contexto
Katalina estudia Diseño Gráfico en Santo Tomás. Su proyecto de título, **SEMPI**, es un estudio creativo de branding y papelería personalizada para matrimonios y eventos (de la invitación a la decoración). Para fundamentarlo necesita conocer, de primera mano, cómo viven las parejas la búsqueda y contratación de papelería.

## Problema
Las encuestas tradicionales (Google Forms) solo permiten responder por escrito. Las respuestas salen cortas y pierden detalle, sobre todo al hablar de experiencias, gustos y frustraciones. Además no graban audio dentro del formulario.

## Propuesta
Una **página web propia** de encuesta, simple y cercana, con dos recorridos:
- **¡Ya nos casamos!** para parejas que ya celebraron su matrimonio.
- **¡Nos vamos a casar!** para parejas que lo están organizando o lo tienen en planes.

Cada pregunta abierta se responde **escribiendo o grabando la voz** directamente en la página, sin subir archivos.

## Objetivo
Obtener respuestas más completas y honestas, para identificar necesidades, frustraciones y oportunidades reales para SEMPI, protegiendo la privacidad de quienes participan.

## Metas
1. Que una pareja complete la encuesta en 10–15 minutos desde el celular.
2. Que responder con voz sea tan fácil como escribir (grabar, detener, escuchar, regrabar).
3. Que cada envío quede como un registro independiente con todas sus respuestas y audios juntos.
4. Que solo Katalina pueda ver respuestas y escuchar audios.
4b. Que la web tenga **dos áreas**: la **encuesta pública** que responde la gente y un **área privada de estadísticas** solo para Katalina, para entender los resultados de un vistazo.
5. Que la página se sienta parte de SEMPI (línea gráfica propia), no una plantilla.
6. Que todo lo legal y de seguridad esté en orden antes de compartir el enlace.

## No metas
- Página de resultados **pública** (las estadísticas existen, pero solo en el área privada de Katalina).
- Cuentas de usuario para quienes responden.
- Analítica de terceros, publicidad, cookies de seguimiento.
- Tienda, cotizador o venta de servicios (SEMPI es el proyecto, no esta web).
- Transcripción automática de audios (posible mejora futura, fuera del alcance).

## Anti-metas (si pasa esto, fracasamos aunque "funcione")
- Un audio o respuesta accesible por una URL pública.
- Respuestas de una pareja mezcladas con las de otra.
- Pedir datos que contradigan la promesa de confidencialidad.
- Una interfaz que se vea genérica o "hecha por plantilla".
- Publicar sin textos de privacidad, términos y consentimiento revisados.

## Usuarios
| Persona | Qué necesita |
|---------|--------------|
| Pareja que responde (18+) | Entender rápido de qué va, saber qué pasa con su voz, responder cómodamente en el celular, poder saltarse preguntas |
| Katalina (autora, única administradora) | Ver cada envío completo, escuchar audios, exportar para analizar, borrar un envío cuando se pida |

## Criterios de éxito
- Una persona completa ambos recorridos de prueba sin ayuda, en iPhone y Android.
- Cero accesos a datos sin sesión de administración (prueba negativa).
- Todos los documentos de [privacidad](09-privacidad-y-cumplimiento.md) y [legal](legal/) publicados y enlazados.
- Katalina usa los datos reales para su proyecto de título.

## Riesgos principales
| Riesgo | Impacto | Respuesta |
|--------|---------|-----------|
| Audio no funciona en iOS Safari o en navegadores internos (Instagram/WhatsApp) | Se pierde el atractivo central | Detección de soporte, respaldo solo texto, pruebas en dispositivos reales |
| Filtración de audios | Daño a personas y al proyecto | Bucket privado, URLs firmadas cortas, RLS, revisión de seguridad |
| Spam o abuso de la subida de archivos | Costos y datos basura | Límites, honeypot, límite por IP con hash, tope diario |
| Texto legal insuficiente | Problema ante docente o participantes | Borradores completos + revisión de Katalina + [checklist](09-privacidad-y-cumplimiento.md) |
| Falta la fuente Broadley Script | Diseño incompleto | Pedirla antes de la fase de diseño; alternativa solo temporal y avisada |
| Pocas respuestas | Proyecto con datos escasos | Mensaje final para compartir, formulario corto y amable |
