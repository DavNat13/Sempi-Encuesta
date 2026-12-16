// Lectura de argumentos del script de retención (docs/cumplimiento.md). Fecha de corte en ISO (AAAA-MM-DD),
// interpretada como medianoche UTC. Sin --confirmar el script solo simula.
export const USO = [
  "Uso:",
  "  npx vite-node -c scripts/vite-retencion.config.mjs scripts/retencion.ts AAAA-MM-DD [--confirmar]",
  "  npx vite-node -c scripts/vite-retencion.config.mjs scripts/retencion.ts --codigo CODIGO [--confirmar]",
  "Sin --confirmar no se borra nada.",
].join("\n");

export type Orden =
  | { tipo: "corte"; corte: Date; confirmar: boolean }
  | { tipo: "codigo"; codigo: string; confirmar: boolean }
  | { tipo: "error"; mensaje: string };

function fechaIso(texto: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== texto ? null : fecha;
}

export function leerArgumentos(args: string[], ahora: Date = new Date()): Orden {
  const confirmar = args.includes("--confirmar");
  const i = args.indexOf("--codigo");
  const codigo = i >= 0 ? args[i + 1] : undefined;
  if (i >= 0 && (!codigo || codigo.startsWith("--"))) {
    return { tipo: "error", mensaje: "Falta el código después de --codigo." };
  }
  const posicionales = args.filter((a, k) => !a.startsWith("--") && (i < 0 || k !== i + 1));
  if (codigo !== undefined) {
    if (posicionales.length > 0) return { tipo: "error", mensaje: "Usa --codigo o una fecha de corte, no ambos." };
    return { tipo: "codigo", codigo, confirmar };
  }
  if (posicionales.length !== 1) return { tipo: "error", mensaje: "Indica una fecha de corte AAAA-MM-DD." };
  const corte = fechaIso(posicionales[0]);
  if (!corte) return { tipo: "error", mensaje: "La fecha de corte debe tener formato AAAA-MM-DD y ser válida." };
  if (corte.getTime() > ahora.getTime()) {
    return { tipo: "error", mensaje: "La fecha de corte no puede ser futura." };
  }
  return { tipo: "corte", corte, confirmar };
}
