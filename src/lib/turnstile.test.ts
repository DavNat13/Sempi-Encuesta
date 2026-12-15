import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "./turnstile";

const SECRETO_PRUEBA = "secreto-turnstile-de-prueba";
const TOKEN = "token-de-prueba-turnstile";
const IP = "203.0.113.7";
const URL_VERIFICACION =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const secretoOriginal = process.env.TURNSTILE_SECRET_KEY;

beforeEach(() => {
  process.env.TURNSTILE_SECRET_KEY = SECRETO_PRUEBA;
});

afterEach(() => {
  if (secretoOriginal === undefined) delete process.env.TURNSTILE_SECRET_KEY;
  else process.env.TURNSTILE_SECRET_KEY = secretoOriginal;
  vi.restoreAllMocks();
});

function respuesta(cuerpo: unknown): Response {
  return new Response(JSON.stringify(cuerpo), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("verifyTurnstile", () => {
  it("devuelve false cuando Cloudflare responde success:false", async () => {
    const fetchSimulado = vi.fn(async () => respuesta({ success: false }));

    const valido = await verifyTurnstile(TOKEN, IP, fetchSimulado);

    expect(valido).toBe(false);
    expect(fetchSimulado).toHaveBeenCalledTimes(1);
  });

  it("devuelve true solo cuando success es exactamente true", async () => {
    const fetchSimulado = vi.fn(async () => respuesta({ success: true }));

    expect(await verifyTurnstile(TOKEN, IP, fetchSimulado)).toBe(true);
  });

  it("trata como inválido cualquier success que no sea true estricto", async () => {
    const fetchSimulado = vi.fn(async () => respuesta({ success: "true" }));

    expect(await verifyTurnstile(TOKEN, IP, fetchSimulado)).toBe(false);
  });

  it("envía POST a la URL oficial con secret, response y remoteip", async () => {
    const fetchSimulado = vi.fn(async () => respuesta({ success: true }));

    await verifyTurnstile(TOKEN, IP, fetchSimulado);

    const [url, init] = fetchSimulado.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(URL_VERIFICACION);
    expect(init.method).toBe("POST");
    const datos = init.body as FormData;
    expect(datos).toBeInstanceOf(FormData);
    expect(datos.get("secret")).toBe(SECRETO_PRUEBA);
    expect(datos.get("response")).toBe(TOKEN);
    expect(datos.get("remoteip")).toBe(IP);
  });

  it("devuelve false sin llamar a la red si el token está vacío", async () => {
    const fetchSimulado = vi.fn(async () => respuesta({ success: true }));

    expect(await verifyTurnstile("", IP, fetchSimulado)).toBe(false);
    expect(fetchSimulado).not.toHaveBeenCalled();
  });

  it("devuelve false si la respuesta HTTP no es OK, aunque el cuerpo diga success:true", async () => {
    const fetchSimulado = vi.fn(
      async () =>
        new Response(JSON.stringify({ success: true }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
    );

    expect(await verifyTurnstile(TOKEN, IP, fetchSimulado)).toBe(false);
  });

  it("no lee el secreto si el token está vacío (rechaza sin lanzar)", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const fetchSimulado = vi.fn(async () => respuesta({ success: true }));

    await expect(verifyTurnstile("", IP, fetchSimulado)).resolves.toBe(false);
    expect(fetchSimulado).not.toHaveBeenCalled();
  });

  it("devuelve false si falla la red (cierra en lugar de dejar pasar)", async () => {
    const fetchSimulado = vi.fn(async () => {
      throw new Error("red caída");
    });

    expect(await verifyTurnstile(TOKEN, IP, fetchSimulado)).toBe(false);
  });

  it("lanza un error en español si falta TURNSTILE_SECRET_KEY", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const fetchSimulado = vi.fn(async () => respuesta({ success: true }));

    await expect(verifyTurnstile(TOKEN, IP, fetchSimulado)).rejects.toThrow(
      /TURNSTILE_SECRET_KEY/,
    );
  });
});
