import { describe, expect, it } from "vitest";
import { pasosVisibles, preguntasDelPaso } from "./pasos";

describe("pasosVisibles", () => {
  it("la sección 1 tiene cinco pasos", () => {
    expect(pasosVisibles("casados", {})).toEqual([1, 2, 3, 4, 5]);
  });

  it("sin respuesta a P23 la sección 2 muestra cuatro pasos", () => {
    expect(pasosVisibles("por_casarse", {})).toEqual([1, 2, 3, 4]);
  });

  it("con P23 = si aparece el paso 5", () => {
    expect(pasosVisibles("por_casarse", { p23: "si" })).toEqual([1, 2, 3, 4, 5]);
  });

  it("al cambiar P23 a no los pasos se recalculan y el paso 5 desaparece", () => {
    expect(pasosVisibles("por_casarse", { p23: "si" })).toHaveLength(5);
    expect(pasosVisibles("por_casarse", { p23: "no" })).toEqual([1, 2, 3, 4]);
  });
});

describe("preguntasDelPaso", () => {
  it("el paso 5 de la sección 2 trae P24 a P33 cuando P23 = si", () => {
    const claves = preguntasDelPaso("por_casarse", { p23: "si" }, 5).map((q) => q.key);
    expect(claves).toHaveLength(10);
    expect(claves[0]).toBe("p24");
    expect(claves[9]).toBe("p33");
  });

  it("el paso 5 queda vacío cuando P23 no es si", () => {
    expect(preguntasDelPaso("por_casarse", { p23: "no" }, 5)).toEqual([]);
  });
});
