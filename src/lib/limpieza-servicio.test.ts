import { describe, expect, it } from "vitest";
import { ejecutarLimpieza } from "./limpieza-servicio";
import { crearAlmacenLimpiezaFalso } from "./limpieza-almacen.test-helper";

const AHORA = Date.parse("2026-12-15T12:00:00Z");
const hace = (horas: number) => new Date(AHORA - horas * 3600_000);
const ID = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const OTRO = "7d1e2f3a-4b5c-4d6e-8f70-123456789abc";
const VIEJO = `pending/${ID}/p07-viejo.webm`;
const RECIENTE = `pending/${ID}/p08-nuevo.webm`;
const CONFILA = `pending/${ID}/p09-con-fila.webm`;
const FINAL_HUERFANO = `final/${OTRO}/p10-huerfano.webm`;

function dependencias(almacen = crearAlmacenLimpiezaFalso(datos())) {
  const informes: string[] = [];
  return {
    almacen,
    informes,
    deps: {
      almacen,
      ahora: () => AHORA,
      escribirInforme: async (texto: string) => {
        informes.push(texto);
      },
    },
  };
}

function datos() {
  return {
    pendientes: [
      { ruta: VIEJO, creado: hace(30) },
      { ruta: RECIENTE, creado: hace(1) },
      { ruta: CONFILA, creado: hace(50) },
    ],
    finales: [{ ruta: FINAL_HUERFANO, creado: hace(400) }],
    idsExistentes: [ID],
    filasPendientes: [CONFILA],
  };
}

describe("ejecutarLimpieza", () => {
  it("borra solo el pending antiguo sin fila y devuelve conteos", async () => {
    const { deps, almacen } = dependencias();
    const resumen = await ejecutarLimpieza(deps);
    expect(almacen.borrados).toEqual([VIEJO]);
    expect(resumen).toEqual({
      revisados: 4,
      borrados: 1,
      finalesHuerfanos: 1,
      pendientesConFila: 1,
    });
  });

  it("nunca borra finales huerfanos, solo los lista en el informe", async () => {
    const { deps, almacen, informes } = dependencias();
    await ejecutarLimpieza(deps);
    expect(almacen.borrados).not.toContain(FINAL_HUERFANO);
    expect(informes).toHaveLength(1);
    expect(informes[0]).toContain(FINAL_HUERFANO);
    expect(informes[0]).toContain(CONFILA);
  });

  it("no deja pasar un fallo de borrado sin informar", async () => {
    const almacen = crearAlmacenLimpiezaFalso({ ...datos(), fallarBorrado: true });
    const { deps } = dependencias(almacen);
    await expect(ejecutarLimpieza(deps)).rejects.toThrow();
  });

  it("si el informe no se puede escribir, la limpieza sigue y se registra", async () => {
    const { deps, almacen } = dependencias();
    const conFallo = {
      ...deps,
      escribirInforme: async () => {
        throw new Error("disco lleno");
      },
    };
    const resumen = await ejecutarLimpieza(conFallo);
    expect(almacen.borrados).toEqual([VIEJO]);
    expect(resumen.borrados).toBe(1);
  });
});
