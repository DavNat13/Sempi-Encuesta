import { describe, expect, it } from "vitest";
import { assertBroadleySafe } from "@/lib/font-coverage";
import { PORTADA, TEXTOS_BROADLEY } from "./textos";

describe("textos de la portada", () => {
  it("todos los textos en Broadley Script pasan el chequeo de caracteres", () => {
    for (const texto of TEXTOS_BROADLEY) {
      expect(() => assertBroadleySafe(texto)).not.toThrow();
    }
  });

  it("el título con signos de apertura o tildes no va en Broadley", () => {
    expect(() => assertBroadleySafe(PORTADA.titulo)).toThrow(/Broadley Script no tiene los caracteres/);
  });

  it("las dos secciones usan los textos exactos del consentimiento", () => {
    expect(PORTADA.secciones.map((s) => s.texto)).toEqual(["¡Ya nos casamos!", "¡Nos vamos a casar!"]);
    expect(PORTADA.casillas.map((c) => c.id)).toEqual(["acepto-participar", "mayor-de-18"]);
  });
});
