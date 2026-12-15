// Reglas del panel admin: borrado y URL de audio (docs/09, derecho de borrado; S-11).
import { TTL_AUDIO_SEGUNDOS, type AlmacenAdmin } from "./admin-tipos";

export { TTL_AUDIO_SEGUNDOS };

// Antes de borrar, todas las rutas deben pertenecer al envío (final/ o pending/ con su id).
function rutasDelEnvio(id: string, rutas: string[]): string[] {
  for (const ruta of rutas) {
    if (!ruta.startsWith(`final/${id}/`) && !ruta.startsWith(`pending/${id}/`)) {
      throw new Error("Ruta de audio ajena al envío; no se borra.");
    }
  }
  return rutas;
}

// Todo lo que el bucket guarda del envío: filas de audio_answers y objetos sueltos por prefijo.
async function rutasABorrar(almacen: AlmacenAdmin, id: string): Promise<string[]> {
  const [enTabla, finales, pendientes] = await Promise.all([
    almacen.rutasAudios(id),
    almacen.listarCarpeta(`final/${id}`),
    almacen.listarCarpeta(`pending/${id}`),
  ]);
  return rutasDelEnvio(id, [...new Set([...enTabla, ...finales, ...pendientes])]);
}

// Primero los archivos y luego la fila: si el primer paso falla, el envío sigue y se puede reintentar.
export async function borrarEnvio(almacen: AlmacenAdmin, id: string): Promise<boolean> {
  const rutas = await rutasABorrar(almacen, id);
  if (rutas.length > 0) await almacen.borrarArchivos(rutas);
  return almacen.borrarEnvio(id);
}

export function urlAudioFirmada(almacen: AlmacenAdmin, ruta: string): Promise<string> {
  return almacen.firmarLectura(ruta, TTL_AUDIO_SEGUNDOS);
}
