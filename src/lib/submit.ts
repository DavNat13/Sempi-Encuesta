// Envío final de la encuesta (docs/03, paso 4; docs/08, S-02 y S-08).
// Orden: token y submissionId -> tiempo mínimo -> rutas estrictas -> idempotencia ->
// verificar audios -> mover pending/ a final/ (con compensación) -> RPC ->
// si la RPC falla y no hay fila, devolver audios a pending/ (503) -> borrar descartados.
import type { Section } from "./questions";
import type { SubmissionInput } from "./schema";
import { verifySessionToken } from "./session";
import {
  devolverAPending,
  filasAudio,
  moverAudios,
  moverOCompensar,
  presentes,
  validarRutas,
  verificarAudios,
} from "./submit-audios";
import { ErrorEnvio, conAlmacen } from "./submit-error";
import {
  TIEMPO_MINIMO_ENVIO_MS,
  estadoP23,
  generarCodigoEnvio,
  separarCondicionales,
  type AudioEntrada,
} from "./submit-rules";
import { almacenEnviosSupabase } from "./submit-supabase";
import type { AlmacenEnvios, ArchivoPendiente, FilaEnvio } from "./submit-store";

export { ErrorEnvio } from "./submit-error";

export type EntradaEnvio = SubmissionInput & {
  submissionId: string;
  consentVersion: string;
};

type Reglas = ReturnType<typeof separarCondicionales>;

export async function submitSurvey(
  entrada: EntradaEnvio,
  section: Section,
  almacen: AlmacenEnvios = almacenEnviosSupabase,
  ahora: number = Date.now(),
): Promise<{ code: string }> {
  const sesion = verifySessionToken(entrada.sessionToken, ahora);
  if (!sesion) throw new ErrorEnvio(401, "Tu sesión venció. Recarga la página.");
  if (sesion.id !== entrada.submissionId) {
    throw new ErrorEnvio(400, "La sesión no corresponde a este envío.");
  }
  if (ahora - sesion.issuedAt < TIEMPO_MINIMO_ENVIO_MS) {
    throw new ErrorEnvio(400, "Envío demasiado rápido. Revisa tus respuestas antes de enviar.");
  }
  const id = sesion.id;
  const reglas = separarCondicionales(section, entrada.answers, entrada.audios);
  validarRutas(id, entrada.audios);

  const existente = await conAlmacen(() => almacen.buscarCodigo(id));
  if (existente !== null) {
    await completarExistente(almacen, id, reglas);
    return { code: existente };
  }

  let pendientes: ArchivoPendiente[];
  try {
    pendientes = await conAlmacen(() => verificarAudios(almacen, id, reglas.audios));
  } catch (e) {
    // Idempotencia (I-2): otro envío con el mismo id pudo guardarse mientras se verificaba.
    const guardado = await conAlmacen(() => almacen.buscarCodigo(id));
    if (guardado !== null) return { code: guardado };
    throw e;
  }

  await conAlmacen(() => moverOCompensar(almacen, id, reglas.audios));
  const fila: FilaEnvio = {
    id,
    code: generarCodigoEnvio(),
    section,
    consentVersion: entrada.consentVersion,
    consentAt: new Date(sesion.issuedAt),
    answers: reglas.answers,
    pieces: entrada.pieces,
    satisfaction: entrada.satisfaction,
    hasStationery: estadoP23(section, reglas.answers),
    audios: filasAudio(id, reglas.audios),
  };
  const code = await guardarOCompensar(almacen, id, reglas.audios, fila);
  await borrarDescartados(almacen, reglas.descartados, pendientes);
  return { code };
}

// Reintento de un envío ya guardado: mueve solo los audios que siguen en pending/.
async function completarExistente(almacen: AlmacenEnvios, id: string, reglas: Reglas): Promise<void> {
  const pendientes = await conAlmacen(() => almacen.listarPendientes(id));
  const vigentes = new Set(presentes(pendientes, reglas.audios.map((a) => a.path)));
  const audios: AudioEntrada[] = reglas.audios.filter((a) => vigentes.has(a.path));
  await conAlmacen(() => moverAudios(almacen, id, audios));
  await borrarDescartados(almacen, reglas.descartados, pendientes);
}

// Guarda la fila con la RPC. Si falla y el envío no quedó guardado, devuelve los audios a pending/.
async function guardarOCompensar(
  almacen: AlmacenEnvios,
  id: string,
  audios: AudioEntrada[],
  fila: FilaEnvio,
): Promise<string> {
  try {
    const { code } = await conAlmacen(() => almacen.guardarEnvio(fila));
    return code;
  } catch (e) {
    // Si la RPC llegó a confirmarse pero la respuesta se perdió, no se deshace nada.
    const guardado = await conAlmacen(() => almacen.buscarCodigo(id));
    if (guardado !== null) return guardado;
    await conAlmacen(() => devolverAPending(almacen, id, audios));
    throw e;
  }
}

// Solo después de confirmar el envío. Si el borrado falla, el envío ya está guardado.
async function borrarDescartados(
  almacen: AlmacenEnvios,
  descartados: string[],
  pendientes: ArchivoPendiente[],
): Promise<void> {
  const rutas = presentes(pendientes, descartados);
  if (rutas.length === 0) return;
  try {
    await almacen.borrarArchivos(rutas);
  } catch {
    // Mejor esfuerzo: el archivo queda en pending/ hasta una limpieza posterior.
  }
}
