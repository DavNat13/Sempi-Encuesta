import { describe, expect, it, vi } from "vitest";
import { ErrorEnvioCliente, MENSAJE_REINTENTAR, enviarEncuesta, subirAudio, type Fetch } from "./envio-cliente";

const SESION = { sessionToken: "token-1", submissionId: "11111111-1111-4111-8111-111111111111" };
const GRABACION = { blob: new Blob(["audio"], { type: "audio/webm;codecs=opus" }), mime: "audio/webm;codecs=opus", segundos: 0.4 };

function json(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "content-type": "application/json" } });
}

describe("subirAudio", () => {
  it("pide la URL firmada, sube el blob con PUT y devuelve la ruta con su metadata", async () => {
    const fetchFalso = vi
      .fn<Fetch>()
      .mockResolvedValueOnce(json({ uploadUrl: "https://storage.test/firmada", path: "pending/x/p01-y.webm" }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));

    const audio = await subirAudio(fetchFalso, SESION, "p01", GRABACION);

    expect(fetchFalso.mock.calls[0]?.[0]).toBe("/api/upload-url");
    expect(JSON.parse(String(fetchFalso.mock.calls[0]?.[1]?.body))).toEqual({
      sessionToken: "token-1",
      questionKey: "p01",
      mime: "audio/webm",
    });
    expect(fetchFalso.mock.calls[1]?.[0]).toBe("https://storage.test/firmada");
    expect(fetchFalso.mock.calls[1]?.[1]?.method).toBe("PUT");
    expect(audio).toEqual({
      questionKey: "p01",
      path: "pending/x/p01-y.webm",
      mime: "audio/webm",
      durationS: 1,
      sizeBytes: GRABACION.blob.size,
    });
  });

  it("si la subida al almacenamiento falla, lanza el aviso genérico", async () => {
    const fetchFalso = vi
      .fn<Fetch>()
      .mockResolvedValueOnce(json({ uploadUrl: "https://storage.test/x", path: "pending/x/p01-y.webm" }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(subirAudio(fetchFalso, SESION, "p01", GRABACION)).rejects.toThrow(MENSAJE_REINTENTAR);
  });
});

describe("enviarEncuesta", () => {
  it("devuelve el código que da el servidor", async () => {
    const fetchFalso = vi.fn<Fetch>().mockResolvedValue(json({ code: "ABCD2345" }));
    await expect(enviarEncuesta(fetchFalso, { website: "" })).resolves.toEqual({ code: "ABCD2345" });
  });

  it("un 503 da el aviso de reintentar, sin código", async () => {
    const fetchFalso = vi.fn<Fetch>().mockResolvedValue(json({ error: "Servicio no disponible" }, 503));
    const error = await enviarEncuesta(fetchFalso, {}).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ErrorEnvioCliente);
    expect((error as Error).message).toBe(MENSAJE_REINTENTAR);
  });

  it("un 400 muestra el mensaje en español que trae el servidor", async () => {
    const fetchFalso = vi.fn<Fetch>().mockResolvedValue(json({ error: "Datos de envío no válidos" }, 400));
    await expect(enviarEncuesta(fetchFalso, {})).rejects.toThrow("Datos de envío no válidos");
  });

  it("sin conexión da el aviso de reintentar", async () => {
    const fetchFalso = vi.fn<Fetch>().mockRejectedValue(new TypeError("red caída"));
    await expect(enviarEncuesta(fetchFalso, {})).rejects.toThrow(MENSAJE_REINTENTAR);
  });

  it("una respuesta 200 sin código no inventa uno", async () => {
    const fetchFalso = vi.fn<Fetch>().mockResolvedValue(json({}));
    await expect(enviarEncuesta(fetchFalso, {})).rejects.toThrow(MENSAJE_REINTENTAR);
  });
});
