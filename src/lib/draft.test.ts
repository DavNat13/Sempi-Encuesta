import { describe, expect, it } from "vitest";
import { type Almacen, claveDraft, clearDraft, loadDraft, saveDraft } from "./draft";

function almacenFalso(): Almacen & { mapa: Map<string, string> } {
  const mapa = new Map<string, string>();
  return {
    mapa,
    getItem: (clave) => (mapa.has(clave) ? (mapa.get(clave) as string) : null),
    setItem: (clave, valor) => {
      mapa.set(clave, String(valor));
    },
    removeItem: (clave) => {
      mapa.delete(clave);
    },
  };
}

const BORRADOR = {
  answers: { p01: "Ana", p23: "si" },
  audios: { p24: "pending/abc/p24-uuid.webm" },
};

describe("claveDraft", () => {
  it("usa la clave versionada por sección", () => {
    expect(claveDraft("casados")).toBe("sempi-draft-v1-casados");
    expect(claveDraft("por_casarse")).toBe("sempi-draft-v1-por_casarse");
  });
});

describe("saveDraft y loadDraft", () => {
  it("hace ida y vuelta con las mismas respuestas y audios", () => {
    const almacen = almacenFalso();
    expect(saveDraft("por_casarse", BORRADOR, almacen)).toBe(true);
    expect(loadDraft("por_casarse", almacen)).toEqual(BORRADOR);
  });

  it("devuelve null si no hay borrador guardado", () => {
    expect(loadDraft("casados", almacenFalso())).toBeNull();
  });

  it("devuelve null si la versión guardada no coincide", () => {
    const almacen = almacenFalso();
    almacen.setItem(
      claveDraft("casados"),
      JSON.stringify({ version: 2, section: "casados", ...BORRADOR }),
    );
    expect(loadDraft("casados", almacen)).toBeNull();
  });

  it("devuelve null si el JSON guardado está dañado", () => {
    const almacen = almacenFalso();
    almacen.setItem(claveDraft("casados"), "{no es json");
    expect(loadDraft("casados", almacen)).toBeNull();
  });

  it("devuelve null si la forma de los datos no es válida", () => {
    const almacen = almacenFalso();
    almacen.setItem(
      claveDraft("casados"),
      JSON.stringify({ version: 1, section: "casados", answers: 5, audios: {} }),
    );
    expect(loadDraft("casados", almacen)).toBeNull();
  });

  it("devuelve null si la sección guardada no es la pedida", () => {
    const almacen = almacenFalso();
    almacen.setItem(
      claveDraft("casados"),
      JSON.stringify({ version: 1, section: "por_casarse", ...BORRADOR }),
    );
    expect(loadDraft("casados", almacen)).toBeNull();
  });

  it("mantiene los borradores de cada sección por separado", () => {
    const almacen = almacenFalso();
    saveDraft("casados", { answers: { p01: "A" }, audios: {} }, almacen);
    saveDraft("por_casarse", { answers: { p01: "B" }, audios: {} }, almacen);
    expect(loadDraft("casados", almacen)?.answers.p01).toBe("A");
    expect(loadDraft("por_casarse", almacen)?.answers.p01).toBe("B");
  });

  it("devuelve false si el almacenamiento falla al guardar", () => {
    const almacen = almacenFalso();
    almacen.setItem = () => {
      throw new Error("cuota llena");
    };
    expect(saveDraft("casados", BORRADOR, almacen)).toBe(false);
  });

  it("devuelve null si el almacenamiento falla al leer", () => {
    const almacen = almacenFalso();
    almacen.getItem = () => {
      throw new Error("acceso denegado");
    };
    expect(loadDraft("casados", almacen)).toBeNull();
  });
});

describe("clearDraft", () => {
  it("elimina el borrador de la sección", () => {
    const almacen = almacenFalso();
    saveDraft("casados", BORRADOR, almacen);
    clearDraft("casados", almacen);
    expect(loadDraft("casados", almacen)).toBeNull();
    expect(almacen.mapa.has(claveDraft("casados"))).toBe(false);
  });
});
