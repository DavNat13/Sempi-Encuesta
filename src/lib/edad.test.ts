import { describe, expect, it } from "vitest";
import { validarEdad } from "./edad";

describe("validarEdad", () => {
  it.each([
    ["18", "18-24"],
    ["24", "18-24"],
    ["25", "25-34"],
    ["34", "25-34"],
    ["35", "35-44"],
    ["44", "35-44"],
    ["45", "45+"],
    ["99", "45+"],
    [" 27 ", "25-34"],
  ])("convierte %s en el rango %s", (texto, rango) => {
    expect(validarEdad(texto)).toEqual({ ok: true, rango });
  });

  it("rechaza menores de 18 con un mensaje en español", () => {
    const r = validarEdad("17");
    expect(r).toEqual({ ok: false, mensaje: "La encuesta es solo para personas de 18 años o más." });
  });

  it.each(["", "abc", "1a", "100", "-5", "2.5", "1 2"])("rechaza la entrada no válida %j", (texto) => {
    const r = validarEdad(texto);
    expect(r.ok).toBe(false);
  });
});
