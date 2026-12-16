# Cómo contribuir

Este proyecto es un trabajo académico. Las contribuciones son **solo por invitación y con consentimiento escrito** de Katalina Sandoval Garrido y David Nahuelcar Tecas. Un pull request sin invitación previa no será aceptado.

## Reglas
- Commits, pull requests y merges **siempre en español**.
- Máximo **150 líneas por archivo de código**; si se pasa, se divide. Solo la documentación puede superarlo.
- Antes de abrir un pull request, ejecuta y deja en verde:
  - `npm run typecheck`
  - `npm run lint`
  - `npm test`
  - `npm run build`
- Nunca subas `.env`, `.env.*` (excepto `.env.example`) ni la carpeta `assets-privados`.
- No agregues scripts de terceros ni trackers sin actualizar antes `docs/legal/politica-de-cookies.md` y pedir aprobación.
- No pidas datos que no se usen (correo, teléfono, apellidos, RUT).
- Sigue la línea gráfica y las reglas de `docs/05-reglas-de-oro.md` y `docs/07-diseno.md`.

## Seguridad
Las vulnerabilidades se reportan en privado, según [SECURITY.md](SECURITY.md).

## Conducta
Todas las personas que participan deben cumplir el [Código de conducta](CODE_OF_CONDUCT.md).
