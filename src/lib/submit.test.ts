import { describe, expect, it } from "vitest";
import { signSessionToken } from "./session";
import { submitSurvey } from "./submit";
import { crearAlmacenEnviosFalso } from "./submit-store.test-helper";
import {
  BASE,
  EMITIDO,
  ID,
  META,
  OTRO,
  RUTA_BASE,
  SEGUNDOS_OK,
  UUID_A,
  UUID_B,
  almacenCon,
  entrada,
  error,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

describe("submitSurvey: sesión y tiempo", () => {
  it("rechaza un token inválido con 401", async () => {
    const e = await error(
      submitSurvey(entrada({ sessionToken: "x.y" }), "por_casarse", almacenCon(), SEGUNDOS_OK),
    );
    expect(e.estado).toBe(401);
  });

  it("rechaza un submissionId distinto al del token", async () => {
    const e = await error(
      submitSurvey(entrada({ submissionId: OTRO }), "por_casarse", almacenCon(), SEGUNDOS_OK),
    );
    expect(e.estado).toBe(400);
  });

  it("rechaza un envío a menos de 20 s de la emisión con 400", async () => {
    const e = await error(
      submitSurvey(entrada(), "por_casarse", almacenCon(), EMITIDO + 19_999),
    );
    expect(e.estado).toBe(400);
    expect(e.message).toContain("demasiado rápido");
  });

  it("acepta un envío a los 20 s exactos", async () => {
    const r = await submitSurvey(entrada(), "por_casarse", almacenCon(), EMITIDO + 20_000);
    expect(r.code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  });
});

describe("submitSurvey: audios", () => {
  it("guarda la fila y mueve el audio de pending/ a su ruta final", async () => {
    const almacen = almacenCon();
    await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(almacen.filas).toHaveLength(1);
    expect(almacen.filas[0].audios[0].storagePath).toBe(`final/${ID}/${BASE}-${UUID_A}.webm`);
    expect(almacen.finales.has(`final/${ID}/${BASE}-${UUID_A}.webm`)).toBe(true);
    expect(almacen.pendientes.has(RUTA_BASE)).toBe(false);
  });

  it("rechaza un audio que no existe en pending/ con 400", async () => {
    const almacen = crearAlmacenEnviosFalso();
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
    expect(almacen.filas).toHaveLength(0);
  });

  it("rechaza un audio de tamaño distinto con 400", async () => {
    const almacen = crearAlmacenEnviosFalso({
      [RUTA_BASE]: { sizeBytes: 999, mime: "audio/webm" },
    });
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
  });

  it("rechaza un audio con MIME distinto con 400", async () => {
    const almacen = crearAlmacenEnviosFalso({
      [RUTA_BASE]: { sizeBytes: META.sizeBytes, mime: "audio/ogg" },
    });
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
  });

  it("rechaza una ruta de audio que pertenece a otro envío", async () => {
    const ruta = `pending/${OTRO}/${BASE}-${UUID_A}.webm`;
    const almacen = crearAlmacenEnviosFalso({ [ruta]: META });
    const e = await error(
      submitSurvey(
        entrada({ audios: [{ ...entrada().audios[0], path: ruta }] }),
        "por_casarse",
        almacen,
        SEGUNDOS_OK,
      ),
    );
    expect(e.estado).toBe(400);
  });

  it("no mueve archivos pending que el envío no referencia", async () => {
    const extra = `pending/${ID}/${BASE}-${UUID_B}.webm`;
    const almacen = crearAlmacenEnviosFalso({ [RUTA_BASE]: META, [extra]: META });
    await submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK);
    expect(almacen.pendientes.has(extra)).toBe(true);
    expect(almacen.finales.size).toBe(1);
  });

  it("rechaza si el envío tiene más de 40 pendientes en el servidor", async () => {
    const muchos: Record<string, { sizeBytes: number; mime: string }> = {};
    for (let i = 0; i < 41; i++) {
      muchos[`pending/${ID}/${BASE}-${String(i).padStart(12, "0")}-4000-8000-000000000000.webm`] = META;
    }
    const almacen = crearAlmacenEnviosFalso({ ...muchos, [RUTA_BASE]: META });
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
  });

  it("con fallo de almacenamiento responde 503", async () => {
    const almacen = almacenCon();
    almacen.fallos.listar = true;
    const e = await error(submitSurvey(entrada(), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(503);
  });

  it("firma de sesión de otro proceso no basta: el token debe ser del mismo envío", async () => {
    const token = signSessionToken(OTRO, EMITIDO);
    const e = await error(
      submitSurvey(entrada({ sessionToken: token }), "por_casarse", almacenCon(), SEGUNDOS_OK),
    );
    expect(e.estado).toBe(400);
  });
});
