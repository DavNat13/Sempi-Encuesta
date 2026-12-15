// Límite de peticiones por ventana fija y hash de IP con sal (S-03, S-18).
// La IP nunca se guarda en claro: solo su HMAC-SHA256 con RATE_LIMIT_SALT.
import { createHmac } from "node:crypto";
import { almacenSupabase } from "./rate-limit-supabase";
import type { AlmacenLimite } from "./rate-limit-store";

export function hashIp(ip: string): string {
  const sal = process.env.RATE_LIMIT_SALT;
  if (!sal) {
    throw new Error(
      "Falta la variable de entorno RATE_LIMIT_SALT para anonimizar la IP.",
    );
  }
  return createHmac("sha256", sal).update(ip).digest("hex");
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowSec: number,
  almacen: AlmacenLimite = almacenSupabase,
): Promise<{ allowed: boolean }> {
  const duracion = windowSec * 1000;
  const ahora = Date.now();
  const inicioVentana = Math.floor(ahora / duracion) * duracion;
  const conteo = await almacen.incrementar(
    key,
    inicioVentana,
    inicioVentana + duracion,
  );
  return { allowed: conteo <= limit };
}
