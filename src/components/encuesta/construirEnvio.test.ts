import { describe, expect, it } from "vitest";
import { getQuestions, PIEZAS } from "@/lib/questions";
import { construirEnvio } from "./construirEnvio";

const CLAVE_CASILLAS = getQuestions("casados").find((q) => q.type === "casillas")?.key ?? "";

describe("construirEnvio", () => {
  it("quita P19 de answers y envía sus piezas marcadas en pieces", () => {
    const envio = construirEnvio("casados", {
      p01: "Respuesta de prueba",
      [CLAVE_CASILLAS]: JSON.stringify([PIEZAS[0], PIEZAS[2]]),
    });
    expect(envio.answers).not.toHaveProperty(CLAVE_CASILLAS);
    expect(envio.answers).toEqual({ p01: "Respuesta de prueba" });
    expect(envio.pieces).toEqual([PIEZAS[0], PIEZAS[2]]);
  });

  it("descarta piezas que no están en la lista oficial y valores que no son listas", () => {
    const envio = construirEnvio("casados", { [CLAVE_CASILLAS]: JSON.stringify(["Inventada", PIEZAS[1]]) });
    expect(envio.pieces).toEqual([PIEZAS[1]]);
    const roto = construirEnvio("casados", { [CLAVE_CASILLAS]: "no-es-json" });
    expect(roto.pieces).toEqual([]);
    expect(roto.answers).not.toHaveProperty(CLAVE_CASILLAS);
  });

  it("sin casillas marcadas, pieces va vacío y satisfaction es null", () => {
    const envio = construirEnvio("por_casarse", { p01: "x" });
    expect(envio).toEqual({ answers: { p01: "x" }, pieces: [], satisfaction: null });
  });

  it("P23 'no' no envía las respuestas condicionales ni sus audios", () => {
    const envio = construirEnvio("por_casarse", { p23: "no", p24: "respuesta oculta", p33: "4" });
    expect(envio.answers).toEqual({ p23: "no" });
    expect(envio.satisfaction).toBeNull();
  });

  it("P23 'si' envía las respuestas condicionales y toma P33 como satisfacción", () => {
    const envio = construirEnvio("por_casarse", { p23: "si", p24: "Con una imprenta", p33: "4" });
    expect(envio.answers).toEqual({ p23: "si", p24: "Con una imprenta", p33: "4" });
    expect(envio.satisfaction).toBe(4);
  });

  it("satisfaction toma P28 en casados y solo acepta enteros de 1 a 5", () => {
    expect(construirEnvio("casados", { p28: "5" }).satisfaction).toBe(5);
    expect(construirEnvio("casados", { p28: "9" }).satisfaction).toBeNull();
    expect(construirEnvio("casados", { p28: "2.5" }).satisfaction).toBeNull();
  });
});
