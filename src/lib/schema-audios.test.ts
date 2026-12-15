import { describe, expect, it } from "vitest";
import { buildSubmissionSchema } from "./schema";

const MB = 1024 * 1024;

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
    path: "pending/sub-1/p02-abc.webm",
    mime: "audio/webm",
    durationS: 120,
    sizeBytes: 1 * MB,
    ...extra,
  };
}

const casados = buildSubmissionSchema("casados");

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
