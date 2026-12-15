// Lógica de POST /api/session (S-03, S-16; docs/03-arquitectura.md).
// Orden: validar cuerpo -> IP de confianza -> límite por IP (con hash) ->
// renovar token vigente o verificar Turnstile -> emitir token firmado.
// Fail closed: si el almacén o la firma fallan, 503; si Turnstile no valida, 403.
import { randomUUID } from "node:crypto";
import { ipDelCliente } from "@/lib/ip-cliente";
import { checkRateLimit, hashIp } from "@/lib/rate-limit";
import type { AlmacenLimite } from "@/lib/rate-limit-store";
import { signSessionToken, verifySessionToken } from "@/lib/session";
import { esquemaSesion } from "./esquema";

export const LIMITE_POR_IP = 10;
export const VENTANA_LIMITE_SEGUNDOS = 600;

export type DependenciasSesion = {
  almacen: AlmacenLimite;
  verificarTurnstile: (token: string) => Promise<boolean>;
  limite: number;
};

const CABECERAS = { "Cache-Control": "no-store" };
const MENSAJE_503 =
  "Servicio no disponible en este momento. Intenta de nuevo más tarde.";
const MENSAJE_400 = "Datos de sesión no válidos";
const MENSAJE_MAYORIA = "Debes confirmar que eres mayor de edad.";

function error(estado: number, mensaje: string): Response {
  return Response.json({ error: mensaje }, { status: estado, headers: CABECERAS });
}

// Mensaje propio solo para la mayoría de edad; el resto de fallos de cuerpo es genérico.
function mensaje400(entrada: unknown): string {
  const adulto = (entrada as { isAdult?: unknown } | null)?.isAdult;
  return typeof entrada === "object" && entrada !== null && adulto !== true
    ? MENSAJE_MAYORIA
    : MENSAJE_400;
}

function emitir(id: string): Response {
  const sessionToken = signSessionToken(id, Date.now());
  return Response.json(
    { sessionToken, submissionId: id },
    { status: 200, headers: CABECERAS },
  );
}

async function turnstileValido(
  deps: DependenciasSesion,
  token: string,
): Promise<boolean> {
  try {
    return await deps.verificarTurnstile(token);
  } catch {
    return false;
  }
}

export function crearManejadorSesion(deps: DependenciasSesion) {
  return async function POST(request: Request): Promise<Response> {
    let entrada: unknown;
    try {
      entrada = await request.json();
    } catch {
      return error(400, MENSAJE_400);
    }
    const resultado = esquemaSesion.safeParse(entrada);
    if (!resultado.success) return error(400, mensaje400(entrada));
    const cuerpo = resultado.data;

    const ip = ipDelCliente(request.headers);
    if (!ip) return error(403, "No pudimos verificar tu conexión. Recarga la página.");

    try {
      const ipHash = hashIp(ip);
      const { allowed } = await checkRateLimit(
        `sesion:${ipHash}`,
        deps.limite,
        VENTANA_LIMITE_SEGUNDOS,
        deps.almacen,
      );
      if (!allowed) {
        return error(429, "Hiciste demasiados intentos. Espera unos minutos.");
      }

      if (cuerpo.sessionToken) {
        const vigente = verifySessionToken(cuerpo.sessionToken);
        if (vigente) return emitir(vigente.id);
      }

      const valido = await turnstileValido(deps, cuerpo.turnstileToken);
      if (!valido) {
        return error(403, "No pudimos verificar que eres una persona. Recarga e intenta de nuevo.");
      }
      return emitir(randomUUID());
    } catch {
      return error(503, MENSAJE_503);
    }
  };
}
