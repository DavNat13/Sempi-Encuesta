import { describe, expect, it } from "vitest";
import { getQuestions } from "./questions";
import {
  TIEMPO_MINIMO_ENVIO_MS,
  estadoP23,
  generarCodigoEnvio,
  rutaFinal,
  separarCondicionales,
} from "./submit-rules";

const ID = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const UUID_AUDIO = "9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b";
const RUTA = `pending/${ID}/p24-${UUID_AUDIO}.webm`;
const BASE = getQuestions("por_casarse")[0].key;

function audio(questionKey: string, path = RUTA) {
  return { questionKey, path, mime: "audio/webm", durationS: 10, sizeBytes: 1000 };
}

describe("submit-rules: tiempo mínimo", () => {
  it("exige 20 segundos desde la emisión", () => {
    expect(TIEMPO_MINIMO_ENVIO_MS).toBe(20_000);
  });
});

describe("submit-rules: ruta final", () => {
  it("pasa de pending/ a final/ con el mismo nombre de archivo", () => {
    expect(rutaFinal(RUTA, ID)).toBe(`final/${ID}/p24-${UUID_AUDIO}.webm`);
  });
});

describe("submit-rules: estado de p23", () => {
  it("es true con 'si', false con 'no' y null sin respuesta", () => {
    expect(estadoP23("por_casarse", { p23: "si" })).toBe(true);
    expect(estadoP23("por_casarse", { p23: "no" })).toBe(false);
    expect(estadoP23("por_casarse", {})).toBeNull();
  });

  it("es null en la sección casados", () => {
    expect(estadoP23("casados", { p23: "si" })).toBeNull();
  });
});

describe("submit-rules: separar condicionales", () => {
  it("con p23 'no' descarta respuestas y audios de las condicionales", () => {
    const r = separarCondicionales(
      "por_casarse",
      { p23: "no", p24: "texto", [BASE]: "hola" },
      [audio("p24"), audio(BASE, `pending/${ID}/${BASE}-${UUID_AUDIO}.webm`)],
    );
    expect(r.answers).toEqual({ p23: "no", [BASE]: "hola" });
    expect(r.audios.map((a) => a.questionKey)).toEqual([BASE]);
    expect(r.descartados).toEqual([RUTA]);
  });

  it("con p23 'si' no descarta nada", () => {
    const respuestas = { p23: "si", p24: "texto" };
    const r = separarCondicionales("por_casarse", respuestas, [audio("p24")]);
    expect(r.answers).toEqual(respuestas);
    expect(r.audios).toHaveLength(1);
    expect(r.descartados).toEqual([]);
  });

  it("en casados no descarta nada", () => {
    const r = separarCondicionales("casados", { p24: "x" }, []);
    expect(r.answers).toEqual({ p24: "x" });
    expect(r.descartados).toEqual([]);
  });
});

describe("submit-rules: código de envío", () => {
  it("genera 8 caracteres sin letras ni cifras ambiguas", () => {
    const codigo = generarCodigoEnvio();
    expect(codigo).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  });

  it("no repite códigos en llamadas seguidas", () => {
    const usados = new Set(Array.from({ length: 50 }, () => generarCodigoEnvio()));
    expect(usados.size).toBe(50);
  });
});
