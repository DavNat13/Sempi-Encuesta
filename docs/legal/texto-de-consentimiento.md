# Texto de portada y consentimiento — BORRADOR v0.1

> Borrador para revisión de Katalina. No es asesoría jurídica. Los campos entre `[corchetes]` se completan antes de publicar.
> Versión: `consent-v0.1` · Fecha: `[fecha de publicación]`

## Portada

**¡Hola! Gracias por estar aquí.**

Me llamo Katalina Sandoval Garrido y estudio Diseño Gráfico en Santo Tomás. Estoy desarrollando mi proyecto de título, SEMPI: un estudio creativo que diseña papelería e identidad visual personalizada para matrimonios y eventos, desde la invitación hasta la decoración.

Con esta encuesta quiero conocer cómo viven las parejas la organización de su matrimonio: dónde buscan ideas, qué les gusta, qué les ha costado y qué esperan de un servicio así. Responder toma alrededor de 10 a 15 minutos.

## Sobre tus respuestas
- Esta encuesta tiene **fines exclusivamente educativos**.
- Tus respuestas son **confidenciales**: solo yo las leeré y no se publicarán con tu nombre.
- Puedes responder **escribiendo o grabando tu voz** con el ícono del micrófono. Los audios son solo para mi análisis y no se mostrarán ni compartirán.
- Puedes **saltarte cualquier pregunta** que no quieras responder.

## Cómo cuidamos tus datos (resumen)
- Guardo tus respuestas y audios hasta la aprobación de mi título más 6 meses; después los borro.
- Mis proveedores técnicos (Vercel y Supabase) almacenan los datos por mí y sus servidores pueden estar fuera de Chile.
- Puedes pedirme ver o borrar tu envío en cualquier momento: `katasandovalgarrido@gmail.com`, indicando el código que verás al terminar.
- Detalles completos en la [Política de privacidad](politica-de-privacidad.md) y los [Términos y condiciones](terminos-y-condiciones.md).
- Por favor, **no menciones datos de otras personas** (nombres completos, teléfonos, etc.) ni de menores en tus respuestas o audios.

## Casillas (sin premarcar; ambas obligatorias para continuar)
[ ] **Acepto participar** en esta encuesta y que mis respuestas, incluidos los audios de mi voz, sean usadas para el proyecto de título descrito, según la [Política de privacidad](politica-de-privacidad.md) y los [Términos y condiciones](terminos-y-condiciones.md).

[ ] **Soy mayor de 18 años.**

*Puedes retirar tu consentimiento cuando quieras escribiendo a `katasandovalgarrido@gmail.com` con tu código de envío.*

## Elige tu sección
- **¡Ya nos casamos!** Para parejas que ya celebraron su matrimonio. No importa si fue hace meses o hace muchos años.
- **¡Nos vamos a casar!** Para parejas que están organizando su matrimonio o lo tienen en planes.

## Mensaje final
¡Gracias por tu tiempo! Tus respuestas me ayudan muchísimo a construir SEMPI. Si conoces a otra pareja que quiera participar, compártele esta encuesta.

**Tu código de envío es `[CÓDIGO]`.** Guárdalo: con él puedo encontrar y borrar tus respuestas si me lo pides.

## Notas para quien implemente
- Registrar por envío: `consent_version`, `consent_at`, `is_adult`.
- Nunca habilitar los botones de sección sin ambas casillas marcadas.
- Si cambia el texto, subir la versión.
