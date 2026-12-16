// Cliente de POST /api/session desde la portada. Envía el token de Turnstile del widget;
// sin token no hay llamada y el servidor responde 403 si no es válido.
import { VERSION_CONSENTIMIENTO, guardarIdEnvio, guardarSesionEnvio } from "./sesion-publica";

export type ResultadoSesion = { ok: true } | { ok: false; mensaje: string };

const MENSAJE_GENERICO = "No pudimos iniciar tu encuesta. Intenta de nuevo.";
const MENSAJE_CONEXION = "No hay conexión. Revisa tu internet e intenta de nuevo.";

export async function iniciarSesionPublica(turnstileToken: string): Promise<ResultadoSesion> {
  if (!turnstileToken) return { ok: false, mensaje: "Completa la verificación anti bots." };
  try {
    const respuesta = await fetch("/api/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        turnstileToken,
        consentVersion: VERSION_CONSENTIMIENTO,
        isAdult: true,
      }),
    });
    const cuerpo = (await respuesta.json().catch(() => ({}))) as { error?: string; sessionToken?: string; submissionId?: string };
    if (!respuesta.ok || typeof cuerpo.sessionToken !== "string" || typeof cuerpo.submissionId !== "string") {
      return { ok: false, mensaje: cuerpo.error ?? MENSAJE_GENERICO };
    }
    guardarSesionEnvio(cuerpo.sessionToken);
    guardarIdEnvio(cuerpo.submissionId);
    return { ok: true };
  } catch {
    return { ok: false, mensaje: MENSAJE_CONEXION };
  }
}
