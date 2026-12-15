import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { signSessionToken } from "@/lib/session";
import { getQuestions } from "@/lib/questions";
import { crearAlmacenEnviosFalso } from "@/lib/submit-store.test-helper";
import { crearManejadorEnvio } from "./manejador";

const ID = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const EMITIDO = 1_800_000_000_000;
const BASE = getQuestions("casados")[1].key;
const UUID_A = "9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b";
const RUTA = `pending/${ID}/${BASE}-${UUID_A}.webm`;
const SECRETO = "secreto-de-prueba-largo-0123456789-abcdef";
const originalSecreto = process.env.SESSION_SECRET;

beforeEach(() => {
  process.env.SESSION_SECRET = SECRETO;
});

afterEach(() => {
  if (originalSecreto === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = originalSecreto;
});

function cuerpo(extra: Record<string, unknown> = {}) {
  return {
    seccion: "casados",
    submissionId: ID,
    consentVersion: "v1",
    sessionToken: signSessionToken(ID, EMITIDO),
    answers: { [BASE]: "hola" },
    pieces: [],
    satisfaction: null,
    audios: [
      { questionKey: BASE, path: RUTA, mime: "audio/webm", durationS: 8, sizeBytes: 500 },
    ],
    website: "",
    ...extra,
  };
}

function pedido(cuerpoJson: unknown): Request {
  return new Request("http://localhost/api/submit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(cuerpoJson),
  });
}

function manejador(pendientes = { [RUTA]: { sizeBytes: 500, mime: "audio/webm" } }) {
  const almacen = crearAlmacenEnviosFalso(pendientes);
  return { almacen, POST: crearManejadorEnvio({ almacen, ahora: () => EMITIDO + 25_000 }).bind(null) };
}

describe("POST /api/submit: respuestas HTTP", () => {
  it("responde 200 con el código y Cache-Control no-store", async () => {
    const { POST } = manejador();
    const res = await POST(pedido(cuerpo()));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const json = (await res.json()) as { code: string };
    expect(json.code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  });

  it("responde 400 con mensaje en español si el cuerpo no es JSON", async () => {
    const { POST } = manejador();
    const res = await POST(
      new Request("http://localhost/api/submit", { method: "POST", body: "{x" }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Datos de envío no válidos" });
  });

  it("responde 400 si la sección no es válida", async () => {
    const { POST } = manejador();
    const res = await POST(pedido(cuerpo({ seccion: "otra" })));
    expect(res.status).toBe(400);
  });

  it("responde 400 si sobra una clave en el envío", async () => {
    const { POST } = manejador();
    const res = await POST(pedido(cuerpo({ extra: 1 })));
    expect(res.status).toBe(400);
  });

  it("responde 400 si el envío es demasiado rápido", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA]: { sizeBytes: 500, mime: "audio/webm" } });
    const POST = crearManejadorEnvio({ almacen, ahora: () => EMITIDO + 1_000 });
    const res = await POST(pedido(cuerpo()));
    expect(res.status).toBe(400);
    expect(almacen.filas).toHaveLength(0);
  });

  it("responde 401 si el token no es válido", async () => {
    const { POST } = manejador();
    const res = await POST(pedido(cuerpo({ sessionToken: "falso.token" })));
    expect(res.status).toBe(401);
  });

  it("responde 503 si el almacén falla", async () => {
    const almacen = crearAlmacenEnviosFalso({ [RUTA]: { sizeBytes: 500, mime: "audio/webm" } });
    almacen.fallos.guardar = true;
    const POST = crearManejadorEnvio({ almacen, ahora: () => EMITIDO + 25_000 });
    const res = await POST(pedido(cuerpo()));
    expect(res.status).toBe(503);
  });
});
