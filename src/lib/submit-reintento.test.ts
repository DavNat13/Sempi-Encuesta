// Ronda de correcciones 3 de Task 12: reintento sin fila con audios mezclados entre pending/ y final/ (R-A).
import { afterEach, describe, expect, it, vi } from "vitest";
import { submitSurvey } from "./submit";
import { crearAlmacenEnviosFalso } from "./submit-store.test-helper";
import {
  BASE,
  CONDICIONAL,
  ID,
  META,
  RESPUESTAS_CONDICIONALES,
  RUTA_COND,
  RUTA_FINAL_BASE,
  SEGUNDOS_OK,
  UUID_B,
  entrada,
  error,
  usarSecretoDePrueba,
} from "./submit.test-helper";

usarSecretoDePrueba();

afterEach(() => {
  vi.restoreAllMocks();
});

const RUTA_FINAL_COND = `final/${ID}/${CONDICIONAL}-${UUID_B}.webm`;
const AUDIO_COND = {
  questionKey: CONDICIONAL,
  path: RUTA_COND,
  mime: "audio/webm",
  durationS: 5,
  sizeBytes: META.sizeBytes,
};
// Función y no constante: entrada() firma la sesión y necesita SESSION_SECRET del beforeEach.
const dosAudios = () => ({
  answers: RESPUESTAS_CONDICIONALES,
  audios: [entrada().audios[0], AUDIO_COND],
});

describe("R-A: el reintento sin fila completa el envío con audios mezclados", () => {
  it("base en final/ y condicional en pending/: completa la fila con los dos audios", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_COND]: META });
    almacen.finales.set(RUTA_FINAL_BASE, META);
    const r = await submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK);
    expect(r.code).toBeTruthy();
    expect(almacen.filas).toHaveLength(1);
    expect(almacen.filas[0].audios.map((a) => a.questionKey).sort()).toEqual([BASE, CONDICIONAL].sort());
    expect(almacen.finales.has(RUTA_FINAL_COND)).toBe(true);
    expect(almacen.pendientes.size).toBe(0);
  });

  it("un audio ausente en pending/ y en final/ responde 400 y nombra su pregunta, sin mover nada", async () => {
    const almacen = crearAlmacenEnviosFalso({});
    almacen.finales.set(RUTA_FINAL_BASE, META);
    const e = await error(submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
    expect(e.message).toContain(CONDICIONAL);
    expect(almacen.filas).toHaveLength(0);
    expect(almacen.finales.has(RUTA_FINAL_BASE)).toBe(true);
  });

  it("un audio en final/ con tamaño distinto al declarado responde 400 y nombra esa pregunta", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA_COND]: META });
    almacen.finales.set(RUTA_FINAL_BASE, { sizeBytes: 1, mime: "audio/webm" });
    const e = await error(submitSurvey(entrada(dosAudios()), "por_casarse", almacen, SEGUNDOS_OK));
    expect(e.estado).toBe(400);
    expect(e.message).toContain(BASE);
    expect(almacen.filas).toHaveLength(0);
    expect(almacen.pendientes.has(RUTA_COND)).toBe(true);
  });
});
