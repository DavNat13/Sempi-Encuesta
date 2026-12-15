import type { Section } from "./types";

// Lee las tablas de docs/10 y devuelve el texto de la columna Pregunta,
// en orden, para cada sección. Solo la prueba usa este módulo.
// La anotación en cursiva final (lista de piezas o nota) se quita: en el
// código esa información vive en `options`, no en `text`.
const SECCION: Record<string, Section> = {
  "Sección 1": "casados",
  "Sección 2": "por_casarse",
};

export function textosDelDocumento(doc: string): Record<Section, string[]> {
  const salida: Record<Section, string[]> = { casados: [], por_casarse: [] };
  let actual: Section | null = null;

  for (const linea of doc.split("\n")) {
    if (linea.startsWith("## ")) {
      const etiqueta = Object.keys(SECCION).find((s) => linea.startsWith(`## ${s}`));
      actual = etiqueta ? SECCION[etiqueta] : null;
      continue;
    }
    if (!actual || !linea.startsWith("| ")) continue;

    const celdas = linea.split("|").slice(1, -1).map((c) => c.trim());
    if (!/^\d+$/.test(celdas[0] ?? "")) continue;

    const texto = (celdas[1] ?? "").replace(/\s*\*[^*]+\*$/, "");
    salida[actual].push(texto);
  }
  return salida;
}
