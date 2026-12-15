import { describe, expect, it } from "vitest";
import { autorizadoCron } from "./cron-auth";

const SECRETO = "secreto-cron-de-prueba-0123456789abcdef";

describe("autorizadoCron", () => {
  it("acepta el secreto correcto en cabecera Bearer", () => {
    expect(autorizadoCron(`Bearer ${SECRETO}`, SECRETO)).toBe(true);
  });

  it("rechaza una cabecera ausente", () => {
    expect(autorizadoCron(null, SECRETO)).toBe(false);
  });

  it("rechaza el secreto sin el prefijo Bearer", () => {
    expect(autorizadoCron(SECRETO, SECRETO)).toBe(false);
  });

  it("rechaza un secreto distinto de la misma longitud", () => {
    const erroneo = SECRETO.slice(0, -1) + "X";
    expect(erroneo).toHaveLength(SECRETO.length);
    expect(autorizadoCron(`Bearer ${erroneo}`, SECRETO)).toBe(false);
  });

  it("rechaza un secreto de distinta longitud, sin comparar contenido", () => {
    expect(autorizadoCron(`Bearer ${SECRETO}x`, SECRETO)).toBe(false);
    expect(autorizadoCron(`Bearer ${SECRETO.slice(1)}`, SECRETO)).toBe(false);
  });

  it("rechaza si el servidor no tiene CRON_SECRET", () => {
    expect(autorizadoCron(`Bearer ${SECRETO}`, undefined)).toBe(false);
    expect(autorizadoCron("Bearer ", "")).toBe(false);
  });

  it("rechaza un Bearer vacío", () => {
    expect(autorizadoCron("Bearer ", SECRETO)).toBe(false);
  });
});
