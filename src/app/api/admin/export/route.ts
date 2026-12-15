// GET /api/admin/export: CSV de envios sin enlaces a audios (S-11). Solo con sesión admin.
import { almacenAdminSupabase } from "@/lib/admin-supabase";
import { manejarExportacion } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return manejarExportacion(request, almacenAdminSupabase);
}
