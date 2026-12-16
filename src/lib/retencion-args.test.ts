import { describe, expect, it } from "vitest";
import { leerArgumentos } from "./retencion-args";

const AHORA = new Date("2026-12-15T10:00:00Z");

describe("leerArgumentos", () => {
  it("acepta una fecha ISO y simula por defecto", () => {
    const orden = leerArgumentos(["2026-06-30"], AHORA);
    expect(orden).toEqual({ tipo: "corte", corte: new Date("2026-06-30T00:00:00Z"), confirmar: false });
  });

  it("activa el borrado solo con --confirmar", () => {
    const orden = leerArgumentos(["2026-06-30", "--confirmar"], AHORA);
    expect(orden.tipo === "corte" && orden.confirmar).toBe(true);
  });

  it("rechaza fechas mal formadas o imposibles", () => {
    expect(leerArgumentos(["30/06/2026"], AHORA).tipo).toBe("error");
    expect(leerArgumentos(["2026-02-30"], AHORA).tipo).toBe("error");
    expect(leerArgumentos([], AHORA).tipo).toBe("error");
  });

  it("rechaza una fecha de corte futura", () => {
    expect(leerArgumentos(["2027-01-01"], AHORA).tipo).toBe("error");
  });

  it("lee el código con --codigo y no mezcla con fecha", () => {
    expect(leerArgumentos(["--codigo", "ABC123", "--confirmar"], AHORA)).toEqual({
      tipo: "codigo",
      codigo: "ABC123",
      confirmar: true,
    });
    expect(leerArgumentos(["--codigo", "ABC123", "2026-06-30"], AHORA).tipo).toBe("error");
    expect(leerArgumentos(["--codigo"], AHORA).tipo).toBe("error");
    expect(leerArgumentos(["--codigo", "--confirmar"], AHORA).tipo).toBe("error");
  });
});
