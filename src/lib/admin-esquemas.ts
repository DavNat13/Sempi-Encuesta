// Validación de parámetros del panel admin con Zod (docs/08, S-21 y entradas).
import { z } from "zod";

export const TAMANO_PAGINA = 25;
export const MAX_PAGINA = 10000;

export const esquemaId = z.uuid();

export const esquemaListado = z.object({
  seccion: z.enum(["casados", "por_casarse"]).optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).max(MAX_PAGINA).catch(1),
});

// Valores fuera de rango se ignoran y vuelven a los valores por defecto.
export function parsearListado(entrada: Record<string, string | undefined>) {
  return esquemaListado.parse(entrada);
}

export const esquemaBorrado = z.object({
  id: esquemaId,
  confirmar: z.literal("si"),
});

export function rangoPagina(pagina: number): { desde: number; hasta: number } {
  const desde = (pagina - 1) * TAMANO_PAGINA;
  return { desde, hasta: desde + TAMANO_PAGINA - 1 };
}

export function totalPaginas(total: number): number {
  return Math.max(1, Math.ceil(total / TAMANO_PAGINA));
}
