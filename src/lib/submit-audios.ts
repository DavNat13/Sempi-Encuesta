// Comprobación y movimiento de los audios del envío (docs/08, S-01 y S-08).
import { normalizeMime } from "./audio-path";
import { LIMITES } from "./schema";
import { rutaFinal, type AudioEntrada } from "./submit-rules";
import { ErrorEnvio } from "./submit-error";
import type { AlmacenEnvios, AudioFila } from "./submit-store";

// Solo se aceptan rutas dentro de pending/{id}/ y sin repetir.
export function validarRutas(id: string, audios: AudioEntrada[]): void {
  const vistas = new Set<string>();
  for (const audio of audios) {
    if (!audio.path.startsWith(`pending/${id}/`) || vistas.has(audio.path)) {
      throw new ErrorEnvio(400, "Ruta de audio no válida");
    }
    vistas.add(audio.path);
  }
}

// Comprueba que cada audio exista en pending/ con el tamaño y el MIME declarados,
// y recuenta los pendientes del envío en el servidor (tope de 40).
export async function verificarAudios(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
): Promise<void> {
  const pendientes = await almacen.listarPendientes(id);
  if (pendientes.length > LIMITES.audiosMax) {
    throw new ErrorEnvio(400, "Hay demasiados audios para este envío.");
  }
  const porRuta = new Map(pendientes.map((p) => [p.path, p]));
  for (const audio of audios) {
    const real = porRuta.get(audio.path);
    const ok =
      real !== undefined &&
      real.sizeBytes === audio.sizeBytes &&
      normalizeMime(real.mime) === audio.mime;
    if (!ok) {
      throw new ErrorEnvio(400, "Un audio no se subió completo. Vuelve a grabarlo.");
    }
  }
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

// Mueve cada audio a su ruta final. Idempotente: se puede repetir tras un fallo parcial.
export async function moverAudios(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
): Promise<void> {
  for (const audio of audios) {
    await almacen.moverAudio(audio.path, rutaFinal(audio.path, id));
  }
}
