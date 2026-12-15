// Ronda de correcciones 2 de Task 12: compensación tras fallos de la RPC (R-1, R-2, R-5).
import { afterEach, describe, expect, it, vi } from "vitest";
import { submitSurvey } from "./submit";
import {
  BASE,
  CODIGO_PREVIO,
  ID,
  RUTA_BASE,
  RUTA_FINAL_BASE,
  SEGUNDOS_OK,
  UUID_A,
  almacenCon,
  entrada,
  error,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

afterEach(() => {
  vi.restoreAllMocks();
});

describe("R-1: la compensación corre aunque la consulta de código falle", () => {
  it("buscarCodigo falla tras la RPC fallida: devuelve los audios a pending/ y responde 503", async () => {
    const almacen = almacenCon();
    almacen.fallos.guardar = true;
    const buscarOriginal = almacen.buscarCodigo;
    let llamadas = 0;
    almacen.buscarCodigo = async (id) => {
      llamadas += 1;
      if (llamadas > 1) throw new Error("fallo simulado");
      return buscarOriginal(id);
    };
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(503);
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(true);
    expect(almacen.finales.size).toBe(0);
  });
});

describe("R-5: fallo al devolver audios a pending/", () => {
  it("responde 503 con el identificador de reintento y registra sin datos personales", async () => {
    const almacen = almacenCon();
    almacen.fallos.guardar = true;
    const moverOriginal = almacen.moverAudio;
    almacen.moverAudio = async (origen, destino) => {
      if (origen.startsWith("final/")) throw new Error("fallo simulado");
      return moverOriginal(origen, destino);
    };
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(503);
    expect(e.message).toContain(ID);
    expect(log).toHaveBeenCalledTimes(1);
    const texto = String(log.mock.calls[0]?.[0]);
    expect(texto).toContain(ID);
    expect(texto).toContain("1");
    expect(texto).not.toContain(UUID_A);
    expect(texto).not.toContain(BASE);
    expect(texto).not.toMatch(/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/);
  });
});

describe("R-2: RPC en vuelo", () => {
  it("la RPC lanza pero la consulta posterior encuentra el código: responde ese código y no devuelve audios", async () => {
    const almacen = almacenCon();
    almacen.guardarEnvio = async () => {
      throw new Error("tiempo agotado");
    };
    const buscarOriginal = almacen.buscarCodigo;
    let llamadas = 0;
    almacen.buscarCodigo = async (id) => {
      llamadas += 1;
      if (llamadas === 1) return buscarOriginal(id);
      return CODIGO_PREVIO;
    };
    const r = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(r.code).toBe(CODIGO_PREVIO);
    expect(almacen.finales.has(RUTA_FINAL_BASE)).toBe(true);
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(false);
  });
});
