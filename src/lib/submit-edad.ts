// Convierte la edad escrita en su rango antes de guardar el envío (docs/08, minimización).
// Una edad vacía es válida porque la pregunta es opcional; una edad escrita mal se rechaza.
import { validarEdad } from "./edad";
import { getQuestions, type Section } from "./questions";
import { ErrorEnvio } from "./submit-error";

export function convertirEdades(section: Section, respuestas: Record<string, string>): Record<string, string> {
  const convertidas = { ...respuestas };
  for (const q of getQuestions(section)) {
    const valor = convertidas[q.key];
    if (q.type !== "edad" || valor === undefined || valor.trim() === "") continue;
    const resultado = validarEdad(valor);
    if (!resultado.ok) throw new ErrorEnvio(400, resultado.mensaje);
    convertidas[q.key] = resultado.rango;
  }
  return convertidas;
}
