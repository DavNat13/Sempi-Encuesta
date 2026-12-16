import { describe, expect, it } from "vitest";
import type { Almacen } from "./draft";
import {
  VERSION_CONSENTIMIENTO,
  guardarCodigoEnvio,
  guardarConsentimiento,
  leerCodigoEnvio,
  tieneConsentimiento,
} from "./sesion-publica";

function almacenFalso(): Almacen & { datos: Map<string, string> } {
  const datos = new Map<string, string>();
  return {
    datos,
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => void datos.set(clave, valor),
    removeItem: (clave) => void datos.delete(clave),
  };
}

describe("consentimiento de la sesión", () => {
  it("sin registro no hay consentimiento", () => {
    expect(tieneConsentimiento(almacenFalso())).toBe(false);
  });

  it("tras guardarlo, la misma versión lo reconoce", () => {
    const almacen = almacenFalso();
    expect(guardarConsentimiento(almacen)).toBe(true);
    expect(tieneConsentimiento(almacen)).toBe(true);
    expect(VERSION_CONSENTIMIENTO).toBe("consent-v1.0");
  });

  it("un registro de otra versión o dañado no cuenta", () => {
    const almacen = almacenFalso();
    almacen.setItem("sempi-consentimiento", JSON.stringify({ version: "consent-v0.0", aceptado: true }));
    expect(tieneConsentimiento(almacen)).toBe(false);
    almacen.setItem("sempi-consentimiento", "{no es json");
    expect(tieneConsentimiento(almacen)).toBe(false);
  });

  it("si el almacenamiento falla, no se guarda y no hay consentimiento", () => {
    const roto: Almacen = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("cuota llena");
      },
      removeItem: () => {},
    };
    expect(guardarConsentimiento(roto)).toBe(false);
    expect(tieneConsentimiento(roto)).toBe(false);
  });
});

describe("código de envío", () => {
  it("guarda y lee el código", () => {
    const almacen = almacenFalso();
    guardarCodigoEnvio("ABCD2345", almacen);
    expect(leerCodigoEnvio(almacen)).toBe("ABCD2345");
  });

  it("sin código devuelve null", () => {
    expect(leerCodigoEnvio(almacenFalso())).toBeNull();
  });
});
