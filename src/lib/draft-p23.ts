// Regla de P23: si una pregunta de control cambia y deja sin efecto preguntas
// condicionadas (P24 a P33 dependen de P23 = 'si'), esas respuestas y audios se
// descartan. Solo se devuelven las rutas de audio para borrar; aquí no hay red.
import { getQuestions } from "./questions";
import type { Section } from "./questions";
import type { DraftState } from "./draft";

export interface ResultadoRespuesta {
  state: DraftState;
  rutasABorrar: string[];
}

export function aplicarRespuesta(
  section: Section,
  state: DraftState,
  clave: string,
  valor: string,
): ResultadoRespuesta {
  const answers: Record<string, string> = { ...state.answers, [clave]: valor };
  const audios: Record<string, string> = { ...state.audios };
  const rutasABorrar: string[] = [];

  for (const pregunta of getQuestions(section)) {
    if (!pregunta.when) continue;
    if (answers[pregunta.when.key] === pregunta.when.equals) continue;
    delete answers[pregunta.key];
    const ruta = audios[pregunta.key];
    if (ruta !== undefined) {
      rutasABorrar.push(ruta);
      delete audios[pregunta.key];
    }
  }

  return { state: { answers, audios }, rutasABorrar };
}
