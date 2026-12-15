// Ronda de correcciones 1 de Task 12: rutas estrictas (I-4) y reintento acotado (M-5).
import { describe, expect, it } from "vitest";
import { submitSurvey } from "./submit";
import { crearAlmacenEnviosFalso } from "./submit-store.test-helper";
import {
  BASE,
  CODIGO_PREVIO,
  CONDICIONAL,
  ID,
  META,
  RESPUESTAS_CONDICIONALES,
  RUTA_BASE,
  RUTA_COND,
  RUTA_FINAL_BASE,
  SEGUNDOS_OK,
  UUID_A,
  UUID_B,
  almacenCon,
  entrada,
  error,
  filaPrevia,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

const CONDICIONAL_AUDIO = {
  questionKey: CONDICIONAL,
  path: RUTA_COND,
  mime: "audio/webm",
  durationS: 5,
  sizeBytes: META.sizeBytes,
};

describe("I-4: rutas estrictas y borrado solo de lo listado", () => {
  it("rechaza una ruta con '..' con 400 y no guarda nada", async () => {
    const almacen = almacenCon();
    const ruta = `pending/${ID}/../${BASE}-${UUID_A}.webm`;
    const e = await error(
      submitSurvey(entrada({ audios: [{ ...entrada().audios[0], path: ruta }] }), "por_casarse", almacen, SEGUNDOS_OK),
    );
    expect(e.estado).toBe(400);
    expect(almacen.filas).toHaveLength(0);
  });

  it("rechaza una extensión fuera de la lista con 400", async () => {
    const almacen = almacenCon();
    const ruta = `pending/${ID}/${BASE}-${UUID_A}.exe`;
    const e = await error(
      submitSurvey(entrada({ audios: [{ ...entrada().audios[0], path: ruta }] }), "por_casarse", almacen, SEGUNDOS_OK),
    );
    expect(e.estado).toBe(400);
  });

  it("no borra un descartado que no está en listarPendientes", async () => {
    const almacen = almacenCon();
    const r = await submitSurvey(
      entrada({
        answers: { p23: "no", [CONDICIONAL]: "texto", [BASE]: "hola" },
        audios: [CONDICIONAL_AUDIO, entrada().audios[0]],
      }),
      "por_casarse",
      almacen,
      SEGUNDOS_OK,
    );
    expect(r.code).toBeTruthy();
    expect(almacen.borrados).toEqual([]);
  });
});

describe("M-5: el reintento solo mueve audios presentes en pending/", () => {
  it("con el envío ya guardado, no mueve ni falla por audios que ya no están en pending/", async () => {
    const almacen = almacenCon();
    almacen.filas.push(filaPrevia());
    almacen.pendientes.delete(RUTA_BASE);
    almacen.finales.set(RUTA_FINAL_BASE, META);
    const r = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(r.code).toBe(CODIGO_PREVIO);
    expect(almacen.finales.size).toBe(1);
  });

  it("en el reintento mueve solo el audio que sigue en pending/", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META });
    almacen.filas.push(filaPrevia());
    await submitSurvey(
      entrada({ answers: RESPUESTAS_CONDICIONALES, audios: [entrada().audios[0], CONDICIONAL_AUDIO] }),
      "por_casarse",
      almacen,
      SEGUNDOS_OK,
    );
    expect(almacen.finales.has(RUTA_FINAL_BASE)).toBe(true);
    expect(almacen.finales.has(`final/${ID}/${CONDICIONAL}-${UUID_B}.webm`)).toBe(false);
    expect(almacen.filas).toHaveLength(1);
  });
});
