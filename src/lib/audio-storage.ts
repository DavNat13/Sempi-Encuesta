// Adaptador de Supabase Storage para los audios pendientes (docs/08, S-01 y S-06).
// Solo el servidor lo usa, con la service role; el cliente nunca ve la clave.
// El cliente se crea de forma perezosa, como en rate-limit-supabase.ts.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const BUCKET_AUDIOS = "audios";

// Interfaz inyectable: las pruebas usan un almacén falso, sin red.
export interface AlmacenAudios {
  // Cuántos audios pendientes tiene el envío, contados en el servidor.
  contarPendientes(submissionId: string): Promise<number>;
  // URL firmada de subida para una ruta ya fijada por el servidor.
  firmarSubida(ruta: string): Promise<string>;
}

let cliente: SupabaseClient | undefined;

export function obtenerCliente(): SupabaseClient {
  if (cliente) return cliente;
  const url = process.env.SUPABASE_URL;
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !llave) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY para los audios.");
  }
  cliente = createClient(url, llave, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cliente;
}

export const almacenAudiosSupabase: AlmacenAudios = {
  async contarPendientes(submissionId) {
    const { data, error } = await obtenerCliente()
      .storage.from(BUCKET_AUDIOS)
      .list(`pending/${submissionId}`, { limit: 100 });
    if (error || !data) {
      throw new Error("No se pudo contar los audios del envío.");
    }
    // Las carpetas vacías y los archivos ocultos no cuentan como audios.
    return data.filter((f) => f.id !== null && !f.name.startsWith(".")).length;
  },

  async firmarSubida(ruta) {
    const { data, error } = await obtenerCliente()
      .storage.from(BUCKET_AUDIOS)
      .createSignedUploadUrl(ruta);
    if (error || !data) {
      throw new Error("No se pudo preparar la subida del audio.");
    }
    return data.signedUrl;
  },
};
