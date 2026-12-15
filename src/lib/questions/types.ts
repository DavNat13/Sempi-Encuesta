export type Section = "casados" | "por_casarse";

export type QuestionType =
  | "corto"
  | "abierta"
  | "opcion"
  | "numero"
  | "edad"
  | "casillas"
  | "escala"
  | "si_no";

export interface Question {
  key: string;
  n: number;
  text: string;
  type: QuestionType;
  options?: string[];
  step: number;
  when?: { key: string; equals: string };
}
