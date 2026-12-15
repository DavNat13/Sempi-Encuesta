import { describe, expect, it } from "vitest";
import { asegurarRutasBorrables } from "./limpieza-borrado";

describe("asegurarRutasBorrables", () => {
  it("acepta rutas dentro de pending/ y una lista vacia", () => {
    expect(() => asegurarRutasBorrables(["pending/3f2b/p07.webm"])).not.toThrow();
    expect(() => asegurarRutasBorrables([])).not.toThrow();
  });

  it("rechaza cualquier ruta fuera de pending/, aunque venga mezclada", () => {
    expect(() => asegurarRutasBorrables(["pending/a/x.webm", "final/a/x.webm"])).toThrow();
  });

  it("rechaza prefijos parecidos y rutas que escapan con ..", () => {
    expect(() => asegurarRutasBorrables(["pendiente/a/x.webm"])).toThrow();
    expect(() => asegurarRutasBorrables(["pending/../final/a/x.webm"])).toThrow();
  });

  it("el error no revela la ruta rechazada", () => {
    try {
      asegurarRutasBorrables(["final/secreto-123/x.webm"]);
      throw new Error("no lanzo");
    } catch (error) {
      expect((error as Error).message).not.toContain("secreto-123");
    }
  });
});
