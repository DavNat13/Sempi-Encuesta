import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { signSessionToken } from "@/lib/session";
import { getQuestions } from "@/lib/questions";
import { crearManejadorSubida } from "./manejador";
import { crearAlmacenFalso } from "./almacen-audios.test-helper";

const SUB = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
const CLAVE = getQuestions("casados")[1].key;
const VARIABLES = ["SESSION_SECRET"];
const originales = VARIABLES.map((v) => process.env[v]);

beforeEach(() => {
  process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
});

afterEach(() => {
  VARIABLES.forEach((v, i) => {
    if (originales[i] === undefined) delete process.env[v];
    else process.env[v] = originales[i];
  });
});

function tokenValido(id = SUB): string {
  return signSessionToken(id, Date.now());
}

function pedido(cuerpo: unknown): Request {
  return new Request("http://localhost/api/upload-url", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
  });
}

function cuerpo(extra: Record<string, unknown> = {}) {
  return { sessionToken: tokenValido(), questionKey: CLAVE, mime: "audio/webm", ...extra };
}

describe("POST /api/upload-url", () => {
  it("responde 200 con uploadUrl y una ruta fijada por el servidor", async () => {
    const almacen = crearAlmacenFalso();
    const handler = crearManejadorSubida({ almacen });
    const res = await handler(pedido(cuerpo()));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const json = await res.json();
    expect(json.uploadUrl).toMatch(/^https:\/\//);
    expect(json.path).toMatch(new RegExp(`^pending/${SUB}/${CLAVE}-[0-9a-f-]{36}\\.webm$`));
    expect(almacen.firmadas).toEqual([json.path]);
  });

  it("rechaza con 400 una clave de pregunta desconocida", async () => {
    const almacen = crearAlmacenFalso();
    const res = await crearManejadorSubida({ almacen })(pedido(cuerpo({ questionKey: "p99" })));
    expect(res.status).toBe(400);
    expect(almacen.firmadas).toHaveLength(0);
  });

  it("rechaza con 400 los tipos video/mp4 y text/html", async () => {
    const handler = crearManejadorSubida({ almacen: crearAlmacenFalso() });
    expect((await handler(pedido(cuerpo({ mime: "video/mp4" })))).status).toBe(400);
    expect((await handler(pedido(cuerpo({ mime: "text/html" })))).status).toBe(400);
  });

  it("acepta audio/webm con parámetros de códec", async () => {
    const handler = crearManejadorSubida({ almacen: crearAlmacenFalso() });
    const res = await handler(pedido(cuerpo({ mime: "audio/webm;codecs=opus" })));
    expect(res.status).toBe(200);
  });

  it("responde 401 sin una sesión válida", async () => {
    const almacen = crearAlmacenFalso();
    const handler = crearManejadorSubida({ almacen });
    const falsa = await handler(pedido(cuerpo({ sessionToken: "token.falso" })));
    const vieja = await handler(
      pedido(cuerpo({ sessionToken: signSessionToken(SUB, Date.now() - 5 * 60 * 60 * 1000) })),
    );
    expect(falsa.status).toBe(401);
    expect(vieja.status).toBe(401);
    expect(almacen.firmadas).toHaveLength(0);
  });

  it("responde 429 cuando el envío ya tiene 40 audios pendientes", async () => {
    const almacen = crearAlmacenFalso(40);
    const res = await crearManejadorSubida({ almacen })(pedido(cuerpo()));
    expect(res.status).toBe(429);
    expect(almacen.firmadas).toHaveLength(0);
  });

  it("permite el audio 40 (con 39 pendientes)", async () => {
    const almacen = crearAlmacenFalso(39);
    const res = await crearManejadorSubida({ almacen })(pedido(cuerpo()));
    expect(res.status).toBe(200);
  });

  it("rechaza una ruta enviada por el cliente (clave extra)", async () => {
    const handler = crearManejadorSubida({ almacen: crearAlmacenFalso() });
    const res = await handler(pedido(cuerpo({ path: `pending/${SUB}/${CLAVE}-x.webm` })));
    expect(res.status).toBe(400);
  });

  it("rechaza JSON inválido con 400 y mensaje genérico", async () => {
    const res = await crearManejadorSubida({ almacen: crearAlmacenFalso() })(pedido("{roto"));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Datos de subida no válidos");
  });

  it("responde 503 si el almacén falla", async () => {
    const almacen = crearAlmacenFalso();
    almacen.fallar();
    const res = await crearManejadorSubida({ almacen })(pedido(cuerpo()));
    expect(res.status).toBe(503);
  });
});
