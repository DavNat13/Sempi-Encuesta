// Ronda de correcciones 1 de Task 12: orden de operaciones, compensación e idempotencia.
import { describe, expect, it } from "vitest";
import { submitSurvey } from "./submit";
import { crearAlmacenEnviosFalso } from "./submit-store.test-helper";
import {
  BASE,
  CODIGO_PREVIO,
  CONDICIONAL,
  META,
  RESPUESTAS_CONDICIONALES,
  RUTA_BASE,
  RUTA_COND,
  RUTA_FINAL_BASE,
  SEGUNDOS_OK,
  almacenCon,
  entrada,
  error,
  filaPrevia,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

describe("I-1: los descartados solo se borran tras confirmar el envío", () => {
  it("si la verificación falla, no borra ningún archivo", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_COND]: META });
    const e = await error(
      submitSurvey(
        entrada({
          answers: { p23: "no", [CONDICIONAL]: "texto", [BASE]: "hola" },
          audios: [
            { questionKey: CONDICIONAL, path: RUTA_COND, mime: "audio/webm", durationS: 5, sizeBytes: META.sizeBytes },
            entrada().audios[0],
          ],
        }),
        "por_casarse",
        almacen,
        SEGUNDOS_OK,
      ),
    );
    expect(e.estado).toBe(400);
    expect(almacen.borrados).toEqual([]);
  });
});

describe("I-2: idempotencia cuando otro envío gana la carrera", () => {
  it("si la verificación falla porque otro envío ya guardó, devuelve su código", async () => {
    const almacen = almacenCon();
    const listarOriginal = almacen.listarPendientes;
    almacen.listarPendientes = async (id) => {
      // Simula el otro envío: guarda la fila y mueve el audio mientras este verifica.
      almacen.filas.push(filaPrevia());
      almacen.pendientes.delete(RUTA_BASE);
      return listarOriginal(id);
    };
    const r = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(r.code).toBe(CODIGO_PREVIO);
    expect(almacen.filas).toHaveLength(1);
  });
});

describe("I-3: mover a final/ antes de la RPC, con compensación", () => {
  it("el audio ya está en final/ cuando se llama a la RPC", async () => {
    const almacen = almacenCon();
    let enFinalAlGuardar = false;
    almacen.guardarEnvio = async (fila) => {
      enFinalAlGuardar = almacen.finales.has(RUTA_FINAL_BASE);
      almacen.filas.push(fila);
      return { code: fila.code };
    };
    await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(enFinalAlGuardar).toBe(true);
  });

  it("si la RPC falla, los audios vuelven a pending/ y responde 503", async () => {
    const almacen = almacenCon();
    almacen.fallos.guardar = true;
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(503);
    expect(almacen.filas).toHaveLength(0);
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(true);
    expect(almacen.finales.size).toBe(0);
  });

  it("si un movimiento falla, devuelve a pending/ los ya movidos y responde 503", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META, [RUTA_COND]: META });
    const moverOriginal = almacen.moverAudio;
    let llamadas = 0;
    almacen.moverAudio = async (origen, destino) => {
      llamadas += 1;
      if (llamadas === 2) throw new Error("fallo simulado");
      return moverOriginal(origen, destino);
    };
    const e = await error(
      submitSurvey(
        entrada({
          answers: RESPUESTAS_CONDICIONALES,
          audios: [
            entrada().audios[0],
            { questionKey: CONDICIONAL, path: RUTA_COND, mime: "audio/webm", durationS: 5, sizeBytes: META.sizeBytes },
          ],
        }),
        "por_casarse",
        almacen,
        SEGUNDOS_OK,
      ),
    );
    expect(e.estado).toBe(503);
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(true);
    expect(almacen.finales.size).toBe(0);
  });

  it("si la RPC falla pero el envío sí quedó guardado, devuelve su código sin deshacer", async () => {
    const almacen = almacenCon();
    almacen.guardarEnvio = async (fila) => {
      almacen.filas.push(fila);
      throw new Error("tiempo agotado");
    };
    const r = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(r.code).toBe(almacen.filas[0].code);
    expect(almacen.finales.has(RUTA_FINAL_BASE)).toBe(true);
  });
});
