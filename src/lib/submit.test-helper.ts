// Datos y ayudas compartidas por las pruebas de submitSurvey. Sin red.
import { afterEach, beforeEach } from "vitest";
import { getQuestions } from "./questions";
import { signSessionToken } from "./session";
import { ErrorEnvio, type EntradaEnvio } from "./submit";
import type { FilaEnvio } from "./submit-store";
import { crearAlmacenEnviosFalso, type AlmacenEnviosFalso } from "./submit-store.test-helper";

export const ID = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
export const OTRO = "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f";
export const UUID_A = "9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b";
export const UUID_B = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a";
export const EMITIDO = 1_800_000_000_000;
export const SEGUNDOS_OK = EMITIDO + 25_000;
export const BASE = getQuestions("por_casarse")[0].key;
export const CONDICIONAL = "p24";
export const RUTA_BASE = `pending/${ID}/${BASE}-${UUID_A}.webm`;
export const RUTA_COND = `pending/${ID}/${CONDICIONAL}-${UUID_B}.webm`;
export const META = { sizeBytes: 2048, mime: "audio/webm" };

const SECRETO = "secreto-de-prueba-largo-0123456789-abcdef";

// Fija el secreto de firma para cada prueba y lo restaura al terminar.
export function usarSecretoDePrueba(): void {
  const original = process.env.SESSION_SECRET;
  beforeEach(() => {
    process.env.SESSION_SECRET = SECRETO;
  });
  afterEach(() => {
    if (original === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = original;
  });
}

export function entrada(extra: Partial<EntradaEnvio> = {}): EntradaEnvio {
  return {
    sessionToken: signSessionToken(ID, EMITIDO),
    submissionId: ID,
    consentVersion: "v1",
    answers: { [BASE]: "hola" },
    pieces: [],
    satisfaction: 4,
    audios: [
      {
        questionKey: BASE,
        path: RUTA_BASE,
        mime: "audio/webm",
        durationS: 12,
        sizeBytes: META.sizeBytes,
      },
    ],
    website: "",
    ...extra,
  };
}

export function almacenCon(): AlmacenEnviosFalso {
  return crearAlmacenEnviosFalso({ [RUTA_BASE]: META });
}

// Espera un rechazo y devuelve el ErrorEnvio para inspeccionar estado y mensaje.
export async function error(promesa: Promise<unknown>): Promise<ErrorEnvio> {
  try {
    await promesa;
  } catch (e) {
    if (e instanceof ErrorEnvio) return e;
    throw e;
  }
  throw new Error("Se esperaba un ErrorEnvio");
}

export const CODIGO_PREVIO = "AB23CD45";
export const RUTA_FINAL_BASE = `final/${ID}/${BASE}-${UUID_A}.webm`;
export const RESPUESTAS_CONDICIONALES = { p23: "si", [CONDICIONAL]: "texto", [BASE]: "hola" };

// Fila de un envío ya guardado con ese id (otro intento que ganó la carrera).
export function filaPrevia(): FilaEnvio {
  return {
    id: ID,
    code: CODIGO_PREVIO,
    section: "por_casarse",
    consentVersion: "v1",
    consentAt: new Date(EMITIDO),
    answers: { [BASE]: "hola" },
    pieces: [],
    satisfaction: 4,
    hasStationery: null,
    ageRange: null,
    audios: [],
  };
}
