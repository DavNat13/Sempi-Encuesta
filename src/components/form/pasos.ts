import { visibleQuestions, type Question, type Section } from "@/lib/questions";

// Números de paso que tienen al menos una pregunta visible, en orden.
// Se recalcula con las respuestas: si P23 no es "si", el paso 5 de la sección 2 desaparece.
export function pasosVisibles(section: Section, answers: Record<string, string>): number[] {
  const numeros = new Set(visibleQuestions(section, answers).map((q) => q.step));
  return [...numeros].sort((a, b) => a - b);
}

// Preguntas visibles de un paso concreto (número de paso original de la fuente).
export function preguntasDelPaso(
  section: Section,
  answers: Record<string, string>,
  paso: number,
): Question[] {
  return visibleQuestions(section, answers).filter((q) => q.step === paso);
}
