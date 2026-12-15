import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifySessionToken, signSessionToken } from "@/lib/session";
import { crearAlmacenMemoria } from "@/lib/rate-limit-store.test-helper";
import { crearManejadorSesion } from "./manejador";
import { POST, dynamic } from "./route";

const IP = "203.0.113.9";
const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const VARIABLES = ["SESSION_SECRET", "RATE_LIMIT_SALT", "TURNSTILE_SECRET_KEY"];
const originales = VARIABLES.map((v) => process.env[v]);

beforeEach(() => {
  process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
  process.env.RATE_LIMIT_SALT = "sal-de-prueba-largo-0123456789";
  process.env.TURNSTILE_SECRET_KEY = "turnstile-de-prueba";
});

afterEach(() => {
  VARIABLES.forEach((v, i) => {
    if (originales[i] === undefined) delete process.env[v];
    else process.env[v] = originales[i];
  });
  vi.restoreAllMocks();
});

const CUERPO = { turnstileToken: "token-valido", consentVersion: "1", isAdult: true };

function pedido(cuerpo: unknown, ip: string | null = IP): Request {
  const cabeceras: Record<string, string> = { "content-type": "application/json" };
  if (ip !== null) cabeceras["x-forwarded-for"] = ip;
  return new Request("http://localhost/api/session", {
    method: "POST",
    headers: cabeceras,
    body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
  });
}

function crearMock(ok = true) {
  return vi.fn<(token: string, ip: string) => Promise<boolean>>(async () => ok);
}

function manejador(opciones: { ok?: boolean; limite?: number; almacen?: ReturnType<typeof crearAlmacenMemoria> } = {}) {
  const verificar = crearMock(opciones.ok ?? true);
  const handler = crearManejadorSesion({
    almacen: opciones.almacen ?? crearAlmacenMemoria(),
    verificarTurnstile: verificar,
    limite: opciones.limite ?? 10,
  });
  return { handler, verificar };
}

describe("POST /api/session", () => {
  it("rechaza con 400 si falta isAdult o no es true", async () => {
    const { handler } = manejador();
    const sinAdulto = await handler(pedido({ turnstileToken: "t", consentVersion: "1" }));
    const noAdulto = await handler(pedido({ ...CUERPO, isAdult: false }));
    expect(sinAdulto.status).toBe(400);
    expect(noAdulto.status).toBe(400);
  });

  it("rechaza claves desconocidas y JSON invalido con 400", async () => {
    const { handler } = manejador();
    const extra = await handler(pedido({ ...CUERPO, correo: "a@b.cl" }));
    const roto = await handler(pedido("{no es json"));
    expect(extra.status).toBe(400);
    expect(roto.status).toBe(400);
  });

  it("responde 403 si Turnstile no valida el token", async () => {
    const { handler, verificar } = manejador({ ok: false });
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(403);
    expect(verificar).toHaveBeenCalledTimes(1);
  });

  it("responde 403 si falta la IP del cliente", async () => {
    const { handler } = manejador();
    const res = await handler(pedido(CUERPO, null));
    expect(res.status).toBe(403);
  });

  it("responde 429 cuando el limite por IP esta superado, sin llamar a Turnstile", async () => {
    const { handler, verificar } = manejador({ limite: 2 });
    await handler(pedido(CUERPO));
    await handler(pedido(CUERPO));
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(429);
    expect(verificar).toHaveBeenCalledTimes(2);
  });

  it("responde 503 si el almacen del limite falla (fail closed)", async () => {
    const almacen = { incrementar: vi.fn(async () => { throw new Error("caida"); }) };
    const handler = crearManejadorSesion({
      almacen,
      verificarTurnstile: crearMock(),
      limite: 10,
    });
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(503);
    expect(await res.text()).toContain("Servicio");
  });

  it("entrega sessionToken firmado y submissionId UUID v4 con el token valido", async () => {
    const { handler, verificar } = manejador();
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(200);
    const cuerpo = (await res.json()) as { sessionToken: string; submissionId: string };
    expect(cuerpo.submissionId).toMatch(UUID_V4);
    expect(verifySessionToken(cuerpo.sessionToken)?.id).toBe(cuerpo.submissionId);
    expect(verificar.mock.calls[0][0]).toBe("token-valido");
    expect(verificar.mock.calls[0][1]).not.toContain(IP);
  });

  it("renueva el token vigente con el mismo submissionId sin volver a verificar Turnstile", async () => {
    const { handler, verificar } = manejador();
    const id = "9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b";
    const token = signSessionToken(id, Date.now() - 60_000);
    const res = await handler(pedido({ ...CUERPO, sessionToken: token }));
    const cuerpo = (await res.json()) as { sessionToken: string; submissionId: string };
    expect(res.status).toBe(200);
    expect(cuerpo.submissionId).toBe(id);
    expect(verificar).not.toHaveBeenCalled();
  });

  it("si el token enviado no es valido, exige Turnstile como sesion nueva", async () => {
    const { handler, verificar } = manejador({ ok: false });
    const res = await handler(pedido({ ...CUERPO, sessionToken: "falso.token" }));
    expect(res.status).toBe(403);
    expect(verificar).toHaveBeenCalledTimes(1);
  });

  it("exporta modo dinamico y responde sin cache", async () => {
    expect(dynamic).toBe("force-dynamic");
    const res = await POST(pedido(CUERPO));
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.status).toBe(503);
  });

  it("todas las respuestas llevan Cache-Control no-store", async () => {
    const { handler } = manejador();
    const res = await handler(pedido({ ...CUERPO, isAdult: false }));
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
