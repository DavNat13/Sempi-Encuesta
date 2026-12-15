import { getQuestions, PIEZAS, type Section } from "@/lib/questions";

// Envío final: las respuestas sin las casillas, y las piezas marcadas en su propio campo.
export interface EnvioEncuesta {
  answers: Record<string, string>;
  pieces: string[];
}

// Las preguntas de tipo casillas (P19) no van en answers: se envían como pieces,
// solo con valores de la lista oficial PIEZAS y sin repetir.
export function construirEnvio(section: Section, respuestas: Record<string, string>): EnvioEncuesta {
  const claves = new Set(getQuestions(section).filter((q) => q.type === "casillas").map((q) => q.key));
  const answers: Record<string, string> = {};
  const piezas = new Set<string>();

  for (const [clave, valor] of Object.entries(respuestas)) {
    if (!claves.has(clave)) {
      answers[clave] = valor;
      continue;
    }
    for (const pieza of leerLista(valor)) {
      if (PIEZAS.includes(pieza)) piezas.add(pieza);
    }
  }

  return { answers, pieces: [...piezas] };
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
