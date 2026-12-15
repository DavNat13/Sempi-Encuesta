// Ruta POST /api/admin/login: inicio de sesión del panel /admin (S-04, S-05, S-16).
// Siempre dinámica y sin caché; la lógica vive en manejador.ts.
import { verifyAdminPassword } from "@/lib/admin-password";
import { almacenSupabase } from "@/lib/rate-limit-supabase";
import { verifyTurnstile } from "@/lib/turnstile";
import { crearManejadorLoginAdmin } from "./manejador";

export const dynamic = "force-dynamic";

export const POST = crearManejadorLoginAdmin({
  almacen: almacenSupabase,
  verificarTurnstile: verifyTurnstile,
  verificarClave: verifyAdminPassword,
});
