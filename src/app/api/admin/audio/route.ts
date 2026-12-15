// GET /api/admin/audio?id=: redirige a una URL firmada de 60 s para un audio. Solo con sesión admin.
import { almacenAdminSupabase } from "@/lib/admin-supabase";
import { manejarAudio } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return manejarAudio(request, almacenAdminSupabase);
}
