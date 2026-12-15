// Reglas puras del envío (docs/03, paso 4; docs/08, S-02 y S-08). Sin red ni almacenamiento.
import { randomInt } from "node:crypto";
import { visibleQuestions } from "./questions";
import type { Section } from "./questions";
import type { SubmissionInput } from "./schema";

// Tiempo mínimo entre la emisión de la sesión y el envío (S-02).
export const TIEMPO_MINIMO_ENVIO_MS = 20_000;

// Sin letras ni cifras ambiguas (I, O, 0, 1).
const ALFABETO_CODIGO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LARGO_CODIGO = 8;

export type AudioEntrada = SubmissionInput["audios"][number];

// Ruta final de un audio: final/{submissionId}/{nombre}. Mantiene el nombre con uuid.
export function rutaFinal(rutaPendiente: string, submissionId: string): string {
  const nombre = rutaPendiente.slice(rutaPendiente.lastIndexOf("/") + 1);
  return `final/${submissionId}/${nombre}`;
}

// En la sección "por casarse", p23 decide si se muestran las condicionales.
export function estadoP23(section: Section, answers: Record<string, string>): boolean | null {
  if (section !== "por_casarse") return null;
  if (answers.p23 === "si") return true;
  if (answers.p23 === "no") return false;
  return null;
}

// Quita respuestas y audios de preguntas que no se muestran según las respuestas.
// Devuelve las rutas de los audios descartados para borrarlos del almacén.
export function separarCondicionales(
  section: Section,
  answers: Record<string, string>,
  audios: AudioEntrada[],
): { answers: Record<string, string>; audios: AudioEntrada[]; descartados: string[] } {
  const visibles = new Set(visibleQuestions(section, answers).map((q) => q.key));
  const respuestas: Record<string, string> = {};
  for (const [clave, valor] of Object.entries(answers)) {
    if (visibles.has(clave)) respuestas[clave] = valor;
  }
  const conservados: AudioEntrada[] = [];
  const descartados: string[] = [];
  for (const audio of audios) {
    if (visibles.has(audio.questionKey)) conservados.push(audio);
    else descartados.push(audio.path);
  }
  return { answers: respuestas, audios: conservados, descartados };
}

// Código corto que la persona ve en /gracias. Aleatorio con crypto, no secuencial.
export function generarCodigoEnvio(): string {
  let codigo = "";
  for (let i = 0; i < LARGO_CODIGO; i++) {
    codigo += ALFABETO_CODIGO[randomInt(ALFABETO_CODIGO.length)];
  }
  return codigo;
}
