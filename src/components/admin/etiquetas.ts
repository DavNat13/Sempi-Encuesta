// Textos y formato compartidos por el panel admin (español de Chile).
import type { Section } from "@/lib/questions";

export const ETIQUETA_SECCION: Record<Section, string> = {
  casados: "Ya casados",
  por_casarse: "Por casarse",
};

export function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-CL", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Santiago",
  });
}
