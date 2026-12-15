import "server-only";
// Adaptador real del límite de peticiones sobre la tabla rate_limits, mediante la
// función incrementar_limite (migración 004). Un solo cliente por proceso, creado
// de forma perezosa la primera vez que se necesita.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AlmacenLimite } from "./rate-limit-store";

let cliente: SupabaseClient | undefined;

function obtenerCliente(): SupabaseClient {
  if (cliente) return cliente;
  const url = process.env.SUPABASE_URL;
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !llave) {
    throw new Error(
      "Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY para el límite de peticiones.",
    );
  }
  cliente = createClient(url, llave, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cliente;
}

export const almacenSupabase: AlmacenLimite = {
  async incrementar(clave, inicioVentana, expiraEn) {
    const { data, error } = await obtenerCliente().rpc("incrementar_limite", {
      p_key: clave,
      p_window_start: new Date(inicioVentana).toISOString(),
      p_expires_at: new Date(expiraEn).toISOString(),
    });
    if (error) {
      throw new Error("No se pudo registrar la petición en el límite.");
    }
    if (!Number.isInteger(data)) {
      throw new Error("La respuesta del límite no es un entero válido.");
    }
    return data as number;
  },
};
