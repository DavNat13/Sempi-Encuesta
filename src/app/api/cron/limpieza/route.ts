// Ruta GET /api/cron/limpieza: limpieza diaria de audios huérfanos (Vercel Cron, T13).
// La lógica vive en manejador.ts y servicio en src/lib/limpieza-servicio.ts.
import { escribirInformeEnDisco } from "@/lib/limpieza-informe";
import { ejecutarLimpieza } from "@/lib/limpieza-servicio";
import { almacenLimpiezaSupabase } from "@/lib/limpieza-supabase";
import { crearManejadorLimpieza } from "./manejador";

export const dynamic = "force-dynamic";

export const GET = crearManejadorLimpieza({
  ejecutar: () =>
    ejecutarLimpieza({
      almacen: almacenLimpiezaSupabase,
      ahora: () => Date.now(),
      escribirInforme: escribirInformeEnDisco,
    }),
});
