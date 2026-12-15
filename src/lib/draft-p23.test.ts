import { afterEach, describe, expect, it, vi } from "vitest";
import { aplicarRespuesta } from "./draft-p23";
import type { DraftState } from "./draft";

const BASE: DraftState = {
  answers: {
    p01: "Ana",
    p23: "si",
    p24: "Taller Lina",
    p25: "Instagram",
    p33: "4",
  },
  audios: {
    p02: "pending/sub/p02-a.webm",
    p24: "pending/sub/p24-b.webm",
    p30: "pending/sub/p30-c.m4a",
  },
};

describe("aplicarRespuesta (regla de P23)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("al cambiar P23 a 'no' quita las respuestas condicionales", () => {
    const { state } = aplicarRespuesta("por_casarse", BASE, "p23", "no");
    expect(state.answers).toEqual({ p01: "Ana", p23: "no" });
  });

  it("devuelve las rutas de audio condicionales para borrar", () => {
    const { rutasABorrar } = aplicarRespuesta("por_casarse", BASE, "p23", "no");
    expect(rutasABorrar).toEqual(["pending/sub/p24-b.webm", "pending/sub/p30-c.m4a"]);
  });

  it("conserva los audios de preguntas no condicionadas", () => {
    const { state } = aplicarRespuesta("por_casarse", BASE, "p23", "no");
    expect(state.audios).toEqual({ p02: "pending/sub/p02-a.webm" });
  });

  it("con P23 en 'si' no quita nada", () => {
    const { state, rutasABorrar } = aplicarRespuesta("por_casarse", BASE, "p23", "si");
    expect(state.answers).toEqual(BASE.answers);
    expect(state.audios).toEqual(BASE.audios);
    expect(rutasABorrar).toEqual([]);
  });

  it("no modifica el estado original", () => {
    const copia = structuredClone(BASE);
    aplicarRespuesta("por_casarse", BASE, "p23", "no");
    expect(BASE).toEqual(copia);
  });

  it("no hace llamadas de red", () => {
    const fetchEspia = vi.fn();
    vi.stubGlobal("fetch", fetchEspia);
    aplicarRespuesta("por_casarse", BASE, "p23", "no");
    expect(fetchEspia).not.toHaveBeenCalled();
  });

  it("guarda la respuesta nueva para una pregunta común", () => {
    const { state, rutasABorrar } = aplicarRespuesta(
      "por_casarse",
      BASE,
      "p01",
      "Ana María",
    );
    expect(state.answers.p01).toBe("Ana María");
    expect(rutasABorrar).toEqual([]);
  });

  it("en casados no hay preguntas condicionadas y no borra nada", () => {
    const estado: DraftState = { answers: { p23: "no", p01: "x" }, audios: {} };
    const { state, rutasABorrar } = aplicarRespuesta("casados", estado, "p23", "no");
    expect(state.answers).toEqual({ p23: "no", p01: "x" });
    expect(rutasABorrar).toEqual([]);
  });
});
