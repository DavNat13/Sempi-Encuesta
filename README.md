<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/banner-oscuro.svg">
  <img src="assets/readme/banner-claro.svg" alt="Encuesta SEMPI. Proyecto de título de Katalina Sandoval Garrido, Diseño Gráfico, Santo Tomás. Dos recorridos: ¡Ya nos casamos! y ¡Nos vamos a casar!." width="100%">
</picture>

Encuesta web con respuestas escritas o con voz, confidenciales.

<a href="https://sempiencuesta-iota.vercel.app">En vivo</a> ·
<a href="SECURITY.md">Seguridad</a> ·
<a href="CONTRIBUTING.md">Contribuir</a> ·
<a href="LICENSE">Licencia</a> ·
<a href="CODE_OF_CONDUCT.md">Código de conducta</a>

</div>

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Qué es

SEMPI es el proyecto de título de Katalina Sandoval Garrido (Diseño Gráfico, Santo Tomás). Esta encuesta recoge las respuestas de las personas participantes, que pueden escribir o grabar su voz. Las respuestas son confidenciales y solo las ve Katalina.

| Dato | Detalle |
| --- | --- |
| Sitio en vivo | <https://sempiencuesta-iota.vercel.app> |
| Idioma | Español de Chile |
| Respuestas | Escritas o con voz |
| Visibilidad | Solo Katalina, en un área privada |

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Para quién

| Quién | Qué hace aquí |
| --- | --- |
| Personas participantes | Responden la encuesta pública, escribiendo o grabando su voz |
| Katalina Sandoval Garrido | Revisa envíos, escucha audios y consulta estadísticas en `/admin` |
| Equipo de desarrollo | Mantiene el código por invitación y con consentimiento escrito |

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Cómo funciona

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/tarjeta-funciones-oscuro.svg">
  <img src="assets/readme/tarjeta-funciones.svg" alt="Tarjeta de funciones: Recorridos con preguntas en español de Chile según las respuestas de cada persona; Audios que suben directo a un bucket privado con URL firmada de corta duración, nunca con URL pública; Panel privado en /admin, solo para Katalina, para revisar envíos y escuchar audios; Estadísticas en /admin/estadisticas, agregadas en el servidor con mínimo de 3 envíos por grupo; Resultados públicos: no existen." width="100%">
</picture>

</div>

- **Recorridos:** preguntas en español de Chile, según las respuestas de cada persona.
- **Audios:** suben directo a un bucket privado con URL firmada de corta duración; nunca hay URL pública.
- **Panel privado:** `/admin`, solo para Katalina.
- **Estadísticas:** `/admin/estadisticas`, agregadas en el servidor con mínimo de 3 envíos por grupo.
- **Resultados públicos:** no existen.

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Tecnologías

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/tarjeta-stack-oscuro.svg">
  <img src="assets/readme/tarjeta-stack.svg" alt="Tarjeta de tecnologías: Next.js 15 (App Router) para la aplicación web y rutas de API; TypeScript para código tipado; Tailwind CSS 4 con tokens propios en src/styles/tokens.css; Supabase con Postgres y Storage privado para los audios; Vercel para despliegue y tarea programada de limpieza; Cloudflare Turnstile como verificación anti bots; Vitest y Playwright para pruebas unitarias y de extremo a extremo." width="100%">
</picture>

</div>

Next.js 15 (App Router), TypeScript, Tailwind CSS 4, Supabase, Vercel, Cloudflare Turnstile, Vitest y Playwright.

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Cómo correrlo en local

Requiere Node 22 o superior.

```bash
npm ci
cp .env.example .env.local   # completa los valores; nunca subas .env.local
npm run dev
```

Luego abre <http://localhost:3000>. Las variables están explicadas dentro de `.env.example`.

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Revisión de tipos con `tsc --noEmit` |
| `npm run lint` | ESLint y revisión del máximo de 150 líneas por archivo de código |
| `npm test` | Pruebas unitarias con Vitest |
| `npm run test:e2e` | Pruebas de extremo a extremo con Playwright |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación de producción |

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Estructura de carpetas

| Carpeta | Contenido |
| --- | --- |
| `src/app/` | Páginas y rutas: portada, `encuesta`, `gracias`, `admin`, `api` y páginas legales |
| `src/components/` | Componentes de interfaz (portada, formulario, audio, admin, estadísticas, pie) |
| `src/lib/` | Lógica: preguntas, validación, sesión, límites de uso, estadísticas |
| `src/config/` | Cabeceras de seguridad y política CSP |
| `src/styles/` | Tokens de diseño y hojas de estilo por pieza |
| `supabase/` | Migraciones y guía de la base de datos |
| `tests/` y `e2e/` | Pruebas de seguridad, de base de datos y de extremo a extremo |
| `scripts/` | Utilidades: revisión de líneas, contraste y retención |
| `docs/` | Documentación, diseño, seguridad y borradores legales (`docs/legal/`) |
| `design/` y `public/` | Stickers y logotipo |
| `assets/readme/` | Imágenes SVG de este README |

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Enlaces rápidos

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/tarjeta-enlaces-oscuro.svg">
  <img src="assets/readme/tarjeta-enlaces.svg" alt="Tarjeta de enlaces rápidos: En vivo, Seguridad, Contribuir, Licencia y Código de conducta. Los enlaces en texto están justo debajo." width="100%">
</picture>

</div>

[En vivo](https://sempiencuesta-iota.vercel.app) · [Seguridad](SECURITY.md) · [Contribuir](CONTRIBUTING.md) · [Licencia](LICENSE) · [Código de conducta](CODE_OF_CONDUCT.md)

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Seguridad

Las tablas tienen RLS activada sin políticas públicas, la clave `service role` solo se usa en módulos `server-only`, los audios nunca tienen URL pública y hay medidas contra inyección SQL, spam, bots y abuso. El detalle está en [`docs/08-seguridad.md`](docs/08-seguridad.md). Para reportar una vulnerabilidad lee [`SECURITY.md`](SECURITY.md).

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Contribuir

Las contribuciones son solo por invitación y con consentimiento escrito. Lee [`CONTRIBUTING.md`](CONTRIBUTING.md) y el [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

<img align="center" src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

## Licencia

Todos los derechos reservados. El uso solo es posible con el consentimiento de Katalina Sandoval Garrido y David Nahuelcar Tecas. Ver [`LICENSE`](LICENSE).

<div align="center">

Proyecto de título SEMPI · Katalina Sandoval Garrido · Diseño Gráfico, Santo Tomás

</div>
