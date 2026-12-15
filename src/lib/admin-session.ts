// Sesión del panel /admin (S-05, docs/08-seguridad.md). Token = payload base64url + "." + firma
// HMAC-SHA256 con SESSION_SECRET. El propósito "admin" impide reutilizar tokens de envío.
// La cookie es httpOnly, Secure, SameSite=Strict, Path=/admin y vence a las 8 h.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "sempi_admin";
export const ADMIN_TTL_MS = 8 * 60 * 60 * 1000;
const PROPOSITO = "admin";
const LONGITUD_MAXIMA_TOKEN = 512;

function obtenerSecreto(): string {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto) {
    throw new Error("Falta la variable de entorno SESSION_SECRET para firmar la sesión de administración.");
  }
  return secreto;
}

function firmar(payload: string, secreto: string): Buffer {
  return createHmac("sha256", secreto).update(payload).digest();
}

export function createAdminSession(ahora: number = Date.now()): string {
  const datos = { id: randomBytes(16).toString("base64url"), iat: ahora, proposito: PROPOSITO };
  const payload = Buffer.from(JSON.stringify(datos), "utf8").toString("base64url");
  const firma = firmar(payload, obtenerSecreto()).toString("base64url");
  return `${payload}.${firma}`;
}

function iatValido(payload: string): number | null {
  try {
    const datos: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof datos !== "object" || datos === null) return null;
    const { iat, proposito } = datos as Record<string, unknown>;
    if (proposito !== PROPOSITO || typeof iat !== "number" || !Number.isFinite(iat)) return null;
    return iat;
  } catch {
    return null;
  }
}

export function verifyAdminSession(token: string | undefined, ahora: number = Date.now()): boolean {
  if (!token || token.length > LONGITUD_MAXIMA_TOKEN) return false;
  const partes = token.split(".");
  if (partes.length !== 2 || !partes[0] || !partes[1]) return false;
  const [payload, firma] = partes;
  const esperada = firmar(payload, obtenerSecreto());
  const recibida = Buffer.from(firma, "base64url");
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) return false;
  const iat = iatValido(payload);
  if (iat === null) return false;
  const antiguedad = ahora - iat;
  return antiguedad >= 0 && antiguedad <= ADMIN_TTL_MS;
}

// Cabecera Set-Cookie. Con borrar = true (o valor vacío) expira la cookie al instante.
export function cookieAdmin(valor: string, borrar = false): string {
  const atributos = [
    `${ADMIN_COOKIE}=${valor}`,
    "Path=/admin",
    `Max-Age=${borrar || valor === "" ? 0 : ADMIN_TTL_MS / 1000}`,
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
  ];
  return atributos.join("; ");
}
