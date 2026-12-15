// Ruta POST /api/submit: envío final de la encuesta (T12).
// Siempre dinámica y sin caché; la lógica vive en manejador.ts.
import { almacenEnviosSupabase } from "@/lib/submit-supabase";
import { crearManejadorEnvio } from "./manejador";

export const dynamic = "force-dynamic";

export const POST = crearManejadorEnvio({ almacen: almacenEnviosSupabase });
