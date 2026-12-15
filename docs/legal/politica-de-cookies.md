# Política de cookies y almacenamiento — BORRADOR v0.1

> Borrador para revisión de Katalina; no es asesoría jurídica.
> Versión: `cookies-v0.1` · Vigente desde: `[fecha]`

## Resumen
Esta encuesta **no usa cookies de analítica, publicidad ni seguimiento**, y solo carga un script de terceros: el de Cloudflare Turnstile en el acceso de administración. Solo usa almacenamiento técnico necesario para que funcione, por lo que no se muestra un banner de cookies.

## Qué se guarda en tu dispositivo
| Nombre | Tipo | Para qué | Duración |
|--------|------|----------|----------|
| Borrador de respuestas (`sempi-draft-v…`) | `localStorage` | Que no pierdas lo que ya escribiste si recargas | Hasta que envíes, elijas "Empezar de nuevo" o limpies el navegador |
| Marca de sesión de envío | `sessionStorage` o cookie técnica | Identificar tu envío en curso | Hasta cerrar la pestaña o enviar |
| Sesión de administración | Cookie `httpOnly`, `Secure`, `SameSite=Strict` | Solo para la autora; no se crea si participas | ≤ 8 horas |

## Permiso de micrófono
El navegador te pide permiso para usar el micrófono solo cuando presionas el ícono de grabar. Puedes denegarlo y responder escribiendo. Los audios solo se envían cuando tú envías la encuesta.

## Cloudflare Turnstile
Solo se usa en el acceso de administración (`/admin`), no en la encuesta. Carga un script desde `challenges.cloudflare.com` para verificar que hay una persona. Cloudflare puede guardar cookies técnicas para ese desafío. No se usa para analítica.

## Cómo borrarlo
Limpia los datos del sitio en la configuración de tu navegador, o usa "Empezar de nuevo" en la encuesta.

## Cambios
Si algún día se agregara otro tipo de cookie, se actualizará esta política y se pedirá tu consentimiento antes.

## Notas para quien implemente
- Mantener la promesa: sin analítica de terceros ni fuentes cargadas desde servidores externos (servir Poppins y Broadley Script desde el propio sitio).
- **Turnstile (Cloudflare) está previsto desde el inicio** como protección anti bots: al implementarlo, declararlo aquí y en la política de privacidad (proveedor adicional, IP vista por Cloudflare) y ajustar la promesa "sin scripts de terceros" y la CSP.
