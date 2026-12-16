import { describe, expect, it, vi } from "vitest";
import {
  copiarEnlace,
  datosCompartir,
  enlaceWhatsApp,
  puedeCompartirNativo,
  TEXTO_COMPARTIR,
  urlAbsoluta,
  urlPublica,
} from "./compartir-encuesta";

describe("urlPublica", () => {
  it("usa la URL del sitio sin barra final", () => {
    expect(urlPublica("https://sempi.example/")).toBe("https://sempi.example");
    expect(urlPublica("  https://sempi.example  ")).toBe("https://sempi.example");
  });

  it("cae en la raíz cuando la variable no está definida o queda vacía", () => {
    expect(urlPublica(undefined)).toBe("/");
    expect(urlPublica("")).toBe("/");
    expect(urlPublica("   ")).toBe("/");
  });
});

describe("urlAbsoluta", () => {
  it("completa una ruta relativa con el origen", () => {
    expect(urlAbsoluta("/", "https://app.example")).toBe("https://app.example/");
  });

  it("deja tal cual una URL ya absoluta", () => {
    expect(urlAbsoluta("https://sempi.example", "https://otro.example")).toBe("https://sempi.example");
  });

  it("sin origen (render en servidor) devuelve la ruta", () => {
    expect(urlAbsoluta("/", "")).toBe("/");
  });
});

describe("enlaceWhatsApp", () => {
  it("codifica el texto en español y la URL en el parámetro text", () => {
    const url = "https://sempi.example/?a=1&b=2";
    const enlace = enlaceWhatsApp(url);
    expect(enlace.startsWith("https://wa.me/?text=")).toBe(true);
    const texto = new URL(enlace).searchParams.get("text");
    expect(texto).toBe(`${TEXTO_COMPARTIR} ${url}`);
  });
});

describe("datosCompartir", () => {
  it("entrega título, texto y URL para navigator.share", () => {
    expect(datosCompartir("https://sempi.example")).toEqual({
      title: "Encuesta SEMPI",
      text: TEXTO_COMPARTIR,
      url: "https://sempi.example",
    });
  });
});

describe("copiarEnlace", () => {
  it("copia con navigator.clipboard y devuelve true", async () => {
    const writeText = vi.fn(async () => undefined);
    const ok = await copiarEnlace("https://sempi.example", { clipboard: { writeText } });
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("https://sempi.example");
  });

  it("devuelve false sin portapapeles (el panel muestra el campo)", async () => {
    expect(await copiarEnlace("https://sempi.example", undefined)).toBe(false);
    expect(await copiarEnlace("https://sempi.example", {})).toBe(false);
  });

  it("devuelve false si writeText rechaza (permiso denegado)", async () => {
    const writeText = vi.fn(async () => {
      throw new Error("NotAllowedError");
    });
    expect(await copiarEnlace("https://sempi.example", { clipboard: { writeText } })).toBe(false);
  });
});

describe("puedeCompartirNativo", () => {
  it("detecta navigator.share", () => {
    expect(puedeCompartirNativo({ share: () => Promise.resolve() })).toBe(true);
    expect(puedeCompartirNativo({})).toBe(false);
    expect(puedeCompartirNativo(undefined)).toBe(false);
  });
});

describe("enlace de la cabecera de la encuesta", () => {
  it("sin NEXT_PUBLIC_SITE_URL apunta a la raíz con el origen actual", () => {
    expect(urlAbsoluta(urlPublica(undefined), "https://app.example")).toBe("https://app.example/");
  });
});
