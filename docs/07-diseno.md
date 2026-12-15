# 07 · Diseño

Fuente: `archivos sempi kata.pdf`. El diseño es **propio de SEMPI**: nada de plantillas, ni componentes por defecto, ni estética genérica.

## 1. Principios
1. **Papelería viva**: la página se siente como un cuaderno, una invitación o una libreta de apuntes, no como un formulario corporativo.
2. **Cálido y cercano**: como conversar con Kata. Frases cortas, segunda persona informal-respetuosa ("tú").
3. **Pensado en el celular**: una cosa a la vez, pulgares cómodos.
4. **La voz es protagonista**: la grabadora es un elemento de diseño, no un botón escondido.
5. **Decorar sin estorbar**: stickers en márgenes y pausas, nunca sobre lo que se lee o se toca.

## 2. Logotipo
- Logo: "Sempi" en script con el subtítulo "Estudio creativo." en Poppins Bold.
- Variaciones de color sobre círculos: rosa claro, lima, periwinkle, blanco con borde, fucsia, oliva, azul y negro.
- Uso en la web: cabecera pequeña y pie; versión sobre fondo coloreado en la portada.
- **Pendiente**: archivo vectorial (SVG) y reglas de espacio libre.

## 3. Paleta
Colores de marca (del PDF) más el azul marino del logo (muestreado del PDF).

| Nombre | Hex | Rol |
|--------|-----|-----|
| Marino | `#222752` | Texto principal y logo |
| Azul | `#022BC1` | Acento fuerte, botón de sección 2, enlaces |
| Periwinkle | `#879AFF` | Acentos suaves, bordes activos |
| Rosa | `#FFBCD0` | Fondos cálidos |
| Fucsia | `#FA4078` | Acciones principales, énfasis gráfico |
| Lima | `#E7F6A2` | Fondos de apoyo, resaltados |
| Oliva | `#637600` | Títulos de apoyo, texto grande |
| Papel | `#FFFFFF` + textura | Superficie de lectura |

### Combinaciones de texto aprobadas (contraste WCAG AA)
Verificado con `scripts/contraste.py` (luminancia relativa WCAG) el 2026-12-15, con el marino exacto. Mínimos: 4,5 texto normal, 3,0 texto grande.

| Texto | Fondo | Uso permitido |
|-------|-------|---------------|
| Azul `#022BC1` | Blanco, lima, rosa | Texto principal y enlaces |
| Marino `#222752` | Blanco, lima, rosa, periwinkle | Texto normal (14,19 / 12,23 / 9,02 / 5,47) |
| Marino `#222752` | Fucsia | **Solo texto grande** (4,10): botones fucsia con texto en negrita ≥ 18,66 px |
| Oliva `#637600` | Blanco | Texto normal |
| Oliva `#637600` | Lima, rosa | Solo texto grande (4,39 / 3,24; ≥ 24 px, o ≥ 18,66 px en negrita) |
| Fucsia `#FA4078` | Blanco | Solo elementos gráficos o texto grande |
| Blanco | Azul `#022BC1`, marino | Texto sobre fondos oscuros |
| **Prohibido** | Blanco sobre fucsia (3,46), blanco sobre periwinkle (2,59) | No pasan AA en texto normal; periwinkle tampoco en texto grande |

Los textos largos y de ayuda siempre van sobre **tarjeta sólida**, nunca directamente sobre la textura.

## 4. Tipografía
| Fuente | Uso | Notas |
|--------|-----|-------|
| **Poppins Regular** | Texto general | Se sirve desde el propio sitio (`next/font`), sin pedir a Google en cada visita |
| **Poppins Bold** | Títulos y destacados | |
| **Broadley Script** | **Solo** títulos y decoración | Nunca en párrafos, etiquetas de campos ni botones. **Pendiente: archivo con licencia web** |

