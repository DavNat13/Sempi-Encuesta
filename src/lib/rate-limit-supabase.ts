// Adaptador real del límite de peticiones sobre la tabla rate_limits.
// Pendiente: requiere el proyecto de desarrollo de Supabase y la función
// incrementar_limite (migración aún no creada). No se ejecuta en las pruebas.
import { createClient } from "@supabase/supabase-js";
import type { AlmacenLimite } from "./rate-limit-store";

export const almacenSupabase: AlmacenLimite = {
  async incrementar(clave, inicioVentana, expiraEn) {
    const url = process.env.SUPABASE_URL;
    const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !llave) {
      throw new Error(
        "Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY para el límite de peticiones.",
      );
    }
    const cliente = createClient(url, llave, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await cliente.rpc("incrementar_limite", {
      p_key: clave,
      p_window_start: new Date(inicioVentana).toISOString(),
      p_expires_at: new Date(expiraEn).toISOString(),
    });
    if (error) {
      throw new Error("No se pudo registrar la petición en el límite.");
    }
    return Number(data);
  },
};
