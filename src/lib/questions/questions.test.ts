import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EDAD_RANGOS, PIEZAS, getQuestions, visibleQuestions } from "./index";
import { textosDelDocumento } from "./doc-parser";

// Ruta relativa a este archivo (no a process.cwd()): desde src/lib/questions a la raíz.
const DOC_PATH = resolve(__dirname, "../../../docs/10-preguntas-de-la-encuesta.md");
const DOC = readFileSync(DOC_PATH, "utf8");

describe("conteo de preguntas", () => {
  it("casados tiene 29 preguntas", () => {
    expect(getQuestions("casados")).toHaveLength(29);
  });

  it("por_casarse tiene 33 preguntas", () => {
    expect(getQuestions("por_casarse")).toHaveLength(33);
  });

  it("las claves son únicas dentro de cada sección", () => {
    for (const section of ["casados", "por_casarse"] as const) {
      const keys = getQuestions(section).map((q) => q.key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it("las claves siguen el formato pNN con numeración de corrido", () => {
    const casados = getQuestions("casados").map((q) => q.key);
    expect(casados[0]).toBe("p01");
    expect(casados[28]).toBe("p29");
    const porCasarse = getQuestions("por_casarse").map((q) => q.key);
    expect(porCasarse[32]).toBe("p33");
  });
});

describe("visibleQuestions", () => {
  it("por_casarse sin 'si' en p23 oculta las 10 condicionales", () => {
    const visibles = visibleQuestions("por_casarse", { p23: "no" });
    expect(visibles).toHaveLength(23);
    expect(visibles.some((q) => q.key === "p24")).toBe(false);
    expect(visibles.some((q) => q.key === "p33")).toBe(false);
  });

  it("por_casarse con p23 'si' muestra las 33 preguntas", () => {
    expect(visibleQuestions("por_casarse", { p23: "si" })).toHaveLength(33);
  });

  it("por_casarse sin respuesta a p23 oculta las condicionales", () => {
    expect(visibleQuestions("por_casarse", {})).toHaveLength(23);
  });

  it("casados no tiene condicionales y siempre muestra 29", () => {
    expect(visibleQuestions("casados", {})).toHaveLength(29);
  });
});

describe("textos frente a docs/10-preguntas-de-la-encuesta.md", () => {
  const esperado = textosDelDocumento(DOC);

  it("el documento trae 29 filas en sección 1 y 33 en sección 2", () => {
    expect(esperado.casados).toHaveLength(29);
    expect(esperado.por_casarse).toHaveLength(33);
  });

  it.each(["casados", "por_casarse"] as const)(
    "%s: cada texto es igual, carácter a carácter, a su fila del documento",
    (section) => {
      const textos = getQuestions(section).map((q) => q.text);
      expect(textos).toEqual(esperado[section]);
    },
  );
});

describe("piezas y rangos de edad", () => {
  it("PIEZAS tiene 8 piezas exactas", () => {
    expect(PIEZAS).toEqual([
      "Save the date",
      "Invitaciones",
      "Programa de la ceremonia",
      "Señalética (bienvenida, ubicación de mesas, direcciones)",
      "Menú",
      "Tarjetas de mesa o con el nombre de cada invitado",
      "Libro de firmas",
      "Recuerdos o tarjetas de agradecimiento",
    ]);
  });

  it("EDAD_RANGOS tiene 4 rangos exactos", () => {
    expect(EDAD_RANGOS).toEqual(["18–24", "25–34", "35–44", "45 o más"]);
  });

  it("las casillas de piezas usan PIEZAS y las de edad no tienen opciones (se escribe la edad)", () => {
    const todas = [...getQuestions("casados"), ...getQuestions("por_casarse")];
    for (const q of todas.filter((x) => x.type === "casillas")) {
      expect(q.options).toEqual(PIEZAS);
    }
    for (const q of todas.filter((x) => x.type === "edad")) {
      expect(q.options).toBeUndefined();
    }
  });
});
