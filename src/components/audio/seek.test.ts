import { describe, expect, it } from "vitest";
import { calcularPosicion, SALTO_SEGUNDOS } from "./seek";

describe("calcularPosicion", () => {
  it("salta 5 segundos hacia adelante", () => {
    expect(SALTO_SEGUNDOS).toBe(5);
    expect(calcularPosicion(2, 5, 60)).toBe(7);
  });

  it("nunca supera la duración total", () => {
    expect(calcularPosicion(4, 5, 6)).toBe(6);
  });

  it("nunca baja de cero", () => {
    expect(calcularPosicion(3, -5, 6)).toBe(0);
  });

  it("sin duración conocida no limita el avance", () => {
    expect(calcularPosicion(10, 5, 0)).toBe(15);
  });
});
