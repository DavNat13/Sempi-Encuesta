# 10 · Preguntas de la encuesta

Fuente: brief de Katalina (texto exacto). Esta lista pasará a `src/lib/questions.ts`, la **fuente única** de las preguntas.

**Tipos**: `corto` = texto breve sin voz · `abierta` = texto + micrófono · `opción` = una opción · `número` · `edad` = rangos · `casillas` = varias · `escala` = 1–5 · `sí/no`.
**Nota**: cuando el brief no especifica el tipo, el elegido es **propuesta de Claude** (marcada con †) y se puede cambiar. Todas son **opcionales**.
Los "pasos" también son propuesta; siguen los encabezados del brief.

## Cambios del brief ya aplicados
1. Las preguntas estaban invertidas entre secciones; ya están en la que corresponde.
2. Se dice "confidenciales", no "anónimas"; solo se pide nombre de pila o apodo opcional.
3. Edad en rangos: 18–24, 25–34, 35–44, 45 o más.
4. Numeración de corrido.

---

## Sección 1 · ¡Ya nos casamos!
*Para parejas que ya celebraron su matrimonio, sin importar hace cuántos años fue.*

### Paso 1 · Sobre ustedes
| N° | Pregunta | Tipo |
|----|----------|------|
| 1 | ¿Cómo les gustaría que los llamemos? (nombre de pila o apodo, opcional) | corto |
| 2 | ¿En qué rango de edad están? (18–24 · 25–34 · 35–44 · 45 o más) | edad: Escribe la edad en años; se guarda solo el rango |
| 3 | ¿En qué año se casaron? | número † |
| 4 | ¿Qué tipo de celebración tuvieron? (civil, religiosa, ambas, íntima, grande, etc.) | abierta † |
| 5 | ¿Cuántos invitados tuvieron, aproximadamente? | número † |
| 6 | ¿Su matrimonio tuvo un estilo o temática? ¿Cuál? | abierta |

### Paso 2 · Inspiración y referencias
| N° | Pregunta | Tipo |
|----|----------|------|
| 7 | ¿Dónde buscaron ideas o inspiración? (Instagram, Pinterest, TikTok, matrimonios de amigos, etc.) | abierta |
| 8 | ¿Vieron alguna invitación o papelería que les encantara? ¿Qué fue lo que más les gustó? | abierta |
| 9 | ¿Qué colores, estilos o elementos tuvo su papelería? | abierta |
| 10 | ¿Usaron invitaciones impresas, digitales o ambas? | opción † |
| 11 | ¿Toda su papelería tenía un mismo estilo, como una "marca" propia de la pareja? Si no fue así, ¿les habría gustado? | abierta |

### Paso 3 · Dificultades
| N° | Pregunta | Tipo |
|----|----------|------|
| 12 | ¿Les costó encontrar a alguien que hiciera papelería para matrimonios? ¿Por qué? | abierta |
| 13 | ¿Qué les frustró o qué echaron de menos en los servicios que vieron o contrataron? | abierta |
| 14 | ¿Qué fue lo más complicado de organizar el matrimonio en general? | abierta |
| 15 | ¿Qué fue lo más importante para ustedes al elegir el servicio? (precio, diseño, personalización, rapidez, atención) | abierta |

### Paso 4 · El lugar y la papelería
| N° | Pregunta | Tipo |
|----|----------|------|
| 16 | ¿Dónde se casaron y qué tipo de lugar era? (centro de eventos, casa, campo, playa, restaurante, etc.) | abierta |
| 17 | ¿La celebración fue al aire libre, bajo techo o ambas? | opción † |
| 18 | ¿El lugar incluía decoración o tuvieron que conseguirla ustedes? | abierta † |
| 19 | ¿Qué piezas de papelería tuvieron? Marquen todas las que usaron: *Save the date · Invitaciones · Programa de la ceremonia · Señalética (bienvenida, ubicación de mesas, direcciones) · Menú · Tarjetas de mesa o con el nombre de cada invitado · Libro de firmas · Recuerdos o tarjetas de agradecimiento* | casillas |
| 20 | ¿Hubo alguna pieza que no tuvieron y que les habría gustado tener? | abierta |
| 21 | ¿Cuánto invirtieron aproximadamente en papelería? (si prefieren no decirlo, no hay problema) | abierta † |

