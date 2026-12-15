// Defensa en profundidad (docs/08, S-08): el borrado solo acepta rutas bajo pending/.
// El error no incluye la ruta rechazada, para no filtrarla a los registros.
const PREFIJO_BORRABLE = "pending/";

export function asegurarRutasBorrables(rutas: string[]): void {
  for (const ruta of rutas) {
    if (!ruta.startsWith(PREFIJO_BORRABLE) || ruta.split("/").includes("..")) {
      throw new Error("Borrado rechazado: solo se pueden borrar rutas de pending/.");
    }
  }
}
