<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/banner-oscuro.svg">
  <img src="assets/readme/banner-claro.svg" alt="Encuesta SEMPI. Proyecto de título de Katalina Sandoval Garrido, Diseño Gráfico, Santo Tomás. Dos recorridos: ¡Ya nos casamos! y ¡Nos vamos a casar!." width="100%">
</picture>

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<img src="assets/readme/tarjeta-que-es.svg" alt="Tarjeta Qué es: SEMPI es el proyecto de título de Katalina Sandoval Garrido, de Diseño Gráfico en Santo Tomás. Esta encuesta recoge las respuestas de las personas participantes, que pueden escribir o grabar su voz. Las respuestas son confidenciales y solo las ve Katalina. Sitio en vivo: https://sempiencuesta-iota.vercel.app. Idioma: español de Chile. Respuestas: escritas o con voz. Visibilidad: solo Katalina, en un área privada." width="100%">

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<img src="assets/readme/tarjeta-para-quien.svg" alt="Tarjeta Para quién: las personas participantes responden la encuesta pública, escribiendo o grabando su voz. Katalina Sandoval Garrido revisa envíos, escucha audios y consulta estadísticas en /admin. El equipo de desarrollo mantiene el código por invitación y con consentimiento escrito." width="100%">

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/tarjeta-funciones-oscuro.svg">
  <img src="assets/readme/tarjeta-funciones.svg" alt="Tarjeta de funciones: Recorridos con preguntas en español de Chile según las respuestas de cada persona; Audios que suben directo a un bucket privado con URL firmada de corta duración, nunca con URL pública; Panel privado en /admin, solo para Katalina, para revisar envíos y escuchar audios; Estadísticas en /admin/estadisticas, agregadas en el servidor con mínimo de 3 envíos por grupo; Resultados públicos: no existen." width="100%">
</picture>

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/tarjeta-stack-oscuro.svg">
  <img src="assets/readme/tarjeta-stack.svg" alt="Tarjeta de tecnologías: Next.js 15 (App Router) para la aplicación web y rutas de API; TypeScript para código tipado; Tailwind CSS 4 con tokens propios en src/styles/tokens.css; Supabase con Postgres y Storage privado para los audios; Vercel para despliegue y tarea programada de limpieza; Cloudflare Turnstile como verificación anti bots; Vitest y Playwright para pruebas unitarias y de extremo a extremo." width="100%">
</picture>

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<a href="https://sempiencuesta-iota.vercel.app"><img src="assets/readme/tarjeta-en-vivo.svg" alt="Tarjeta En vivo y enlaces. Sitio en vivo: https://sempiencuesta-iota.vercel.app. Seguridad: SECURITY.md. Contribuir: CONTRIBUTING.md. Licencia: LICENSE. Código de conducta: CODE_OF_CONDUCT.md. Los botones de abajo llevan a cada uno." width="100%"></a>

<p align="center">
  <a href="https://sempiencuesta-iota.vercel.app"><img src="assets/readme/boton-en-vivo.svg" alt="Abrir la encuesta en vivo" height="48"></a>
  <a href="SECURITY.md"><img src="assets/readme/boton-seguridad.svg" alt="Ir a SECURITY.md" height="48"></a>
  <a href="CONTRIBUTING.md"><img src="assets/readme/boton-contribuir.svg" alt="Ir a CONTRIBUTING.md" height="48"></a>
  <a href="LICENSE"><img src="assets/readme/boton-licencia.svg" alt="Ir a LICENSE" height="48"></a>
  <a href="CODE_OF_CONDUCT.md"><img src="assets/readme/boton-conducta.svg" alt="Ir a CODE_OF_CONDUCT.md" height="48"></a>
</p>

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<img src="assets/readme/tarjeta-instalacion.svg" alt="Tarjeta de instalación local. Requiere Node 22 o superior. Comandos: npm ci; cp .env.example .env.local (completa los valores y nunca subas .env.local); npm run dev. Luego abre http://localhost:3000. Las variables están explicadas dentro de .env.example." width="100%">

<img src="assets/readme/tarjeta-verificacion.svg" alt="Tarjeta de verificación. Comandos: npm run typecheck; npm run lint; npm test; npm run build." width="100%">

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<img src="assets/readme/tarjeta-scripts.svg" alt="Tarjeta de scripts. npm run dev: servidor de desarrollo. npm run typecheck: revisión de tipos con tsc --noEmit. npm run lint: ESLint y revisión del máximo de 150 líneas por archivo de código. npm test: pruebas unitarias con Vitest. npm run test:e2e: pruebas de extremo a extremo con Playwright. npm run build: compilación de producción. npm run start: sirve la compilación de producción." width="100%">

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<img src="assets/readme/tarjeta-estructura.svg" alt="Tarjeta de estructura de carpetas. src/app/: páginas y rutas (portada, encuesta, gracias, admin, api y páginas legales). src/components/: componentes de interfaz (portada, formulario, audio, admin, estadísticas, pie). src/lib/: lógica de preguntas, validación, sesión, límites de uso y estadísticas. src/config/: cabeceras de seguridad y política CSP. src/styles/: tokens de diseño y hojas de estilo por pieza. supabase/: migraciones y guía de la base de datos. tests/ y e2e/: pruebas de seguridad, de base de datos y de extremo a extremo. scripts/: revisión de líneas, contraste y retención. docs/: documentación, diseño, seguridad y borradores legales en docs/legal/. design/ y public/: stickers y logotipo. assets/readme/: imágenes SVG de este README." width="100%">

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<a href="SECURITY.md"><img src="assets/readme/tarjeta-seguridad.svg" alt="Tarjeta de seguridad. Las tablas tienen RLS activada sin políticas públicas. La clave service role solo se usa en módulos server-only. Los audios nunca tienen URL pública. Hay medidas contra inyección SQL, spam, bots y abuso. El detalle está en docs/08-seguridad.md. Para reportar una vulnerabilidad lee SECURITY.md." width="100%"></a>

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<a href="CONTRIBUTING.md"><img src="assets/readme/tarjeta-contribuir.svg" alt="Tarjeta Contribuir: las contribuciones son solo por invitación y con consentimiento escrito. Lee CONTRIBUTING.md y CODE_OF_CONDUCT.md." width="100%"></a>

<img src="assets/readme/separador.svg" alt="Separador de sección" width="100%">

<a href="LICENSE"><img src="assets/readme/tarjeta-licencia.svg" alt="Tarjeta Licencia: todos los derechos reservados. El uso solo es posible con el consentimiento previo y por escrito de Katalina Sandoval Garrido y David Nahuelcar Tecas. Ver el archivo LICENSE." width="100%"></a>
