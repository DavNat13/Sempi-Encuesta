// POST /api/admin/delete: borra un envío y sus audios (derecho de borrado). Solo con sesión admin.
import { almacenAdminSupabase } from "@/lib/admin-supabase";
import { manejarBorrado } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return manejarBorrado(request, almacenAdminSupabase);
}
