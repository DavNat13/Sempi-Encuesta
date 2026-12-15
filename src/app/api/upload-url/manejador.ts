// Lógica de POST /api/upload-url (S-01; docs/08-seguridad.md).
// Orden: validar cuerpo -> sesión firmada -> clave de pregunta -> formato ->
// tope de 40 audios contado en el servidor -> URL firmada con ruta fijada.
import { buildPendingPath, esClaveDePregunta, normalizeMime } from "@/lib/audio-path";
import type { AlmacenAudios } from "@/lib/audio-storage";
import { LIMITES } from "@/lib/schema";
import { verifySessionToken } from "@/lib/session";
import { esquemaSubida } from "./esquema";

export type DependenciasSubida = { almacen: AlmacenAudios };

const CABECERAS = { "Cache-Control": "no-store" };

function error(estado: number, mensaje: string): Response {
  return Response.json({ error: mensaje }, { status: estado, headers: CABECERAS });
}

export function crearManejadorSubida(deps: DependenciasSubida) {
  return async function POST(request: Request): Promise<Response> {
    let entrada: unknown;
    try {
      entrada = await request.json();
    } catch {
      return error(400, "Datos de subida no válidos");
    }
    const resultado = esquemaSubida.safeParse(entrada);
    if (!resultado.success) return error(400, "Datos de subida no válidos");
    const { sessionToken, questionKey, mime } = resultado.data;

    const sesion = verifySessionToken(sessionToken);
    if (!sesion) return error(401, "Tu sesión venció. Recarga la página.");

    if (!esClaveDePregunta(questionKey)) {
      return error(400, "Pregunta no válida");
    }
    const tipo = normalizeMime(mime);
    if (!tipo) return error(400, "Formato de audio no permitido");

    try {
      const pendientes = await deps.almacen.contarPendientes(sesion.id);
      if (pendientes >= LIMITES.audiosMax) {
        return error(429, "Ya alcanzaste el máximo de 40 audios para este envío.");
      }
      const path = buildPendingPath(sesion.id, questionKey, tipo);
      const uploadUrl = await deps.almacen.firmarSubida(path);
      return Response.json({ uploadUrl, path }, { status: 200, headers: CABECERAS });
    } catch {
      return error(503, "Servicio no disponible en este momento. Intenta de nuevo más tarde.");
    }
  };
}
