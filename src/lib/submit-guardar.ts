// Guardado del envío con compensación (docs/08, S-08).
// Si la RPC falla, primero se consulta si la fila quedó guardada (la RPC pudo confirmarse
// aunque la respuesta se perdiera). Solo si no hay fila se devuelven los audios a pending/.
import { devolverAPending } from "./submit-audios";
import { ErrorEnvio, conAlmacen } from "./submit-error";
import type { AudioEntrada } from "./submit-rules";
import type { AlmacenEnvios, FilaEnvio } from "./submit-store";

const MSG_REINTENTO = (id: string) =>
  `Servicio no disponible en este momento. Guarda este identificador para reintentar el envío: ${id}`;

export async function guardarOCompensar(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
  fila: FilaEnvio,
): Promise<string> {
  try {
    const { code } = await conAlmacen(() => almacen.guardarEnvio(fila));
    return code;
  } catch (causa) {
    return recuperarTrasFallo(almacen, id, audios, causa);
  }
}

// Tras un fallo de la RPC. Si la fila existe, devuelve su código y no toca los audios.
// Si no existe, devuelve los audios a pending/ aunque la consulta previa haya fallado.
async function recuperarTrasFallo(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
  causa: unknown,
): Promise<string> {
  let guardado: string | null = null;
  try {
    guardado = await conAlmacen(() => almacen.buscarCodigo(id));
  } catch {
    guardado = null;
  }
  if (guardado !== null) return guardado;
  const sinDevolver = await devolverAPending(almacen, id, audios);
  if (sinDevolver.length > 0) {
    registrarCompensacionFallida(id, sinDevolver.map((a) => a.questionKey));
    throw new ErrorEnvio(503, MSG_REINTENTO(id));
  }
  throw causa;
}

// Registro sin IP, sin respuestas y sin nombres de archivo: solo el id del envío y las
// claves de pregunta (question_key) cuyos audios quedaron en final/ sin fila.
// Es la base de la reconciliación de la Tarea 13.
function registrarCompensacionFallida(id: string, claves: string[]): void {
  console.error(
    `Envío ${id}: audios en final/ sin fila tras un fallo de la RPC. Reconciliar (question_key): ${claves.join(", ")}.`,
  );
}
