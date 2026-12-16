// Envío con varios audios en paralelo: una sola listación por carpeta, movimientos
// simultáneos, y los mismos rechazos y compensación que antes (docs/08, S-01 y S-08).
import { afterEach, describe, expect, it, vi } from "vitest";
import { submitSurvey } from "./submit";
import { crearAlmacenEnviosFalso } from "./submit-store.test-helper";
import {
  CONDICIONAL,
  ID,
  META,
  RESPUESTAS_CONDICIONALES,
  RUTA_BASE,
  RUTA_COND,
  RUTA_FINAL_BASE,
  SEGUNDOS_OK,
  UUID_B,
  entrada,
  error,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

const AUDIO_COND = {
  questionKey: CONDICIONAL,
  path: RUTA_COND,
  mime: "audio/webm",
  durationS: 5,
  sizeBytes: META.sizeBytes,
};
const dosAudios = () => ({ answers: RESPUESTAS_CONDICIONALES, audios: [entrada().audios[0], AUDIO_COND] });
const RUTA_FINAL_COND = `final/${ID}/${CONDICIONAL}-${UUID_B}.webm`;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("listación única por carpeta", () => {
  it("lista pending/ y final/ una sola vez aunque haya dos audios", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META, [RUTA_COND]: META });
    const pendientes = vi.spyOn(almacen, "listarPendientes");
    const finales = vi.spyOn(almacen, "listarFinales");
    await submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK);
    expect(pendientes).toHaveBeenCalledTimes(1);
    expect(finales).toHaveBeenCalledTimes(1);
  });
});

describe("movimientos en paralelo", () => {
  it("mueve los dos audios a la vez, no uno tras otro", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META, [RUTA_COND]: META });
    const original = almacen.moverAudio;
    let enVuelo = 0;
    let maximo = 0;
    almacen.moverAudio = async (origen, destino) => {
      enVuelo += 1;
      maximo = Math.max(maximo, enVuelo);
      await new Promise((r) => setTimeout(r, 5));
      await original(origen, destino);
      enVuelo -= 1;
    };
    await submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK);
    expect(maximo).toBe(2);
    expect(almacen.finales.has(RUTA_FINAL_COND)).toBe(true);
    expect(almacen.finales.has(RUTA_FINAL_BASE)).toBe(true);
  });

  it("si un movimiento falla, espera a los demás y devuelve a pending/ los que sí se movieron", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META, [RUTA_COND]: META });
    const original = almacen.moverAudio;
    almacen.moverAudio = async (origen, destino) => {
      if (origen === RUTA_COND) throw new Error("fallo simulado");
      return original(origen, destino);
    };
    const e = await error(submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(503);
    expect(almacen.finales.size).toBe(0);
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(true);
    expect(almacen.filas).toHaveLength(0);
  });
});

describe("audios faltantes o no coincidentes con dos audios", () => {
  it("rechaza con 400 si falta un audio y no mueve ninguno", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META });
    const moverAudio = vi.spyOn(almacen, "moverAudio");
    const e = await error(submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
    expect(e.message).toBe(`Un audio no se subió completo: vuelve a grabar la pregunta ${CONDICIONAL}.`);
    expect(moverAudio).not.toHaveBeenCalled();
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(true);
  });

  it("rechaza con 400 si el tamaño de un audio no coincide", async () => {
    const almacen = crearAlmacenEnviosFalso({
      [RUTA_BASE]: META,
      [RUTA_COND]: { sizeBytes: META.sizeBytes + 1, mime: META.mime },
    });
    const e = await error(submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
    expect(e.message).toContain(`pregunta ${CONDICIONAL}`);
    expect(almacen.finales.size).toBe(0);
  });

  it("rechaza con 400 si el tipo MIME de un audio no coincide", async () => {
    const almacen = crearAlmacenEnviosFalso({
      [RUTA_BASE]: META,
      [RUTA_COND]: { sizeBytes: META.sizeBytes, mime: "audio/ogg" },
    });
    const e = await error(submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
    expect(almacen.filas).toHaveLength(0);
  });
});
