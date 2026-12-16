// Resumen público de seguridad (basado en docs/08-seguridad.md). Deliberadamente genérico:
// no describe controles internos, umbrales ni configuraciones que ayuden a un atacante.
export const CONTENIDO_SEGURIDAD = `# Seguridad · RESUMEN PÚBLICO v0.1

> Resumen público de las medidas de seguridad de esta encuesta.
> Versión: \`seguridad-v0.1\` · Vigente desde: \`[fecha]\`

## Cómo protegemos tus respuestas
- **Acceso restringido.** Las respuestas y los audios solo los puede revisar la responsable del proyecto, con autenticación.
- **Audios privados.** Los audios se guardan en un almacenamiento privado, sin enlaces públicos.
- **Conexión cifrada.** El sitio envía la cabecera HSTS, que obliga a usar HTTPS.
- **Datos mínimos.** Solo se piden los datos necesarios para el análisis; detalle en la [Política de privacidad](politica-de-privacidad.md).

## Protección frente a abusos
Contra envíos automatizados y spam, la portada de la encuesta usa una verificación de Cloudflare Turnstile para bloquear envíos automatizados. Además, la encuesta usa un campo trampa (honeypot), un tiempo mínimo de llenado y un límite de envíos por IP.

## Cuentas y dependencias
Las cuentas de los proveedores usan autenticación de dos factores (2FA). Las dependencias se revisan con npm audit antes de cada despliegue.

## Reportar una vulnerabilidad
Si encuentras una posible vulnerabilidad, escribe a katasandovalgarrido@gmail.com con una descripción y los pasos para reproducirla. Te pedimos divulgación responsable: no accedas a datos de otras personas, no alteres el servicio y espera un plazo razonable para corregirla antes de divulgarla. Las instrucciones completas están en el archivo SECURITY.md del repositorio.

## Incidentes
Si ocurriera un incidente que afecte tus datos, te avisaremos por el medio disponible y con la información necesaria.
`;
