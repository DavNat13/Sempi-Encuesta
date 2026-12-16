import { describe, expect, it } from "vitest";
import { ejecutarCodigo, ejecutarCorte } from "./retencion-servicio";
import type { AlmacenRetencion, EnvioRetencion, FilaAudioRetencion } from "./retencion-tipos";
import type { ObjetoAudio } from "./limpieza-tipos";

const CORTE = new Date("2026-06-30T00:00:00Z");
const ANTES = new Date("2026-01-10T12:00:00Z");
const DESPUES = new Date("2026-09-01T12:00:00Z");

// Almacén falso en memoria: registra lo que se borra para comprobar que la simulación no borra nada.
function almacenFalso() {
  const envios: EnvioRetencion[] = [
    { id: "a1111111-0000-4000-8000-000000000001", code: "VIEJO01", creado: ANTES },
    { id: "b2222222-0000-4000-8000-000000000002", code: "NUEVO02", creado: DESPUES },
  ];
  const filas: FilaAudioRetencion[] = [
    { submissionId: envios[0].id, ruta: `pending/${envios[0].id}/q1.webm` },
    { submissionId: envios[1].id, ruta: `final/${envios[1].id}/q1.webm` },
  ];
  const objetos: ObjetoAudio[] = [
    { ruta: `pending/${envios[0].id}/q1.webm`, creado: ANTES },
    { ruta: `final/${envios[1].id}/q1.webm`, creado: DESPUES },
    { ruta: `final/${envios[0].id}/q2.webm`, creado: ANTES },
    { ruta: `final/${envios[0].id}/q3.webm`, creado: null },
  ];
  const borrados = { envios: [] as string[], objetos: [] as string[] };
  const almacen: AlmacenRetencion = {
    listarEnvios: async () => envios,
    listarFilasAudio: async () => filas,
    listarObjetos: async () => objetos,
    borrarEnvios: async (ids) => {
      borrados.envios.push(...ids);
    },
    borrarObjetos: async (rutas) => {
      borrados.objetos.push(...rutas);
    },
  };
  return { almacen, borrados, envios };
}

describe("ejecutarCorte", () => {
  it("la simulación calcula el plan y no borra nada", async () => {
    const { almacen, borrados, envios } = almacenFalso();
    const { plan, borrado } = await ejecutarCorte(almacen, CORTE, false);
    expect(borrado).toBe(false);
    expect(borrados).toEqual({ envios: [], objetos: [] });
    expect(plan.envios).toEqual([envios[0].id]);
    expect(plan.objetos).toHaveLength(2);
    expect(plan.sinFecha).toBe(1);
  });

  it("con confirmar borra solo lo anterior al corte y deja lo posterior", async () => {
    const { almacen, borrados, envios } = almacenFalso();
    const { borrado } = await ejecutarCorte(almacen, CORTE, true);
    expect(borrado).toBe(true);
    expect(borrados.envios).toEqual([envios[0].id]);
    expect(borrados.objetos).toEqual([
      `pending/${envios[0].id}/q1.webm`,
      `final/${envios[0].id}/q2.webm`,
    ]);
    expect(borrados.objetos.some((r) => r.includes(envios[1].id))).toBe(false);
  });
});

describe("ejecutarCodigo", () => {
  it("borra un envío por su código, con sus audios y objetos", async () => {
    const { almacen, borrados, envios } = almacenFalso();
    const resultado = await ejecutarCodigo(almacen, "NUEVO02", true);
    expect(resultado?.borrado).toBe(true);
    expect(borrados.envios).toEqual([envios[1].id]);
    expect(borrados.objetos).toEqual([`final/${envios[1].id}/q1.webm`]);
  });

  it("sin confirmar solo simula y devuelve el plan del envío", async () => {
    const { almacen, borrados } = almacenFalso();
    const resultado = await ejecutarCodigo(almacen, "VIEJO01", false);
    expect(resultado?.borrado).toBe(false);
    expect(resultado?.plan.objetos).toHaveLength(3);
    expect(borrados).toEqual({ envios: [], objetos: [] });
  });

  it("devuelve null si el código no existe y no borra nada", async () => {
    const { almacen, borrados } = almacenFalso();
    expect(await ejecutarCodigo(almacen, "NOEXISTE", true)).toBeNull();
    expect(borrados).toEqual({ envios: [], objetos: [] });
  });
});
