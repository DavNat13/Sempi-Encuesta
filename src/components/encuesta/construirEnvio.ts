import { getQuestions, PIEZAS, visibleQuestions, type Section } from "@/lib/questions";

// Envío final: respuestas visibles, piezas marcadas en su propio campo y satisfacción (1 a 5).
export interface EnvioEncuesta {
  answers: Record<string, string>;
  pieces: string[];
  satisfaction: number | null;
}

// Pregunta de conformidad 1 a 5 que alimenta la columna satisfaction (docs/02, docs/03).
const CLAVE_SATISFACCION: Record<Section, string> = { casados: "p28", por_casarse: "p33" };

// Las preguntas ocultas (condicionales con P23 en 'no') no se envían.
// Las casillas (P19) no van en answers: se envían como pieces, solo con valores de la lista oficial.
export function construirEnvio(section: Section, respuestas: Record<string, string>): EnvioEncuesta {
  const visibles = new Set(visibleQuestions(section, respuestas).map((q) => q.key));
  const claves = new Set(getQuestions(section).filter((q) => q.type === "casillas").map((q) => q.key));
  const answers: Record<string, string> = {};
  const piezas = new Set<string>();

  for (const [clave, valor] of Object.entries(respuestas)) {
    if (!visibles.has(clave)) continue;
    if (!claves.has(clave)) {
      answers[clave] = valor;
      continue;
    }
    for (const pieza of leerLista(valor)) {
      if (PIEZAS.includes(pieza)) piezas.add(pieza);
    }
  }

  return { answers, pieces: [...piezas], satisfaction: leerSatisfaccion(section, answers) };
}

// Solo cuenta un entero del 1 al 5; cualquier otro valor queda como null.
function leerSatisfaccion(section: Section, answers: Record<string, string>): number | null {
  const valor = answers[CLAVE_SATISFACCION[section]];
  if (valor === undefined || valor.trim() === "") return null;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 1 && numero <= 5 ? numero : null;
}

// Lee el JSON guardado por CheckboxGroup. Un valor roto o que no es lista cuenta como vacío.
function leerLista(valor: string): string[] {
  try {
    const datos: unknown = JSON.parse(valor || "[]");
    return Array.isArray(datos) ? datos.filter((d): d is string => typeof d === "string") : [];
  } catch {
    return [];
  }
}
