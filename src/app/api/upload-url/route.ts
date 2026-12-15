// Ruta POST /api/upload-url: URL firmada de subida de un audio (T11).
// Siempre dinámica y sin caché; la lógica vive en manejador.ts.
import { almacenAudiosSupabase } from "@/lib/audio-storage";
import { crearManejadorSubida } from "./manejador";

export const dynamic = "force-dynamic";

export const POST = crearManejadorSubida({ almacen: almacenAudiosSupabase });
