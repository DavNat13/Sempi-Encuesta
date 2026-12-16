<div align="center">

<img src="public/logo-sempi.gif" alt="Sempi, estudio creativo" height="112">

# Encuesta SEMPI

**Proyecto de título SEMPI · Katalina Sandoval Garrido · Diseño Gráfico, Santo Tomás**

Encuesta web con respuestas escritas o con voz, confidenciales.

<a href="https://sempiencuesta-iota.vercel.app"><kbd>&nbsp;Ver el sitio en vivo&nbsp;</kbd></a>
&nbsp;
<a href="SECURITY.md"><kbd>&nbsp;Seguridad&nbsp;</kbd></a>
&nbsp;
<a href="CONTRIBUTING.md"><kbd>&nbsp;Contribuir&nbsp;</kbd></a>
&nbsp;
<a href="LICENSE"><kbd>&nbsp;Licencia&nbsp;</kbd></a>

</div>

<hr>

> La línea gráfica del proyecto (hoja de papelería, cinta adhesiva, sellos, sombra plana, paleta marino, azul, periwinkle, rosa, fucsia, lima y oliva, con Poppins y Broadley Script) está definida en `src/styles/tokens.css`, `src/styles/pie.css` y en `docs/07-diseno.md`. GitHub no permite cargar esas hojas de estilo en un README, por eso esta página usa solo HTML básico.

## Propósito

SEMPI es el proyecto de título de Katalina Sandoval Garrido (Diseño Gráfico, Santo Tomás). Esta encuesta recoge las respuestas de las personas participantes, que pueden escribir o grabar su voz. Las respuestas son confidenciales y solo las ve Katalina.

Sitio en vivo: <https://sempiencuesta-iota.vercel.app>

## Tecnologías

| Pieza | Uso |
| --- | --- |
| Next.js 15 (App Router) | Aplicación web y rutas de API |
| TypeScript | Código tipado |
| Tailwind CSS 4 | Estilos, con tokens propios en `src/styles/tokens.css` |
| Supabase | Base de datos Postgres y Storage privado para los audios |
| Vercel | Despliegue y tarea programada de limpieza |
| Cloudflare Turnstile | Verificación anti bots |
| Vitest y Playwright | Pruebas unitarias y de extremo a extremo |

## Funciones

- **Encuesta pública:** preguntas en español de Chile, con respuestas escritas o con voz. Los audios suben directo a un bucket privado con URL firmada de corta duración.
- **Área privada `/admin`:** acceso solo para Katalina, para revisar envíos y escuchar audios.
- **Estadísticas `/admin/estadisticas`:** datos agregados en el servidor, con un grupo mínimo de 3 envíos para no exponer a nadie. No existe una página pública de resultados.

## Cómo correrlo en local

Requiere Node 22 o superior.

```bash
npm ci
cp .env.example .env.local   # completa los valores; nunca subas .env.local
npm run dev
```

Luego abre <http://localhost:3000>. Las variables están explicadas dentro de `.env.example`.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación de producción |
| `npm run typecheck` | Revisión de tipos con `tsc --noEmit` |
| `npm run lint` | ESLint y revisión del máximo de 150 líneas por archivo de código |
| `npm test` | Pruebas unitarias con Vitest |
| `npm run test:e2e` | Pruebas de extremo a extremo con Playwright |

## Estructura del proyecto

| Carpeta | Contenido |
| --- | --- |
| `src/app/` | Páginas y rutas: portada, `encuesta`, `gracias`, `admin`, `api` y páginas legales |
| `src/components/` | Componentes de interfaz (portada, formulario, audio, admin, estadísticas, pie) |
| `src/lib/` | Lógica del servidor y del cliente: preguntas, validación, sesión, límites de uso, estadísticas |
| `src/styles/` | Tokens de diseño y hojas de estilo por pieza |
| `supabase/` | Migraciones y guía de la base de datos |
| `tests/` y `e2e/` | Pruebas de seguridad, de base de datos y de extremo a extremo |
| `scripts/` | Utilidades: revisión de líneas, contraste y retención |
| `docs/` | Documentación del proyecto, diseño, seguridad y borradores legales (`docs/legal/`) |
| `public/` | Logotipo y stickers |

## Seguridad

Las tablas tienen RLS activada sin políticas públicas, la clave `service role` solo se usa en módulos `server-only`, los audios nunca tienen URL pública y hay medidas contra inyección SQL, spam, bots y abuso. El detalle está en [`docs/08-seguridad.md`](docs/08-seguridad.md). Para reportar una vulnerabilidad lee [`SECURITY.md`](SECURITY.md).

## Contribuir

Las contribuciones son solo por invitación y con consentimiento escrito. Lee [`CONTRIBUTING.md`](CONTRIBUTING.md) y el [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Licencia

Todos los derechos reservados. Ver [`LICENSE`](LICENSE).

<hr>

<div align="center">

Proyecto de título SEMPI · Katalina Sandoval Garrido · Diseño Gráfico, Santo Tomás

</div>
