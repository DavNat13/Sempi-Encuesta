// Autorización del cron de Vercel: Authorization: Bearer <CRON_SECRET> (docs/08, S-08).
// Compara en tiempo constante. La longitud se revisa primero: timingSafeEqual la exige.
import { timingSafeEqual } from "node:crypto";

const PREFIJO = "Bearer ";

export function autorizadoCron(cabecera: string | null, secreto: string | undefined): boolean {
  if (!secreto || !cabecera || !cabecera.startsWith(PREFIJO)) return false;
  const recibido = Buffer.from(cabecera.slice(PREFIJO.length), "utf8");
  const esperado = Buffer.from(secreto, "utf8");
  if (recibido.length === 0 || recibido.length !== esperado.length) return false;
  return timingSafeEqual(recibido, esperado);
}
