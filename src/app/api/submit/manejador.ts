// Lógica de POST /api/submit (docs/03, paso 4; docs/08, S-02).
// Orden: JSON -> cabecera (sección, submissionId, consentimiento) -> cuerpo estricto
// -> submitSurvey (token, tiempo mínimo, audios, transacción). Fail closed.
import { buildSubmissionSchema } from "@/lib/schema";
import { ErrorEnvio, submitSurvey } from "@/lib/submit";
import type { AlmacenEnvios } from "@/lib/submit-store";
import { CLAVES_CABECERA, esquemaCabecera } from "./esquema";

export type DependenciasEnvio = {
  almacen: AlmacenEnvios;
  ahora?: () => number;
};

const CABECERAS = { "Cache-Control": "no-store" };
const MENSAJE_400 = "Datos de envío no válidos";
const MENSAJE_503 = "Servicio no disponible en este momento. Intenta de nuevo más tarde.";

function error(estado: number, mensaje: string): Response {
  return Response.json({ error: mensaje }, { status: estado, headers: CABECERAS });
}

// Quita las claves de cabecera para que el resto sea un envío estricto válido.
function sinCabecera(entrada: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(entrada).filter(([k]) => !(CLAVES_CABECERA as readonly string[]).includes(k)),
  );
}

export function crearManejadorEnvio(deps: DependenciasEnvio) {
  return async function POST(request: Request): Promise<Response> {
    let entrada: unknown;
    try {
      entrada = await request.json();
    } catch {
      return error(400, MENSAJE_400);
    }
    if (typeof entrada !== "object" || entrada === null || Array.isArray(entrada)) {
      return error(400, MENSAJE_400);
    }
    const objeto = entrada as Record<string, unknown>;

    const cabecera = esquemaCabecera.safeParse(objeto);
    if (!cabecera.success) return error(400, MENSAJE_400);
    const { seccion, submissionId, consentVersion } = cabecera.data;

    const cuerpo = buildSubmissionSchema(seccion).safeParse(sinCabecera(objeto));
    if (!cuerpo.success) return error(400, MENSAJE_400);

    try {
      const { code } = await submitSurvey(
        { ...cuerpo.data, submissionId, consentVersion },
        seccion,
        deps.almacen,
        deps.ahora?.() ?? Date.now(),
      );
      return Response.json({ code }, { status: 200, headers: CABECERAS });
    } catch (e) {
      if (e instanceof ErrorEnvio) return error(e.estado, e.message);
      return error(503, MENSAJE_503);
    }
  };
}
