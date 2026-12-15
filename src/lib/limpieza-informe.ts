// Informe de la limpieza para Katalina: rutas, nunca contenido de respuestas ni IPs.
// Los finales huérfanos y las filas en pending/ se listan y NO se borran automáticamente.
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { PlanLimpieza } from "./limpieza-plan";

export function formatearInforme(plan: PlanLimpieza, generadoEn: string): string {
  return JSON.stringify(
    {
      generadoEn,
      nota:
        "Revisar con Katalina finalesHuerfanos y pendientesConFila antes de borrar nada.",
      borrados: plan.borrar,
      finalesHuerfanos: plan.finalesHuerfanos,
      pendientesConFila: plan.pendientesConFila,
    },
    null,
    2,
  );
}

// Escritura local. En Vercel el disco es efímero (solo /tmp): ver el registro del servidor.
export async function escribirInformeEnDisco(texto: string): Promise<void> {
  const carpeta = join(tmpdir(), "sempi-limpieza");
  await mkdir(carpeta, { recursive: true });
  const nombre = `informe-${new Date().toISOString().slice(0, 10)}.json`;
  await writeFile(join(carpeta, nombre), texto, "utf8");
}
