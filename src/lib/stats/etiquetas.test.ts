import { describe, expect, it } from "vitest";
import { etiquetaEdad, etiquetaSeccion, formatearSegundos } from "./etiquetas";

describe("etiquetas del panel", () => {
  it("muestra el rango de edad con el texto de la encuesta", () => {
    expect(etiquetaEdad("18-24")).toBe("18–24");
    expect(etiquetaEdad("25-34")).toBe("25–34");
    expect(etiquetaEdad("35-44")).toBe("35–44");
    expect(etiquetaEdad("45+")).toBe("45 o más");
  });

  it("nombra el grupo sin dato de edad", () => {
    expect(etiquetaEdad("sin_dato")).toBe("Sin dato");
  });

  it("nombra las secciones en español de Chile", () => {
    expect(etiquetaSeccion("casados")).toBe("Ya casados");
    expect(etiquetaSeccion("por_casarse")).toBe("Por casarse");
  });

  it("formatea segundos de audio en minutos y segundos", () => {
    expect(formatearSegundos(9)).toBe("9 s");
    expect(formatearSegundos(125)).toBe("2 min 5 s");
    expect(formatearSegundos(0)).toBe("0 s");
  });
});
