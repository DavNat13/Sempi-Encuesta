import { describe, expect, it } from "vitest";
import { buildSubmissionSchema } from "./schema";

const MB = 1024 * 1024;
const SUB = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const UUID = "9d8c7b6a-5f4e-4d3c-8b2a-1e0f9a8b7c6d";

function envio(extra: Record<string, unknown> = {}) {
  return {
    sessionToken: "token-de-prueba",
    answers: {},
    pieces: [],
    satisfaction: null,
    audios: [],
    website: "",
    ...extra,
  };
}

function audio(extra: Record<string, unknown> = {}) {
  return {
    questionKey: "p02",
    path: `pending/${SUB}/p02-${UUID}.webm`,
    mime: "audio/webm",
    durationS: 120,
    sizeBytes: 1 * MB,
    ...extra,
  };
}

const casados = buildSubmissionSchema("casados");
const aceptado = (a: Record<string, unknown>) =>
  casados.safeParse(envio({ audios: [audio(a)] })).success;

describe("buildSubmissionSchema: audios", () => {
  it("acepta un audio válido", () => {
    expect(casados.safeParse(envio({ audios: [audio()] })).success).toBe(true);
  });

  it("acepta hasta 40 audios y rechaza 41", () => {
    const cuarenta = Array.from({ length: 40 }, () => audio());
    expect(casados.safeParse(envio({ audios: cuarenta })).success).toBe(true);
    const cuarentaYUno = [...cuarenta, audio()];
    expect(casados.safeParse(envio({ audios: cuarentaYUno })).success).toBe(false);
  });

  it("acepta 300 s y rechaza 301 s", () => {
    expect(casados.safeParse(envio({ audios: [audio({ durationS: 300 })] })).success).toBe(true);
    expect(casados.safeParse(envio({ audios: [audio({ durationS: 301 })] })).success).toBe(false);
  });

  it("acepta 10 MB exactos y rechaza 10 MB + 1 byte", () => {
    const ok = audio({ sizeBytes: 10 * MB });
    const mal = audio({ sizeBytes: 10 * MB + 1 });
    expect(casados.safeParse(envio({ audios: [ok] })).success).toBe(true);
    expect(casados.safeParse(envio({ audios: [mal] })).success).toBe(false);
  });

  it("rechaza un tipo MIME fuera de la lista permitida", () => {
    expect(casados.safeParse(envio({ audios: [audio({ mime: "video/mp4" })] })).success).toBe(false);
  });

  it("rechaza una clave de pregunta desconocida en un audio", () => {
    expect(casados.safeParse(envio({ audios: [audio({ questionKey: "p99" })] })).success).toBe(false);
  });

  it("rechaza claves extra dentro de un audio (estricto)", () => {
    expect(casados.safeParse(envio({ audios: [audio({ url: "https://x" })] })).success).toBe(false);
  });
});

describe("buildSubmissionSchema: ruta de audio", () => {
  it("acepta la ruta pending/{submission_id}/{question_key}-{uuid}.{ext} válida", () => {
    expect(aceptado({})).toBe(true);
    expect(aceptado({ mime: "audio/mp4", path: `pending/${SUB}/p02-${UUID}.m4a` })).toBe(true);
    expect(aceptado({ mime: "audio/mp4", path: `pending/${SUB}/p02-${UUID}.mp4` })).toBe(true);
    expect(aceptado({ mime: "audio/ogg", path: `pending/${SUB}/p02-${UUID}.ogg` })).toBe(true);
  });

  it("rechaza una ruta con ../ (salida del prefijo)", () => {
    expect(aceptado({ path: `pending/../p02-${UUID}.webm` })).toBe(false);
    expect(aceptado({ path: `pending/${SUB}/../p02-${UUID}.webm` })).toBe(false);
  });

  it("rechaza una ruta de otra sección (clave de la otra sección en la ruta)", () => {
    expect(aceptado({ path: `pending/${SUB}/p33-${UUID}.webm` })).toBe(false);
  });

  it("rechaza una ruta cuya clave no coincide con questionKey", () => {
    expect(aceptado({ path: `pending/${SUB}/p03-${UUID}.webm` })).toBe(false);
  });

  it("rechaza una ruta sin uuid o con prefijo distinto de pending/", () => {
    expect(aceptado({ path: `pending/${SUB}/p02-abc.webm` })).toBe(false);
    expect(aceptado({ path: `public/${SUB}/p02-${UUID}.webm` })).toBe(false);
  });

  it("rechaza una extensión que no coincide con el MIME", () => {
    expect(aceptado({ mime: "audio/webm", path: `pending/${SUB}/p02-${UUID}.ogg` })).toBe(false);
    expect(aceptado({ mime: "audio/ogg", path: `pending/${SUB}/p02-${UUID}.webm` })).toBe(false);
    expect(aceptado({ mime: "audio/mp4", path: `pending/${SUB}/p02-${UUID}.webm` })).toBe(false);
  });
});
