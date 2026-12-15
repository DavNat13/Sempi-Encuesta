import { readFileSync } from "node:fs";
import { join } from "node:path";

// Lee un documento legal de docs/legal. Solo se usa desde componentes de servidor.
// next.config.ts incluye estos archivos en el despliegue (outputFileTracingIncludes).
export function leerDocumento(archivo: string): string {
  return readFileSync(join(process.cwd(), "docs", "legal", archivo), "utf8");
}
