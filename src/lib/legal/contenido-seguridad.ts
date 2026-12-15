// Resumen público de seguridad (basado en docs/08-seguridad.md). Deliberadamente genérico:
// no describe controles internos, umbrales ni configuraciones que ayuden a un atacante.
export const CONTENIDO_SEGURIDAD = `# Seguridad · RESUMEN PÚBLICO v0.1

> Resumen público de las medidas de seguridad de esta encuesta.
> Versión: \`seguridad-v0.1\` · Vigente desde: \`[fecha]\`

## Cómo protegemos tus respuestas
- **Acceso restringido.** Las respuestas y los audios solo los puede revisar la responsable del proyecto, con autenticación.
- **Audios privados.** Los audios se guardan en un almacenamiento privado, sin enlaces públicos.
- **Conexión cifrada.** La encuesta se entrega solo por HTTPS.
- **Datos mínimos.** Solo se piden los datos necesarios para el análisis; detalle en la [Política de privacidad](politica-de-privacidad.md).

## Protección frente a abusos
La encuesta incluye medidas contra envíos automatizados, spam y uso excesivo del servicio.

## Cuentas y dependencias
Las cuentas de los proveedores usan autenticación de dos factores. Las dependencias del sitio se revisan con herramientas de seguridad antes de cada despliegue.

## Reportar una vulnerabilidad
Si encuentras una posible vulnerabilidad, escribe a kata.proyecto.t@gmail.com con una descripción y los pasos para reproducirla. Te pedimos divulgación responsable: no accedas a datos de otras personas, no alteres el servicio y espera un plazo razonable para corregirla antes de divulgarla. Las instrucciones completas están en el archivo SECURITY.md del repositorio.

## Incidentes
Si ocurriera un incidente que afecte tus datos, te avisaremos por el medio disponible y con la información necesaria.
`;
