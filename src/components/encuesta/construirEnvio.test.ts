import { describe, expect, it } from "vitest";
import { getQuestions, PIEZAS } from "@/lib/questions";
import { construirEnvio } from "./construirEnvio";

const CLAVE_CASILLAS = getQuestions("casados").find((q) => q.type === "casillas")?.key ?? "";

describe("construirEnvio", () => {
  it("quita P19 de answers y envía sus piezas marcadas en pieces", () => {
    const envio = construirEnvio("casados", {
      p1: "Respuesta de prueba",
      [CLAVE_CASILLAS]: JSON.stringify([PIEZAS[0], PIEZAS[2]]),
    });
    expect(envio.answers).not.toHaveProperty(CLAVE_CASILLAS);
    expect(envio.answers).toEqual({ p1: "Respuesta de prueba" });
    expect(envio.pieces).toEqual([PIEZAS[0], PIEZAS[2]]);
  });

  it("descarta piezas que no están en la lista oficial y valores que no son listas", () => {
    const envio = construirEnvio("casados", { [CLAVE_CASILLAS]: JSON.stringify(["Inventada", PIEZAS[1]]) });
    expect(envio.pieces).toEqual([PIEZAS[1]]);
    const roto = construirEnvio("casados", { [CLAVE_CASILLAS]: "no-es-json" });
    expect(roto.pieces).toEqual([]);
    expect(roto.answers).not.toHaveProperty(CLAVE_CASILLAS);
  });

  it("sin casillas marcadas, pieces va vacío", () => {
    const envio = construirEnvio("por_casarse", { p2: "x" });
    expect(envio).toEqual({ answers: { p2: "x" }, pieces: [] });
  });
});
