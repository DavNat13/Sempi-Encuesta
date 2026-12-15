// Ruta POST /api/session: crea o renueva la sesión de envío (T10).
// Siempre dinámica y sin caché; la lógica vive en manejador.ts.
import { almacenSupabase } from "@/lib/rate-limit-supabase";
import { verifyTurnstile } from "@/lib/turnstile";
import { LIMITE_POR_IP, crearManejadorSesion } from "./manejador";

export const dynamic = "force-dynamic";

export const POST = crearManejadorSesion({
  almacen: almacenSupabase,
  verificarTurnstile: verifyTurnstile,
  limite: LIMITE_POR_IP,
});
