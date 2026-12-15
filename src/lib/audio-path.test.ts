import { describe, expect, it } from "vitest";
import { getQuestions } from "./questions";
import { buildPendingPath, esClaveDePregunta, normalizeMime } from "./audio-path";

const SUB = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const CLAVE = getQuestions("casados")[0].key;

describe("normalizeMime", () => {
  it("quita los parámetros y normaliza mayúsculas y espacios", () => {
    expect(normalizeMime("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(normalizeMime(" AUDIO/WebM ")).toBe("audio/webm");
    expect(normalizeMime("audio/ogg;codecs=opus")).toBe("audio/ogg");
    expect(normalizeMime("audio/mp4")).toBe("audio/mp4");
  });

  it("devuelve null para tipos fuera de la lista permitida", () => {
    expect(normalizeMime("video/mp4")).toBeNull();
    expect(normalizeMime("text/html")).toBeNull();
    expect(normalizeMime("")).toBeNull();
  });
});

describe("buildPendingPath", () => {
  it("construye pending/{submission_id}/{question_key}-{uuid}.{ext}", () => {
    const ruta = buildPendingPath(SUB, CLAVE, "audio/webm");
    expect(ruta).toMatch(
      new RegExp(`^pending/${SUB}/${CLAVE}-[0-9a-f-]{36}\\.webm$`),
    );
  });

  it("usa la extensión correspondiente a cada formato", () => {
    expect(buildPendingPath(SUB, CLAVE, "audio/mp4")).toMatch(/\.m4a$/);
    expect(buildPendingPath(SUB, CLAVE, "audio/ogg")).toMatch(/\.ogg$/);
  });

  it("genera un uuid distinto en cada llamada", () => {
    expect(buildPendingPath(SUB, CLAVE, "audio/webm")).not.toBe(
      buildPendingPath(SUB, CLAVE, "audio/webm"),
    );
  });

  it("rechaza un id de envío que no es UUID", () => {
    expect(() => buildPendingPath("../otro", CLAVE, "audio/webm")).toThrow();
  });
});

describe("esClaveDePregunta", () => {
  it("acepta claves de las dos secciones y rechaza una desconocida", () => {
    expect(esClaveDePregunta(CLAVE)).toBe(true);
    expect(esClaveDePregunta(getQuestions("por_casarse")[0].key)).toBe(true);
    expect(esClaveDePregunta("p99")).toBe(false);
    expect(esClaveDePregunta("../p02")).toBe(false);
  });
});
