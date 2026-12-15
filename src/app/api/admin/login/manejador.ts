// Lógica de POST /api/admin/login (S-04, S-05, S-16; docs/08-seguridad.md).
// Orden: validar cuerpo -> IP de confianza -> bloqueo progresivo (cuenta el intento)
// -> Turnstile -> contraseña -> cookie firmada. Fail closed: si falla el almacén o la
// configuración, 503. Ninguna respuesta se cachea y el cuerpo nunca se registra.
import { z } from "zod";
import { registrarIntentoAdmin } from "@/lib/admin-lockout";
import { cookieAdmin, createAdminSession } from "@/lib/admin-session";
import { ipDelCliente } from "@/lib/ip-cliente";
import { hashIp } from "@/lib/rate-limit";
import type { AlmacenLimite } from "@/lib/rate-limit-store";

const esquemaLogin = z.strictObject({
  password: z.string().min(1).max(1024),
  // Opcional a propósito: un token ausente se rechaza como 403 (captcha no superado), no como 400.
  turnstileToken: z.string().max(2048).optional(),
});

export type DependenciasLoginAdmin = {
  almacen: AlmacenLimite;
  verificarTurnstile: (token: string) => Promise<boolean>;
  verificarClave: (clave: string) => Promise<boolean>;
};

const CABECERAS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

function error(estado: number, mensaje: string, extra: Record<string, string> = {}): Response {
  return Response.json(
    { error: mensaje },
    { status: estado, headers: { ...CABECERAS, ...extra } },
  );
}

export function crearManejadorLoginAdmin(deps: DependenciasLoginAdmin) {
  return async function POST(request: Request): Promise<Response> {
    let entrada: unknown;
    try {
      entrada = await request.json();
    } catch {
      return error(400, "Datos de acceso no válidos");
    }
    const resultado = esquemaLogin.safeParse(entrada);
    if (!resultado.success) return error(400, "Datos de acceso no válidos");
    const { password, turnstileToken } = resultado.data;

    const ip = ipDelCliente(request.headers);
    if (!ip) return error(403, "No pudimos verificar tu conexión. Recarga la página.");

    try {
      const bloqueo = await registrarIntentoAdmin(hashIp(ip), deps.almacen);
      if (!bloqueo.permitido) {
        return error(429, "Hiciste demasiados intentos. Espera unos minutos antes de volver a intentarlo.", {
          "Retry-After": String(bloqueo.esperaSegundos),
        });
      }

      const turnstileOk = await deps.verificarTurnstile(turnstileToken ?? "");
      if (!turnstileOk) {
        return error(403, "No pudimos verificar que eres una persona. Recarga e intenta de nuevo.");
      }

      const claveOk = await deps.verificarClave(password);
      if (!claveOk) return error(401, "Contraseña incorrecta.");

      return Response.json(
        { ok: true },
        { status: 200, headers: { ...CABECERAS, "Set-Cookie": cookieAdmin(createAdminSession()) } },
      );
    } catch {
      return error(503, "Servicio no disponible en este momento. Intenta de nuevo más tarde.");
    }
  };
}
