import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_TTL_MS = 4 * 60 * 60 * 1000;

const PROPOSITO = "envio";
const LONGITUD_MAXIMA_TOKEN = 512;
const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type SesionPayload = { id: string; iat: number; proposito: string };

export type SesionVerificada = { id: string; issuedAt: number };

function obtenerSecreto(): string {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto) {
    throw new Error(
      "Falta la variable de entorno SESSION_SECRET para firmar la sesión de envío.",
    );
  }
  return secreto;
}

function firmar(payload: string, secreto: string): Buffer {
  return createHmac("sha256", secreto).update(payload).digest();
}

export function signSessionToken(id: string, issuedAt: number): string {
  if (!UUID_V4.test(id)) {
    throw new Error("El id de la sesión de envío debe ser un UUID v4.");
  }
  const secreto = obtenerSecreto();
  const datos: SesionPayload = { id, iat: issuedAt, proposito: PROPOSITO };
  const payload = Buffer.from(JSON.stringify(datos), "utf8").toString(
    "base64url",
  );
  const firma = firmar(payload, secreto).toString("base64url");
  return `${payload}.${firma}`;
}

function leerPayload(payload: string): SesionPayload | null {
  try {
    const texto = Buffer.from(payload, "base64url").toString("utf8");
    const datos: unknown = JSON.parse(texto);
    if (typeof datos !== "object" || datos === null) return null;
    const { id, iat, proposito } = datos as Record<string, unknown>;
    if (typeof id !== "string" || !UUID_V4.test(id)) return null;
    if (typeof iat !== "number" || !Number.isFinite(iat)) return null;
    if (proposito !== PROPOSITO) return null;
    return { id, iat, proposito };
  } catch {
    return null;
  }
}

function firmaValida(payload: string, firma: string, secreto: string): boolean {
  const esperada = firmar(payload, secreto);
  const recibida = Buffer.from(firma, "base64url");
  if (recibida.length !== esperada.length) return false;
  return timingSafeEqual(recibida, esperada);
}

export function verifySessionToken(
  token: string,
  now: number = Date.now(),
): SesionVerificada | null {
  const secreto = obtenerSecreto();
  if (token.length > LONGITUD_MAXIMA_TOKEN) return null;
  const partes = token.split(".");
  if (partes.length !== 2) return null;
  const [payload, firma] = partes;
  if (!payload || !firma) return null;
  if (!firmaValida(payload, firma, secreto)) return null;
  const datos = leerPayload(payload);
  if (!datos) return null;
  const antiguedad = now - datos.iat;
  if (antiguedad < 0 || antiguedad > SESSION_TTL_MS) return null;
  return { id: datos.id, issuedAt: datos.iat };
}
