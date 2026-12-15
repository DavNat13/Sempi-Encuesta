# Diseño · prototipos SEMPI (fase 3)

Maquetas estáticas (HTML + CSS + JS mínimo) de la encuesta y del área privada. No envían datos. Texto de la encuesta copiado de `docs/10-preguntas-de-la-encuesta.md` y `docs/legal/texto-de-consentimiento.md`.

## Cómo abrirlos
1. Los archivos pesados o con licencia pendiente **no están en el repositorio**. Crea `assets-privados/proto/` (ignorada por git) con:
   `poppins-latin-400-normal.woff2` y `poppins-latin-700-normal.woff2` (de `node_modules/@fontsource/poppins/files/` tras `npm i`), `broadley.otf` (copia de `assets-privados/Broadley Script DEMO.otf`), `papel.jpg` (textura reducida de la página 4 del PDF, ya en mosaico sin costuras), `pareja.jpg` y `colina.jpg` (fotos del PDF; derechos sin confirmar).
2. Desde la raíz del proyecto: `python -m http.server 8765` y abre `http://127.0.0.1:8765/design/prototipos/index.html`.
3. Para ver 375 px, reduce la ventana o usa el modo móvil del navegador.
Sin esos archivos las páginas siguen funcionando, solo con tipografía y fondos de respaldo.

## Decisiones de diseño
- **Papelería viva**: hojas de cuaderno con argollas, cintas adhesivas, sellos postales perforados, boletos, etiquetas con cifra y stickers recortados. Todo con borde marino de 2 px y sombra plana desplazada (nunca sombras difusas).
- **Un solo sistema de formas**: la hoja tiene esquinas irregulares (`--r-hoja`), los botones se hunden al pulsar, el progreso es una tira de sellos con número y marca (no solo color).
- **Broadley Script** solo en palabras sin `á é í ó ú ü ñ ¡ ¿ – —`: "Sempi", "Gracias", "Paso 3 de 5", "Resultados", "Errores". Los títulos con `¡` o tildes (p. ej. "¡Hola! Gracias por estar aquí.") van en Poppins Bold. Se verificó con un barrido de todas las clases `.script`.
- **Paso 3 de 5**: la sección 1 tiene 5 pasos reales; el brief decía "de 8", se usó el dato real.
- El emoji del micrófono del texto legal se reemplazó por un ícono de trazo propio (nada de emoji decorativo).

## Uso de los tokens
- Colores solo de `src/styles/tokens.css`. El fondo es `color-mix` de periwinkle al 16 % con blanco; los tintes de lima, rosa y periwinkle también salen de `color-mix` sobre los tokens.
- Tokens añadidos en `base.css`: `--borde`, `--sombra`, `--sombra-hoja`, `--r-hoja`, escala `--e1…--e7`, `--rebote`, familias `--f-cuerpo` y `--f-script`.
- Contraste: marino sobre fucsia solo en botones con texto en negrita de 19 px; azul y blanco sobre azul; oliva no se usó; blanco nunca sobre fucsia ni periwinkle. Fucsia solo como gráfico (barra "más frecuente", punto de grabación) y siempre con texto que lo nombra.

## Archivos
`base.css` (fuentes, tokens, foco), `iconos.css` (íconos de trazo como máscaras), `componentes.css` (hoja, cinta, botón, sello, progreso, campos), `grabadora.css`, `escala.css`, `paginas.css`, `admin.css`, `estadisticas.css`, `proto.js` (alterna estados). Todos ≤ 150 líneas. Stickers SVG propios en `prototipos/assets/stickers/`.

## Skills aplicadas
- `design-taste-frontend`: sin degradados ni tarjetas idénticas; una sola jugada memorable (el sello postal) y el resto en calma.
- `impeccable` y `frontend-design`: plan de tokens y formas antes de maquetar, revisión contra clichés (cabeceras en mayúsculas, numeración 01/02/03, acento en una palabra), foco propio y movimiento solo con propósito.
- `ui-ux-pro-max`: objetivos táctiles ≥ 44 px, etiquetas visibles, `aria-live`, estados de formulario, un solo botón principal por pantalla.
- `dataviz`: una idea por gráfico, una tinta (azul) para magnitud, valor escrito junto a cada barra, sin doble eje, grupos de menos de 3 envíos ocultos con texto. La paleta de marca no pasa la banda de luminosidad del validador (azul muy oscuro); se compensa con etiquetas directas, marcos y texto.

## Accesibilidad
Anillo de foco azul con borde blanco, `aria-live` en la grabadora, `role=progressbar` con valores, escala y casillas con `input` real operable con flechas y Espacio, `prefers-reduced-motion` anula animaciones, nada depende solo del color.

## Pendientes de assets
Archivos individuales de stickers (los SVG son redibujos propios, no los del PDF), logo SVG, fotos optimizadas y derechos, textura final, Broadley Script con licencia web y su ubicación en el repositorio (fase 4).

## Revisiones y estado de G3
- Ya se hicieron las revisiones de `ui-designer` y `accessibility-tester`. Cambios: skip link, foco movido en la grabadora, `role="alert"` en el error, lectura accesible de gráficos (tabla "Ver datos"), confirmación antes de descartar el paso 5, portada con fondo marino, micrófono grande con anillo de matasellos, lima solo para "listo/seleccionado", barras con azul/periwinkle/oliva, numeración de preguntas en Broadley, ingreso solo con contraseña y marcador de Cloudflare Turnstile, y supresión de totales que revelen grupos ocultos.
- **Pendiente**: verificación en navegador real (Safari, Firefox, dispositivos) y a 320 px con lector de pantalla. Solo se probó en el navegador integrado (Chromium).
- **G3 espera la aprobación de Katalina.**
- `@fontsource/poppins` (devDependency) es solo la fuente de los `.woff2` de Poppins; el sitio final los servirá desde el propio proyecto.
