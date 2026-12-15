import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ADMIN_COOKIE,
  ADMIN_TTL_MS,
  createAdminSession,
  cookieAdmin,
  verifyAdminSession,
} from "./admin-session";

const SECRETO = "secreto-de-prueba-largo-0123456789-abcdef";
const AHORA = 1_800_000_000_000;
const original = process.env.SESSION_SECRET;

beforeEach(() => {
  process.env.SESSION_SECRET = SECRETO;
});

afterEach(() => {
  if (original === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = original;
});

describe("createAdminSession / verifyAdminSession", () => {
  it("acepta una sesión recién creada", () => {
    const token = createAdminSession(AHORA);
    expect(verifyAdminSession(token, AHORA)).toBe(true);
  });

  it("vence a las 8 horas", () => {
    const token = createAdminSession(AHORA);
    expect(ADMIN_TTL_MS).toBe(8 * 60 * 60 * 1000);
    expect(verifyAdminSession(token, AHORA + ADMIN_TTL_MS)).toBe(true);
    expect(verifyAdminSession(token, AHORA + ADMIN_TTL_MS + 1)).toBe(false);
  });

  it("rechaza tokens ausentes, vacíos o sin formato", () => {
    expect(verifyAdminSession(undefined, AHORA)).toBe(false);
    expect(verifyAdminSession("", AHORA)).toBe(false);
    expect(verifyAdminSession("sin-punto", AHORA)).toBe(false);
    expect(verifyAdminSession("a.b.c", AHORA)).toBe(false);
  });

  it("rechaza una firma alterada", () => {
    const token = createAdminSession(AHORA);
    const [payload, firma] = token.split(".");
    const alterada = firma.slice(0, -1) + (firma.endsWith("A") ? "B" : "A");
    expect(verifyAdminSession(`${payload}.${alterada}`, AHORA)).toBe(false);
  });

  it("rechaza un token firmado con otro secreto", () => {
    const token = createAdminSession(AHORA);
    process.env.SESSION_SECRET = "otro-secreto-de-prueba-0123456789-zzzz";
    expect(verifyAdminSession(token, AHORA)).toBe(false);
  });

  it("no acepta un token de envío firmado con el mismo secreto", () => {
    const token = createAdminSession(AHORA);
    const [, firma] = token.split(".");
    const datos = Buffer.from(
      JSON.stringify({ id: "9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b", iat: AHORA, proposito: "envio" }),
    ).toString("base64url");
    expect(verifyAdminSession(`${datos}.${firma}`, AHORA)).toBe(false);
  });

  it("lanza un error si falta SESSION_SECRET", () => {
    delete process.env.SESSION_SECRET;
    expect(() => createAdminSession(AHORA)).toThrow(/SESSION_SECRET/);
  });
});

describe("cookieAdmin", () => {
  it("usa httpOnly, Secure, SameSite=Strict, ruta /admin y 8 horas", () => {
    const cabecera = cookieAdmin("valor");
    expect(cabecera.startsWith(`${ADMIN_COOKIE}=valor`)).toBe(true);
    expect(cabecera).toContain("HttpOnly");
    expect(cabecera).toContain("Secure");
    expect(cabecera).toContain("SameSite=Strict");
    expect(cabecera).toContain("Path=/admin");
    expect(cabecera).toContain("Max-Age=28800");
  });

  it("borra la cookie con Max-Age=0 cuando el valor está vacío", () => {
    expect(cookieAdmin("", true)).toContain("Max-Age=0");
  });
});
