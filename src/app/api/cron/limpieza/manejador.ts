// Lógica de GET /api/cron/limpieza (T13). Autoriza con CRON_SECRET antes de tocar nada.
// Responde solo conteos: nunca nombres de archivo ni datos de respuestas.
import { autorizadoCron } from "@/lib/cron-auth";
import type { ResumenLimpieza } from "@/lib/limpieza-tipos";

export type DependenciasLimpieza = { ejecutar: () => Promise<ResumenLimpieza> };

const CABECERAS = { "Cache-Control": "no-store" };

export function crearManejadorLimpieza(deps: DependenciasLimpieza) {
  return async function GET(request: Request): Promise<Response> {
    const cabecera = request.headers.get("authorization");
    if (!autorizadoCron(cabecera, process.env.CRON_SECRET)) {
      return Response.json({ error: "No autorizado" }, { status: 401, headers: CABECERAS });
    }
    try {
      const resumen = await deps.ejecutar();
      return Response.json(resumen, { status: 200, headers: CABECERAS });
    } catch {
      console.error("Limpieza: falló la ejecución; revisar el servicio de almacenamiento.");
      return Response.json(
        { error: "Limpieza no disponible en este momento" },
        { status: 503, headers: CABECERAS },
      );
    }
  };
}
