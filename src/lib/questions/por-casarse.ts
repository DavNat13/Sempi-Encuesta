import type { Question } from "./types";
import {
  EDAD_RANGOS,
  ESCALA_1_5,
  FORMA_INVITACIONES,
  LUGAR_AIRE_LIBRE,
  PIEZAS,
  SI_NO,
  pregunta,
} from "./shared";

// Condición de las preguntas 24 a 33: solo si p23 responde 'si'.
const CONDICION = { key: "p23", equals: "si" };

// Sección 2 · ¡Nos vamos a casar! (texto según docs/10).
export const POR_CASARSE: Question[] = [
  pregunta(1, 1, "corto", "¿Cómo les gustaría que los llamemos? (nombre de pila o apodo, opcional)"),
  pregunta(2, 1, "edad", "¿En qué rango de edad están? (18–24 · 25–34 · 35–44 · 45 o más)", EDAD_RANGOS),
  pregunta(3, 1, "corto", "¿Para cuándo tienen pensado el matrimonio?"),
  pregunta(4, 1, "abierta", "¿Qué tipo de celebración están planeando? (civil, religiosa, ambas, íntima, grande, etc.)"),
  pregunta(5, 1, "numero", "¿Cuántos invitados tienen pensados, aproximadamente?"),
  pregunta(6, 1, "abierta", "¿Ya tienen definido un estilo o temática? ¿Cuál?"),
  pregunta(7, 2, "abierta", "¿Dónde buscan ideas o inspiración? (Instagram, Pinterest, TikTok, matrimonios de amigos, etc.)"),
  pregunta(8, 2, "abierta", "¿Han visto alguna invitación o papelería que les encantara? ¿Qué fue lo que más les gustó?"),
  pregunta(9, 2, "abierta", "¿Qué colores, estilos o elementos les gustaría que tuviera su papelería?"),
  pregunta(10, 2, "opcion", "¿Prefieren invitaciones impresas, digitales o ambas?", FORMA_INVITACIONES),
  pregunta(11, 2, "abierta", "¿Les gustaría que toda su papelería tuviera un mismo estilo, como una \"marca\" propia de la pareja?"),
  pregunta(12, 3, "abierta", "¿Les ha costado encontrar a alguien que haga papelería para matrimonios? ¿Por qué?"),
  pregunta(13, 3, "abierta", "¿Qué les ha frustrado o qué han echado de menos en los servicios que han visto?"),
  pregunta(14, 3, "abierta", "¿Qué es lo que más les preocupa o complica de organizar el matrimonio en general?"),
  pregunta(15, 3, "abierta", "¿Qué es lo más importante para ustedes al elegir un servicio así? (precio, diseño, personalización, rapidez, atención)"),
  pregunta(16, 4, "abierta", "¿Ya tienen el lugar? ¿Qué tipo de lugar es? (centro de eventos, casa, campo, playa, restaurante, etc.)"),
  pregunta(17, 4, "opcion", "¿La celebración será al aire libre, bajo techo o ambas?", LUGAR_AIRE_LIBRE),
  pregunta(18, 4, "abierta", "¿El lugar incluye decoración o tienen que conseguirla ustedes?"),
  pregunta(19, 4, "casillas", "¿Qué piezas de papelería les gustaría tener? Marquen todas las que quieran:", PIEZAS),
  pregunta(20, 4, "abierta", "¿Cómo piensan conseguirla? ¿La harán ustedes, la comprarán hecha o contratarán a alguien?"),
  pregunta(21, 4, "abierta", "¿Cuánto tienen pensado invertir aproximadamente en papelería? (si prefieren no decirlo, no hay problema)"),
  pregunta(22, 4, "abierta", "¿Les interesaría un servicio que se encargue de toda la línea gráfica del matrimonio, desde la invitación hasta la decoración? ¿Por qué?"),
  pregunta(23, 4, "si_no", "¿Ya contrataron o consiguieron su papelería? (Sí / No). Si responden \"Sí\", se abre la sección siguiente.", SI_NO),
  pregunta(24, 5, "abierta", "¿Con quién la contrataron? (diseñador independiente, imprenta, tienda, emprendimiento de Instagram, la hicieron ustedes, etc.)", undefined, CONDICION),
  pregunta(25, 5, "abierta", "¿Cómo encontraron ese servicio? (recomendación, redes sociales, Google, feria de novios, etc.)", undefined, CONDICION),
  pregunta(26, 5, "abierta", "¿Por qué eligieron ese servicio y no otro?", undefined, CONDICION),
  pregunta(27, 5, "abierta", "¿Qué piezas incluye lo que contrataron?", undefined, CONDICION),
  pregunta(28, 5, "abierta", "¿El diseño se creó especialmente para ustedes o eligieron uno ya hecho?", undefined, CONDICION),
  pregunta(29, 5, "abierta", "¿Cuánto pagaron, aproximadamente? (si prefieren no decirlo, no hay problema)", undefined, CONDICION),
  pregunta(30, 5, "abierta", "¿Cómo ha sido la experiencia hasta ahora? (atención, tiempos de entrega, comunicación)", undefined, CONDICION),
  pregunta(31, 5, "abierta", "¿Hay algo que les habría gustado que incluyera y no incluye?", undefined, CONDICION),
  pregunta(32, 5, "abierta", "¿Le cambiarían algo al diseño o al servicio?", undefined, CONDICION),
  pregunta(33, 5, "escala", "Del 1 al 5, ¿qué tan conformes están con el servicio que contrataron?", ESCALA_1_5, CONDICION),
];