### Paso 5 · El servicio de papelería que usaron
| N° | Pregunta | Tipo |
|----|----------|------|
| 22 | ¿Quién hizo su papelería? (diseñador independiente, imprenta, tienda, emprendimiento de Instagram, la hicieron ustedes, etc.) | abierta |
| 23 | ¿Cómo encontraron ese servicio? (recomendación, redes sociales, Google, feria de novios, etc.) | abierta |
| 24 | ¿Por qué eligieron ese servicio y no otro? | abierta |
| 25 | ¿El diseño se creó especialmente para ustedes o eligieron uno ya hecho? | abierta † |
| 26 | ¿Cómo fue la experiencia? (atención, tiempos de entrega, comunicación) | abierta |
| 27 | Si se casaran hoy, ¿qué cambiarían o harían distinto? | abierta |
| 28 | Del 1 al 5, ¿qué tan conformes quedaron con su papelería? | escala |
| 29 | Si hubiera existido un servicio que se encargara de toda la línea gráfica del matrimonio, desde la invitación hasta la decoración, ¿lo habrían contratado? ¿Por qué? | abierta |

Totales: 29 preguntas · 21 abiertas con voz, 1 corta, 1 de edad, 2 numéricas, 2 de opción, 1 de casillas y 1 de escala (el recuento final lo fija `questions.ts`).

---

## Sección 2 · ¡Nos vamos a casar!
*Para parejas que están organizando su matrimonio o lo tienen en planes.*

### Paso 1 · Sobre ustedes
| N° | Pregunta | Tipo |
|----|----------|------|
| 1 | ¿Cómo les gustaría que los llamemos? (nombre de pila o apodo, opcional) | corto |
| 2 | ¿En qué rango de edad están? (18–24 · 25–34 · 35–44 · 45 o más) | edad: Escribe la edad en años; se guarda solo el rango |
| 3 | ¿Para cuándo tienen pensado el matrimonio? | corto † |
| 4 | ¿Qué tipo de celebración están planeando? (civil, religiosa, ambas, íntima, grande, etc.) | abierta † |
| 5 | ¿Cuántos invitados tienen pensados, aproximadamente? | número † |
| 6 | ¿Ya tienen definido un estilo o temática? ¿Cuál? | abierta |

### Paso 2 · Inspiración y referencias
| N° | Pregunta | Tipo |
|----|----------|------|
| 7 | ¿Dónde buscan ideas o inspiración? (Instagram, Pinterest, TikTok, matrimonios de amigos, etc.) | abierta |
| 8 | ¿Han visto alguna invitación o papelería que les encantara? ¿Qué fue lo que más les gustó? | abierta |
| 9 | ¿Qué colores, estilos o elementos les gustaría que tuviera su papelería? | abierta |
| 10 | ¿Prefieren invitaciones impresas, digitales o ambas? | opción † |
| 11 | ¿Les gustaría que toda su papelería tuviera un mismo estilo, como una "marca" propia de la pareja? | abierta |

### Paso 3 · Dificultades
| N° | Pregunta | Tipo |
|----|----------|------|
| 12 | ¿Les ha costado encontrar a alguien que haga papelería para matrimonios? ¿Por qué? | abierta |
| 13 | ¿Qué les ha frustrado o qué han echado de menos en los servicios que han visto? | abierta |
| 14 | ¿Qué es lo que más les preocupa o complica de organizar el matrimonio en general? | abierta |
| 15 | ¿Qué es lo más importante para ustedes al elegir un servicio así? (precio, diseño, personalización, rapidez, atención) | abierta |

