import type { Question, QuestionType } from "./types";

// Piezas de papelería (docs/10, pregunta 19 de la sección 1).
export const PIEZAS = [
  "Save the date",
  "Invitaciones",
  "Programa de la ceremonia",
  "Señalética (bienvenida, ubicación de mesas, direcciones)",
  "Menú",
  "Tarjetas de mesa o con el nombre de cada invitado",
  "Libro de firmas",
  "Recuerdos o tarjetas de agradecimiento",
];

// Rangos de edad (docs/03 y docs/10).
export const EDAD_RANGOS = ["18–24", "25–34", "35–44", "45 o más"];

export const ESCALA_1_5 = ["1", "2", "3", "4", "5"];
export const SI_NO = ["si", "no"];
export const FORMA_INVITACIONES = ["Impresas", "Digitales", "Ambas"];
export const LUGAR_AIRE_LIBRE = ["Al aire libre", "Bajo techo", "Ambas"];

// Construye una pregunta con clave pNN a partir de su número.
export function pregunta(
  n: number,
  step: number,
  type: QuestionType,
  text: string,
  options?: string[],
  when?: Question["when"],
): Question {
  const key = `p${String(n).padStart(2, "0")}`;
  return {
    key,
    n,
    text,
    type,
    step,
    ...(options ? { options } : {}),
    ...(when ? { when } : {}),
  };
}
