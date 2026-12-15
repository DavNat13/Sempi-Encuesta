import { describe, expect, it } from "vitest";
import { assertBroadleySafe } from "./font-coverage";

describe("assertBroadleySafe", () => {
  it("acepta textos con caracteres que Broadley tiene", () => {
    expect(() => assertBroadleySafe("Sempi")).not.toThrow();
    expect(() => assertBroadleySafe("Gracias 2 de 5, ¿no?".replace("¿", ""))).not.toThrow();
  });

  it("lanza si hay ¡", () => {
    expect(() => assertBroadleySafe("¡Hola!")).toThrow(/¡/);
  });

  it("lanza con ñ y á nombrando cada carácter", () => {
    expect(() => assertBroadleySafe("año")).toThrow(/ñ/);
    expect(() => assertBroadleySafe("más")).toThrow(/á/);
    expect(() => assertBroadleySafe("¡ñ")).toThrow("Broadley Script no tiene los caracteres: ¡, ñ");
  });

  it("lanza con todas las tildes, signos y rayas ausentes", () => {
    for (const c of "áéíóúüñÁÉÍÓÚÑ¡¿–—") {
      expect(() => assertBroadleySafe(c)).toThrow(c);
    }
  });

  it("permite espacios y no repite caracteres en el mensaje", () => {
    expect(() => assertBroadleySafe("a b")).not.toThrow();
    expect(() => assertBroadleySafe("ññ")).toThrow("caracteres: ñ");
  });
});
