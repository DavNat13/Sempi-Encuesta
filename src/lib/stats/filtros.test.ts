import { describe, expect, it } from "vitest";
import { esquemaFiltros } from "./filtros";

describe("esquemaFiltros", () => {
  it("acepta filtros vacíos con valores por defecto 'todas'", () => {
    expect(esquemaFiltros.parse({})).toEqual({ seccion: "todas", edad: "todas" });
  });

  it("acepta sección, rango de fechas y rango de edad válidos", () => {
    const f = esquemaFiltros.parse({
      seccion: "casados",
      desde: "2026-01-01",
      hasta: "2026-12-31",
      edad: "25-34",
    });
    expect(f).toEqual({ seccion: "casados", desde: "2026-01-01", hasta: "2026-12-31", edad: "25-34" });
  });

  it("rechaza una inyección SQL en la sección", () => {
    expect(() =>
      esquemaFiltros.parse({ seccion: "x'; DROP TABLE submissions;--" }),
    ).toThrow();
  });

  it("rechaza una inyección SQL en el rango de edad", () => {
    expect(() => esquemaFiltros.parse({ edad: "18-24' OR '1'='1" })).toThrow();
  });

  it("rechaza fechas que no son reales o no tienen formato ISO", () => {
    expect(() => esquemaFiltros.parse({ desde: "2026-02-30" })).toThrow();
    expect(() => esquemaFiltros.parse({ hasta: "15/12/2026" })).toThrow();
  });

  it("rechaza un rango de fechas con 'desde' posterior a 'hasta'", () => {
    expect(() =>
      esquemaFiltros.parse({ desde: "2026-12-15", hasta: "2026-01-01" }),
    ).toThrow();
  });
});
