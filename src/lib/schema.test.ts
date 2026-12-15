import { describe, expect, it } from "vitest";
import { buildSubmissionSchema } from "./schema";
import { getQuestions, PIEZAS } from "./questions";
import type { Question } from "./questions";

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

const casados = buildSubmissionSchema("casados");
const porCasarse = buildSubmissionSchema("por_casarse");

function primera(section: "casados" | "por_casarse", tipo: Question["type"]) {
  const q = getQuestions(section).find((p) => p.type === tipo);
  if (!q) throw new Error(`Sin pregunta de tipo ${tipo}`);
  return q.key;
}

describe("buildSubmissionSchema: envío base", () => {
  it("acepta un envío vacío", () => {
    expect(casados.safeParse(envio()).success).toBe(true);
  });

  it("acepta una satisfacción válida entre 1 y 5", () => {
    for (const satisfaction of [1, 5]) {
      expect(casados.safeParse(envio({ satisfaction })).success).toBe(true);
    }
  });

  it("rechaza satisfacción 6", () => {
    expect(casados.safeParse(envio({ satisfaction: 6 })).success).toBe(false);
  });

  it("rechaza satisfacción 0 y decimales", () => {
    expect(casados.safeParse(envio({ satisfaction: 0 })).success).toBe(false);
    expect(casados.safeParse(envio({ satisfaction: 2.5 })).success).toBe(false);
  });

  it("rechaza claves extra en el envío (estricto)", () => {
    expect(casados.safeParse(envio({ extra: "x" })).success).toBe(false);
  });

  it("rechaza sin token de sesión", () => {
    expect(casados.safeParse(envio({ sessionToken: "" })).success).toBe(false);
  });
});

describe("buildSubmissionSchema: respuestas", () => {
  it("rechaza una clave de pregunta desconocida", () => {
    const r = casados.safeParse(envio({ answers: { p99: "hola" } }));
    expect(r.success).toBe(false);
  });

  it("rechaza una clave exclusiva de por_casarse (p33) en la sección casados", () => {
    expect(getQuestions("casados").some((c) => c.key === "p33")).toBe(false);
    const r = casados.safeParse(envio({ answers: { p33: "x" } }));
    expect(r.success).toBe(false);
  });

  it("acepta una clave exclusiva de por_casarse (p33) en su sección", () => {
    const r = porCasarse.safeParse(envio({ answers: { p33: "x" } }));
    expect(r.success).toBe(true);
  });

  it("rechaza un texto de 5.001 caracteres y acepta 5.000", () => {
    const key = primera("casados", "abierta");
    const ok = { [key]: "a".repeat(5000) };
    const mal = { [key]: "a".repeat(5001) };
    expect(casados.safeParse(envio({ answers: ok })).success).toBe(true);
    expect(casados.safeParse(envio({ answers: mal })).success).toBe(false);
  });

  it("acepta nombre o apodo con letras Unicode hasta 60 caracteres", () => {
    const key = primera("casados", "corto");
    const nombres = ["Zoë Ñuñez", "José", "Ángela Ñ"];
    for (const n of nombres) {
      expect(casados.safeParse(envio({ answers: { [key]: n } })).success).toBe(true);
    }
    const limite = "a".repeat(60);
    expect(casados.safeParse(envio({ answers: { [key]: limite } })).success).toBe(true);
  });

  it("rechaza nombre o apodo de 61 caracteres", () => {
    const key = primera("casados", "corto");
    const r = casados.safeParse(envio({ answers: { [key]: "a".repeat(61) } }));
    expect(r.success).toBe(false);
  });

  it("acepta un apodo con emoji (Ana \u{1F338})", () => {
    const key = primera("casados", "corto");
    expect(casados.safeParse(envio({ answers: { [key]: "Ana \u{1F338}" } })).success).toBe(true);
  });

  it("cuenta emojis por code point: 60 emojis se aceptan y 61 se rechazan", () => {
    const key = primera("casados", "corto");
    const sesenta = "\u{1F338}".repeat(60);
    expect([...sesenta].length).toBe(60);
    expect(casados.safeParse(envio({ answers: { [key]: sesenta } })).success).toBe(true);
    expect(casados.safeParse(envio({ answers: { [key]: "\u{1F338}".repeat(61) } })).success).toBe(false);
  });
});

describe("buildSubmissionSchema: piezas", () => {
  it("acepta piezas dentro de PIEZAS", () => {
    expect(casados.safeParse(envio({ pieces: [PIEZAS[0], PIEZAS[1]] })).success).toBe(true);
  });

  it("rechaza una pieza fuera de PIEZAS", () => {
    expect(casados.safeParse(envio({ pieces: ["Globo aerostático"] })).success).toBe(false);
  });

  it("rechaza piezas repetidas", () => {
    expect(casados.safeParse(envio({ pieces: [PIEZAS[0], PIEZAS[0]] })).success).toBe(false);
  });
});

describe("buildSubmissionSchema: honeypot", () => {
  it("rechaza el honeypot con valor", () => {
    expect(casados.safeParse(envio({ website: "http://spam.test" })).success).toBe(false);
  });
});
