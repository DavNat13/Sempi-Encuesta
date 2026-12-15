// Ruta y tipo de los audios pendientes (docs/08-seguridad.md, S-01).
// El servidor fija la ruta: pending/{submission_id}/{question_key}-{uuid}.{ext}
import { randomUUID } from "node:crypto";
import { getQuestions } from "./questions";
import type { Section } from "./questions";

export type MimeAudioPermitido = "audio/webm" | "audio/mp4" | "audio/ogg";

// Extensión canónica de cada formato; debe coincidir con EXTENSIONES de schema.ts.
const EXTENSION: Record<MimeAudioPermitido, string> = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/ogg": "ogg",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CLAVE_PREGUNTA = /^p\d{2}$/;

// Quita parámetros (;codecs=opus), normaliza y acepta solo los formatos permitidos.
const MIMES: readonly string[] = Object.keys(EXTENSION);

export function normalizeMime(mime: string): MimeAudioPermitido | null {
  const base = mime.split(";")[0].trim().toLowerCase();
  return MIMES.includes(base) ? (base as MimeAudioPermitido) : null;
}

// Clave válida si existe en alguna de las dos secciones de questions.ts.
const SECCIONES: Section[] = ["casados", "por_casarse"];
const CLAVES = new Set(SECCIONES.flatMap((s) => getQuestions(s).map((q) => q.key)));

export function esClaveDePregunta(clave: string): boolean {
  return CLAVES.has(clave);
}

export function buildPendingPath(
  submissionId: string,
  questionKey: string,
  mime: MimeAudioPermitido,
): string {
  if (!UUID.test(submissionId)) {
    throw new Error("El id del envío debe ser un UUID.");
  }
  if (!CLAVE_PREGUNTA.test(questionKey)) {
    throw new Error("La clave de pregunta no tiene el formato pNN.");
  }
  return `pending/${submissionId}/${questionKey}-${randomUUID()}.${EXTENSION[mime]}`;
}