### Estado de Broadley Script (revisado el 2026-12-15)
El archivo recibido es **"Broadley Script DEMO"** (Letterhend Studio, © 2021, versión 1.001, 101 glifos). Hallazgos:
- **Licencia** (página https://www.letterhend.com/licenses/, 7 niveles de pago; no existe un nivel gratuito ni DEMO): incrustar la fuente con `@font-face` figura expresamente solo en **Extended** y en **Webfont/E-Pub** (1 sitio, 100.000 visitas/mes). **Standard** no menciona sitios web. Uso académico, atribución y redistribución no se tratan en esa página (pueden estar en los PDF de términos). **No sabemos qué licencia declara el archivo DEMO**: revisar su ficha en dafont y leer el PDF de Webfont/E-Pub antes de publicar.
- **Faltan letras del español**: no tiene `á é í ó ú ü ñ Á É Í Ó Ú Ñ ¡ ¿ – —`. Sí tiene letras sin tilde, números y `! ? . , : ; ( ) " '`. Es un problema real: "¡Ya nos casamos!" y "¡Nos vamos a casar!" llevan `¡`.
- **Regla provisional**: Broadley solo para palabras sin tilde ni ñ ni signos de apertura (por ejemplo la marca "Sempi", "Gracias", números de paso), o se usa la versión completa con licencia, que probablemente sí los incluya. Los títulos con `¡`, tildes o `ñ` van en Poppins Bold hasta tener la versión completa.
- **Repositorio**: el archivo **no se sube a GitHub** (licencia incierta) y queda en `assets-privados/` ignorado por git.
- **Decisión de Katalina (2026-12-15): se usa la fuente DEMO tal como está.** Katalina asume el riesgo de licencia; no se compra otra por ahora. Consecuencias de diseño:
  - Broadley **nunca** muestra `á é í ó ú ü ñ ¡ ¿ – —`; esos textos van en Poppins Bold.
  - Ningún texto con Broadley se escribe sin pasar por un chequeo automático de caracteres (`questions.ts` y componentes): si aparece un carácter ausente, la prueba falla.
  - Los títulos en Broadley deben ser palabras o frases cortas sin tildes (marca "Sempi", "Gracias", "Hola", números de paso); ver lista en el sistema de diseño (fase 3).
  - Para que Vercel la sirva, el archivo debe estar en el repositorio: se decidirá en la fase 4 (repositorio privado recomendado, o `assets-privados/` + carga en el despliegue). Mientras tanto sigue ignorado por git.
  - Si más adelante se publica el enlace ampliamente o se cuestiona la licencia, se compra la Webfont/E-Pub y se reemplaza el archivo sin tocar el diseño.

Escala sugerida (móvil): cuerpo 17 px / interlineado 1,55; pregunta 20 px Bold; título de paso 28 px Broadley; portada 40 px Broadley. Textos nunca por debajo de 16 px en campos (evita zoom en iOS).

## 5. Imágenes, ilustraciones y textura
- **Fotos**: colina verde con cielo azul (paisaje) y manos de pareja tomadas con cielo y tul. Se usan en portada y pantallas de transición, optimizadas (WebP/AVIF), con `alt` descriptivo. **Pendiente**: confirmar derechos de uso.
- **Stickers** (lámina del PDF, pág. 4): anillo con diamante (oliva), flor (marino), sello postal con "1" (fucsia), bloc de espiral (periwinkle), destellos (marino), nota con cinta, ondas de matasellos (fucsia). **Pendiente**: archivos individuales; si no existen, se vectorizan/recortan.
- **Textura**: papel arrugado azul claro, sutil, de baja opacidad, solo como fondo de página.
- Reglas de stickers: `aria-hidden`, `alt=""`, `pointer-events:none`; máximo 1–2 por pantalla en móvil; en márgenes, esquinas y pantallas de transición; leves rotaciones y borde blanco "recortado" como en la lámina.

## 6. "Diseño no genérico": reglas concretas
Para que no parezca plantilla ni "diseño de IA":
- **Prohibido**: degradados morados, tarjetas idénticas en cuadrícula, sombras difusas por defecto, iconos genéricos de librería sin retocar, emoji como decoración principal, botones redondos azules de framework, tipografía del sistema por defecto, textos tipo "Bienvenido a nuestra plataforma".
- **Obligatorio**: tokens propios (colores, radios, bordes, sombras con desplazamiento plano tipo "sticker"), bordes definidos en marino, esquinas y ángulos con carácter (leves rotaciones), textura de papel, copy escrito para esta encuesta.
- **Formas**: tarjetas como hojas de cuaderno, etiquetas como cinta adhesiva, progreso como sello o línea de matasellos, escala 1–5 como sellos postales numerados.
- **Revisión**: cada pantalla pasa por `design-taste-frontend` e `impeccable`; si podría pertenecer a cualquier otra web, se rehace.

## 7. Componentes clave
| Componente | Detalles |
|------------|----------|
| **Portada** | Logo, título en Broadley, frase breve, tiempo estimado ("~10–15 min · puedes hablar o escribir"), consentimiento, dos botones de sección apilados (fucsia "¡Ya nos casamos!"; azul "¡Nos vamos a casar!"), ≥ 56 px, deshabilitados hasta aceptar y con texto que lo explica |
| **Paso del formulario** | Barra de progreso "Paso 3 de 8", 3–5 preguntas en tarjeta de papel, Atrás/Siguiente/Saltar ≥ 44 px |
| **Pregunta abierta** | Cuadro de texto + micrófono a su lado; contador discreto |
| **AudioRecorder** | Estados: reposo → permiso → grabando (cronómetro, punto pulsante, límite 5 min) → grabado (escuchar/regrabar/borrar) → subiendo → error. Texto además de color; `aria-live` |
| **Escala 1–5** | Sellos numerados, elegible con teclado |
| **Casillas de piezas** | 8 opciones, área táctil grande |
| **Gracias** | Mensaje final, código de envío, invitación a compartir, sticker |
| **Admin** | Sobrio y legible: lista, detalle, reproductor; misma paleta pero priorizando claridad |
| **Estadísticas** | Se lee como un cuaderno de resultados: tarjetas de cifras tipo etiqueta, gráficos con colores de marca (marino, azul, fucsia, periwinkle, lima, oliva), una idea por gráfico, cifra en texto junto a cada gráfico, filtros arriba. Nada de dashboard genérico; se diseña con `dataviz` + `impeccable` y respeta contraste AA (no usar fucsia/lima como único portador de información) |

## 6b. Movimiento
Sutil y con propósito (transición entre pasos, pulso de grabación, sello al elegir). Respeta `prefers-reduced-motion`. Sin animaciones que retrasen responder.

## 8. Accesibilidad (WCAG 2.2 AA)
Contraste según la tabla, foco visible propio de la marca, navegación por teclado, etiquetas en todos los campos, `aria-live` para estados de grabación, objetivos táctiles ≥ 44 px, textos escalables, sin información solo por color, lenguaje claro.

## 9. Entregables de diseño (G3)
- Archivo de tokens (colores, tipografías, espaciado, radios, sombras).
- Prototipos de: portada, paso con pregunta abierta, grabadora (todos sus estados), escala 1–5, condicional, gracias, error de micrófono, admin.
- Lista de assets: logo SVG, stickers, fotos optimizadas, textura, fuentes.
