import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VERSION_CONSENTIMIENTO } from "./sesion-publica";
import { iniciarSesionPublica } from "./sesion-cliente";

function respuesta(cuerpo: unknown, estado: number): Response {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "content-type": "application/json" },
  });
}

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("iniciarSesionPublica", () => {
  it("envía el token de Turnstile, la versión de consentimiento y la mayoría de edad a POST /api/session", async () => {
    const fetchSimulado = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuesta({ sessionToken: "sesion-1", submissionId: "id-1" }, 200));

    const resultado = await iniciarSesionPublica("token-turnstile");

    expect(resultado).toEqual({ ok: true });
    const [url, init] = fetchSimulado.mock.calls[0] ?? [];
    expect(url).toBe("/api/session");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      turnstileToken: "token-turnstile",
      consentVersion: VERSION_CONSENTIMIENTO,
      isAdult: true,
    });
  });

  it("guarda el sessionToken devuelto solo en sessionStorage", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuesta({ sessionToken: "sesion-1", submissionId: "id-1" }, 200));
    await iniciarSesionPublica("token-turnstile");
    expect(sessionStorage.getItem("sempi-sesion-envio")).toBe("sesion-1");
  });

  it("sin token no llama al servidor y devuelve un error", async () => {
    const fetchSimulado = vi.spyOn(globalThis, "fetch");
    const resultado = await iniciarSesionPublica("");
    expect(resultado.ok).toBe(false);
    expect(fetchSimulado).not.toHaveBeenCalled();
  });

  it("si el servidor rechaza (403), devuelve su mensaje y no guarda sesión", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuesta({ error: "No pudimos verificar que eres una persona. Recarga e intenta de nuevo." }, 403),
    );
    const resultado = await iniciarSesionPublica("token-malo");
    expect(resultado).toEqual({
      ok: false,
      mensaje: "No pudimos verificar que eres una persona. Recarga e intenta de nuevo.",
    });
    expect(sessionStorage.getItem("sempi-sesion-envio")).toBeNull();
  });

  it("sin conexión devuelve un aviso en español", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("red caída"));
    const resultado = await iniciarSesionPublica("token-turnstile");
    expect(resultado).toEqual({
      ok: false,
      mensaje: "No hay conexión. Revisa tu internet e intenta de nuevo.",
    });
  });
});
