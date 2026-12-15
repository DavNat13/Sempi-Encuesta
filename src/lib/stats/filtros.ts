// Filtros del panel de estadísticas (RF-20). Se validan con Zod antes de cualquier consulta:
// lo que no cumple el esquema nunca llega a una RPC (docs/08, S-21).
import { z } from "zod";

// Rangos de edad tal como se guardan en submissions.age_range.
export const RANGOS_EDAD = ["18-24", "25-34", "35-44", "45+"] as const;

const fecha = z.iso.date().refine((f) => !Number.isNaN(Date.parse(f)), "Fecha inválida");

export const esquemaFiltros = z
  .object({
    seccion: z.enum(["casados", "por_casarse", "todas"]).default("todas"),
    desde: fecha.optional(),
    hasta: fecha.optional(),
    edad: z.enum([...RANGOS_EDAD, "todas"]).default("todas"),
  })
  .refine((f) => !f.desde || !f.hasta || f.desde <= f.hasta, {
    message: "La fecha inicial no puede ser posterior a la final.",
    path: ["desde"],
  });

export type Filtros = z.infer<typeof esquemaFiltros>;
