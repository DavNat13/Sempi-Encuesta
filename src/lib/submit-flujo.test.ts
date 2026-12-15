import { describe, expect, it } from "vitest";
import { signSessionToken } from "./session";
import { submitSurvey } from "./submit";
import { crearAlmacenEnviosFalso } from "./submit-store.test-helper";
import {
  BASE,
  CONDICIONAL,
  EMITIDO,
  ID,
  META,
  OTRO,
  RUTA_BASE,
  RUTA_COND,
  SEGUNDOS_OK,
  UUID_B,
  almacenCon,
  entrada,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

describe("submitSurvey: condicionales", () => {
  it("con p23 'no' descarta respuestas y audios condicionales y borra sus archivos", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META, [RUTA_COND]: META });
    await submitSurvey(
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
    );
    const fila = almacen.filas[0];
    expect(fila.answers).toEqual({ p23: "no", [BASE]: "hola" });
    expect(fila.audios.map((a) => a.questionKey)).toEqual([BASE]);
    expect(fila.hasStationery).toBe(false);
    expect(almacen.borrados).toContain(RUTA_COND);
  });
});

describe("submitSurvey: idempotencia y aislamiento", () => {
  it("el mismo submissionId dos veces devuelve el mismo código y deja una fila", async () => {
    const almacen = almacenCon();
    const primero = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    const segundo = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(segundo.code).toBe(primero.code);
    expect(almacen.filas).toHaveLength(1);
  });

  it("dos envíos distintos no se mezclan", async () => {
    const almacen = almacenCon();
    const otroBase = `pending/${OTRO}/${BASE}-${UUID_B}.webm`;
    almacen.pendientes.set(otroBase, META);
    const a = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    const b = await submitSurvey(
      entrada({
        submissionId: OTRO,
        sessionToken: signSessionToken(OTRO, EMITIDO),
        audios: [{ ...entrada().audios[0], path: otroBase }],
      }),
      "por_casarse",
      almacen,
      SEGUNDOS_OK,
    );
    expect(a.code).not.toBe(b.code);
    expect(almacen.filas.map((f) => f.id)).toEqual([ID, OTRO]);
    expect(almacen.filas[1].audios[0].storagePath).toBe(`final/${OTRO}/${BASE}-${UUID_B}.webm`);
  });

  it("reintento tras fallo al mover: completa el movimiento sin duplicar la fila", async () => {
    const almacen = almacenCon();
    almacen.fallos.mover = true;
    await expect(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK)).rejects.toThrow();
    almacen.fallos.mover = false;
    const r = await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(almacen.filas).toHaveLength(1);
    expect(r.code).toBe(almacen.filas[0].code);
    expect(almacen.finales.size).toBe(1);
  });
});
