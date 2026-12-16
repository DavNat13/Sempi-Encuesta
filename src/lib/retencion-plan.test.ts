import { describe, expect, it } from "vitest";
import { asegurarRutasRetenibles, planificarCorte } from "./retencion-plan";

describe("asegurarRutasRetenibles", () => {
  it("acepta rutas de final/ y pending/", () => {
    expect(() => asegurarRutasRetenibles(["final/x/a.webm", "pending/x/b.webm"])).not.toThrow();
  });

  it("rechaza otras carpetas y subidas de nivel", () => {
    expect(() => asegurarRutasRetenibles(["otro/x.webm"])).toThrow();
    expect(() => asegurarRutasRetenibles(["final/../secreto.webm"])).toThrow();
  });
});

describe("planificarCorte", () => {
  it("cuenta objetos sin fecha sin incluirlos en el borrado", () => {
    const corte = new Date("2026-06-30T00:00:00Z");
    const plan = planificarCorte(
      corte,
      [],
      [],
      [
        { ruta: "final/x/a.webm", creado: null },
        { ruta: "final/x/b.webm", creado: new Date("2026-01-01T00:00:00Z") },
      ],
    );
    expect(plan.objetos).toEqual(["final/x/b.webm"]);
    expect(plan.sinFecha).toBe(1);
  });
});
