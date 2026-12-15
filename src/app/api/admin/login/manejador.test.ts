import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin-password";
import { crearAlmacenMemoria } from "@/lib/rate-limit-store.test-helper";
import { verifyTurnstile } from "@/lib/turnstile";
import { crearManejadorLoginAdmin } from "./manejador";

const IP = "203.0.113.9";
const CLAVE = "clave-de-prueba-muy-larga-para-admin-2026";

beforeEach(async () => {
  process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
  process.env.RATE_LIMIT_SALT = "sal-de-prueba-largo-0123456789";
  process.env.ADMIN_PASSWORD_HASH = await hashAdminPassword(CLAVE);
});

function pedido(cuerpo: unknown, ip: string | null = IP): Request {
  const cabeceras: Record<string, string> = { "content-type": "application/json" };
  if (ip !== null) cabeceras["x-forwarded-for"] = ip;
  return new Request("http://localhost/api/admin/login", {
    method: "POST",
    headers: cabeceras,
    body: JSON.stringify(cuerpo),
  });
}

function manejador(ok = true) {
  const verificarTurnstile = vi.fn(async () => ok);
  const handler = crearManejadorLoginAdmin({
    almacen: crearAlmacenMemoria(),
    verificarTurnstile,
    verificarClave: verifyAdminPassword,
  });
  return { handler, verificarTurnstile };
}

const CUERPO = { password: CLAVE, turnstileToken: "token-valido" };

describe("POST /api/admin/login", () => {
  it("exige Turnstile: con token rechazado responde 403 y no comprueba la clave", async () => {
    const { handler, verificarTurnstile } = manejador(false);
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(403);
    expect(verificarTurnstile).toHaveBeenCalledWith("token-valido");
  });

  it("sin token de Turnstile responde 403, sin llamar a Cloudflare ni comprobar la clave", async () => {
    const fetchSimulado = vi.fn(async () => Response.json({ success: true }));
    const handler = crearManejadorLoginAdmin({
      almacen: crearAlmacenMemoria(),
      verificarTurnstile: (token) => verifyTurnstile(token, fetchSimulado),
      verificarClave: verifyAdminPassword,
    });
    const res = await handler(pedido({ password: CLAVE }));
    expect(res.status).toBe(403);
    expect(res.headers.get("Set-Cookie")).toBeNull();
    expect(fetchSimulado).not.toHaveBeenCalled();
  });

  it("responde 401 con contraseña incorrecta, sin cookie", async () => {
    const { handler } = manejador();
    const res = await handler(pedido({ ...CUERPO, password: "incorrecta-de-prueba-xxxxxxxxxx" }));
    expect(res.status).toBe(401);
    expect(res.headers.get("Set-Cookie")).toBeNull();
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("con la clave correcta responde 200 y una cookie httpOnly, Secure, Strict, Path=/ de 8 h", async () => {
    const { handler } = manejador();
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(200);
    const cookie = res.headers.get("Set-Cookie") ?? "";
    expect(cookie).toMatch(/^sempi_admin=/);
    for (const atributo of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/", "Max-Age=28800"]) {
      expect(cookie).toContain(atributo);
    }
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("tras 5 intentos fallidos bloquea el 6.º con 429 y Retry-After", async () => {
    const { handler } = manejador();
    for (let i = 0; i < 5; i += 1) {
      await handler(pedido({ ...CUERPO, password: "incorrecta-de-prueba-xxxxxxxxxx" }));
    }
    const res = await handler(pedido(CUERPO));
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
  });

  it("rechaza cuerpos con claves extra o sin contraseña con 400", async () => {
    const { handler } = manejador();
    expect((await handler(pedido({ ...CUERPO, correo: "a@b.cl" }))).status).toBe(400);
    expect((await handler(pedido({ turnstileToken: "t" }))).status).toBe(400);
  });

  it("sin IP del cliente responde 403", async () => {
    const { handler } = manejador();
    expect((await handler(pedido(CUERPO, null))).status).toBe(403);
  });
});
