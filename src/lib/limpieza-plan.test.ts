import { describe, expect, it } from "vitest";
import { planificarLimpieza } from "./limpieza-plan";

const AHORA = Date.parse("2026-12-15T12:00:00Z");
const hace = (horas: number) => new Date(AHORA - horas * 3600_000);
const ID = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const OTRO = "7d1e2f3a-4b5c-4d6e-8f70-123456789abc";

function entrada(extra: Partial<Parameters<typeof planificarLimpieza>[0]> = {}) {
  return {
    pendientes: [],
    finales: [],
    idsExistentes: new Set<string>(),
    filasPendientes: [],
    ahora: AHORA,
    ...extra,
  };
}

describe("planificarLimpieza", () => {
  it("marca para borrar lo pending sin fila de mas de 24 h", () => {
    const ruta = `pending/${ID}/p07-a.webm`;
    const plan = planificarLimpieza(entrada({ pendientes: [{ ruta, creado: hace(25) }] }));
    expect(plan.borrar).toEqual([ruta]);
  });

  it("no toca lo pending reciente", () => {
    const ruta = `pending/${ID}/p07-b.webm`;
    const plan = planificarLimpieza(entrada({ pendientes: [{ ruta, creado: hace(2) }] }));
    expect(plan.borrar).toEqual([]);
  });

  it("no borra lo que tiene exactamente 24 h (solo lo mas antiguo)", () => {
    const ruta = `pending/${ID}/p07-c.webm`;
    const plan = planificarLimpieza(entrada({ pendientes: [{ ruta, creado: hace(24) }] }));
    expect(plan.borrar).toEqual([]);
  });

  it("no borra un pending antiguo que ya tiene fila en audio_answers, y lo reporta", () => {
    const ruta = `pending/${ID}/p07-d.webm`;
    const plan = planificarLimpieza(
      entrada({
        pendientes: [{ ruta, creado: hace(72) }],
        filasPendientes: [ruta],
      }),
    );
    expect(plan.borrar).toEqual([]);
    expect(plan.pendientesConFila).toEqual([ruta]);
  });

  it("no borra un pending sin fecha de creacion", () => {
    const ruta = `pending/${ID}/p07-e.webm`;
    const plan = planificarLimpieza(entrada({ pendientes: [{ ruta, creado: null }] }));
    expect(plan.borrar).toEqual([]);
  });

  it("lista los final cuyo envio no existe, sin borrarlos", () => {
    const ruta = `final/${OTRO}/p07-f.webm`;
    const plan = planificarLimpieza(
      entrada({
        finales: [{ ruta, creado: hace(500) }],
        idsExistentes: new Set([ID]),
      }),
    );
    expect(plan.finalesHuerfanos).toEqual([ruta]);
    expect(plan.borrar).toEqual([]);
  });

  it("un final cuyo envio si existe no es huerfano", () => {
    const ruta = `final/${ID}/p07-g.webm`;
    const plan = planificarLimpieza(
      entrada({
        finales: [{ ruta, creado: hace(500) }],
        idsExistentes: new Set([ID]),
      }),
    );
    expect(plan.finalesHuerfanos).toEqual([]);
  });

  it("reporta filas con ruta en pending/ aunque el objeto ya no exista", () => {
    const ruta = `pending/${ID}/p07-h.webm`;
    const plan = planificarLimpieza(entrada({ filasPendientes: [ruta] }));
    expect(plan.pendientesConFila).toEqual([ruta]);
    expect(plan.borrar).toEqual([]);
  });
});
