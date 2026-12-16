// Comprobación y movimiento de los audios del envío (docs/08, S-01 y S-08).
import { normalizeMime } from "./audio-path";
import { LIMITES } from "./schema";
import { rutaFinal, type AudioEntrada } from "./submit-rules";
import { ErrorEnvio } from "./submit-error";
import type { AlmacenEnvios, ArchivoPendiente, AudioFila } from "./submit-store";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
// Nombre exacto de un audio pendiente: pNN-{uuid}.{ext}, con extensión de audio-path.
const NOMBRE_AUDIO = new RegExp(`^p\\d{2}-${UUID}\\.(webm|m4a|ogg)$`, "i");

// Ruta exacta pending/{id}/{nombre}. Rechaza "..", barras extra y otros envíos.
export function esRutaPendiente(id: string, ruta: string): boolean {
  const prefijo = `pending/${id}/`;
  return ruta.startsWith(prefijo) && NOMBRE_AUDIO.test(ruta.slice(prefijo.length));
}

// Solo se aceptan rutas con el patrón exacto y sin repetir.
export function validarRutas(id: string, audios: AudioEntrada[]): void {
  const vistas = new Set<string>();
  for (const audio of audios) {
    if (!esRutaPendiente(id, audio.path) || vistas.has(audio.path)) {
      throw new ErrorEnvio(400, "Ruta de audio no válida");
    }
    vistas.add(audio.path);
  }
}

// Rutas de la lista que de verdad están en pending/ según listarPendientes.
export function presentes(pendientes: ArchivoPendiente[], rutas: string[]): string[] {
  const conjunto = new Set(pendientes.map((p) => p.path));
  return rutas.filter((ruta) => conjunto.has(ruta));
}

export type Verificacion = { pendientes: ArchivoPendiente[]; aMover: AudioEntrada[] };

// Tamaño y MIME del archivo real coinciden con los declarados.
function cumple(real: ArchivoPendiente | undefined, audio: AudioEntrada): boolean {
  return (
    real !== undefined &&
    real.sizeBytes === audio.sizeBytes &&
    normalizeMime(real.mime) === audio.mime
  );
}

// Cada audio debe estar en pending/ (hay que moverlo) o ya en final/ (reintento tras un
// movimiento parcial). Si no está en ninguno con tamaño y MIME correctos, pide volver a grabar esa pregunta.
// También recuenta los pendientes del envío en el servidor (tope de 40).
export async function verificarAudios(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
): Promise<Verificacion> {
  // Una sola listación por carpeta, en paralelo (no una por audio).
  const [pendientes, finales] = await Promise.all([
    almacen.listarPendientes(id),
    almacen.listarFinales(id),
  ]);
  if (pendientes.length > LIMITES.audiosMax) {
    throw new ErrorEnvio(400, "Hay demasiados audios para este envío.");
  }
  const enPending = new Map(pendientes.map((p) => [p.path, p]));
  const enFinal = new Map(finales.map((f) => [f.path, f]));
  const aMover: AudioEntrada[] = [];
  for (const audio of audios) {
    if (cumple(enPending.get(audio.path), audio)) {
      aMover.push(audio);
    } else if (!cumple(enFinal.get(rutaFinal(audio.path, id)), audio)) {
      throw new ErrorEnvio(
        400,
        `Un audio no se subió completo: vuelve a grabar la pregunta ${audio.questionKey}.`,
      );
    }
  }
  return { pendientes, aMover };
}

// Filas de audio con su ruta final (la misma que usa moverAudios).
export function filasAudio(id: string, audios: AudioEntrada[]): AudioFila[] {
  return audios.map((a) => ({
    questionKey: a.questionKey,
    storagePath: rutaFinal(a.path, id),
    mime: a.mime,
    durationS: a.durationS,
    sizeBytes: a.sizeBytes,
  }));
}

// Mueve cada audio a su ruta final, en paralelo. Idempotente: sirve para reintentos.
export async function moverAudios(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
): Promise<void> {
  await Promise.all(audios.map((a) => almacen.moverAudio(a.path, rutaFinal(a.path, id))));
}

// Como moverAudios, pero espera a todos los movimientos (sin dejar ninguno en vuelo).
// Si alguno falla, devuelve a pending/ los que sí se movieron y relanza el primer error.
export async function moverOCompensar(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
): Promise<void> {
  const resultados = await Promise.allSettled(
    audios.map((a) => almacen.moverAudio(a.path, rutaFinal(a.path, id))),
  );
  const fallo = resultados.find((r): r is PromiseRejectedResult => r.status === "rejected");
  if (!fallo) return;
  const movidos = audios.filter((_, i) => resultados[i].status === "fulfilled");
  await devolverAPending(almacen, id, movidos);
  throw fallo.reason;
}

// Deshace el movimiento: final/ -> pending/. Se detiene en el primer fallo y devuelve los
// audios que no pudo devolver (se asume que siguen en final/, sin fila que los apunte).
export async function devolverAPending(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
): Promise<AudioEntrada[]> {
  for (let i = 0; i < audios.length; i++) {
    try {
      await almacen.moverAudio(rutaFinal(audios[i].path, id), audios[i].path);
    } catch {
      return audios.slice(i);
    }
  }
  return [];
}
