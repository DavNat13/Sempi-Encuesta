import { CASADOS } from "./casados";
import { POR_CASARSE } from "./por-casarse";
import type { Question, Section } from "./types";

export type { Question, QuestionType, Section } from "./types";
export { EDAD_RANGOS, PIEZAS } from "./shared";

// Fuente única de preguntas de la encuesta (docs/10-preguntas-de-la-encuesta.md).
export function getQuestions(section: Section): Question[] {
  return section === "casados" ? CASADOS : POR_CASARSE;
}

// Preguntas que se muestran según las respuestas: las condicionales solo
// aparecen cuando su pregunta de control cumple la condición.
export function visibleQuestions(
  section: Section,
  answers: Record<string, string>,
): Question[] {
  return getQuestions(section).filter(
    (q) => !q.when || answers[q.when.key] === q.when.equals,
  );
}
