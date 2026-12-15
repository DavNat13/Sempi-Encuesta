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
  return { almacen, ahora: () => AHORA };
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
  it("borra solo el pending antiguo sin fila y devuelve conteos y rutas", async () => {
    const almacen = crearAlmacenLimpiezaFalso(datos());
    const resumen = await ejecutarLimpieza(dependencias(almacen));
    expect(almacen.borrados).toEqual([VIEJO]);
    expect(resumen).toEqual({
      revisados: 4,
      borrados: 1,
      finalesHuerfanos: [FINAL_HUERFANO],
      pendientesConFila: [CONFILA],
    });
  });

  it("nunca borra finales huerfanos, solo los devuelve como rutas", async () => {
    const almacen = crearAlmacenLimpiezaFalso(datos());
    const resumen = await ejecutarLimpieza(dependencias(almacen));
    expect(almacen.borrados).not.toContain(FINAL_HUERFANO);
    expect(resumen.finalesHuerfanos).toContain(FINAL_HUERFANO);
    expect(resumen.pendientesConFila).toContain(CONFILA);
  });

  it("no deja pasar un fallo de borrado sin informar", async () => {
    const almacen = crearAlmacenLimpiezaFalso({ ...datos(), fallarBorrado: true });
    await expect(ejecutarLimpieza(dependencias(almacen))).rejects.toThrow();
  });
});