### Paso 4 · El lugar y la papelería
| N° | Pregunta | Tipo |
|----|----------|------|
| 16 | ¿Ya tienen el lugar? ¿Qué tipo de lugar es? (centro de eventos, casa, campo, playa, restaurante, etc.) | abierta |
| 17 | ¿La celebración será al aire libre, bajo techo o ambas? | opción † |
| 18 | ¿El lugar incluye decoración o tienen que conseguirla ustedes? | abierta † |
| 19 | ¿Qué piezas de papelería les gustaría tener? Marquen todas las que quieran: *(las mismas 8 piezas de la sección 1)* | casillas |
| 20 | ¿Cómo piensan conseguirla? ¿La harán ustedes, la comprarán hecha o contratarán a alguien? | abierta |
| 21 | ¿Cuánto tienen pensado invertir aproximadamente en papelería? (si prefieren no decirlo, no hay problema) | abierta † |
| 22 | ¿Les interesaría un servicio que se encargue de toda la línea gráfica del matrimonio, desde la invitación hasta la decoración? ¿Por qué? | abierta |
| 23 | ¿Ya contrataron o consiguieron su papelería? (Sí / No). Si responden "Sí", se abre la sección siguiente. | sí/no |

### Paso 5 (condicional) · Si ya tienen su papelería
*Respondan esta parte solo si ya contrataron o consiguieron su papelería. Aparece solo con P23 = Sí; si cambia a No, se descartan sus respuestas y audios.*

| N° | Pregunta | Tipo |
|----|----------|------|
| 24 | ¿Con quién la contrataron? (diseñador independiente, imprenta, tienda, emprendimiento de Instagram, la hicieron ustedes, etc.) | abierta |
| 25 | ¿Cómo encontraron ese servicio? (recomendación, redes sociales, Google, feria de novios, etc.) | abierta |
| 26 | ¿Por qué eligieron ese servicio y no otro? | abierta |
| 27 | ¿Qué piezas incluye lo que contrataron? | abierta |
| 28 | ¿El diseño se creó especialmente para ustedes o eligieron uno ya hecho? | abierta † |
| 29 | ¿Cuánto pagaron, aproximadamente? (si prefieren no decirlo, no hay problema) | abierta † |
| 30 | ¿Cómo ha sido la experiencia hasta ahora? (atención, tiempos de entrega, comunicación) | abierta |
| 31 | ¿Hay algo que les habría gustado que incluyera y no incluye? | abierta |
| 32 | ¿Le cambiarían algo al diseño o al servicio? | abierta |
| 33 | Del 1 al 5, ¿qué tan conformes están con el servicio que contrataron? | escala |

Totales: 23 preguntas base + 10 condicionales = 33.

---

## Opciones de respuesta
Opciones de las preguntas de opción y casillas que no están listadas en el brief.

- **Forma de las invitaciones** (sección 1, P10; sección 2, P10): Impresas · Digitales · Ambas. *Decisión de implementación, pendiente de confirmación de Katalina.*
- **Lugar** (sección 1, P17; sección 2, P17): Al aire libre · Bajo techo · Ambas. *Decisión de implementación, pendiente de confirmación de Katalina.*

---

## Textos fijos
- **Mensaje final**: "¡Gracias por tu tiempo! Tus respuestas me ayudan muchísimo a construir SEMPI. Si conoces a otra pareja que quiera participar, compártele esta encuesta."
- **Portada y consentimiento**: ver [legal/texto-de-consentimiento.md](legal/texto-de-consentimiento.md).

## Pendientes de decisión (para Katalina)
- Confirmar los tipos marcados †.
- ¿La pregunta 3 de la sección 1 (año) y 5 (invitados) deben ser número o texto libre?
- ¿Se permiten saltar también las preguntas cerradas? (propuesta: sí).
- **Límite de 60 caracteres en textos cortos** (nombre o apodo, `corto`): provisional, pendiente de aprobación de Katalina. Se cuenta en code points. Afecta P1 de ambas secciones y P3 de la sección 2 (fecha aproximada de matrimonio).
