// Envío final de la encuesta (docs/03, paso 4; docs/08, S-02 y S-08).
// Orden: token y submissionId -> tiempo mínimo -> idempotencia -> condicionales ->
// audios (ruta, existencia, tamaño, MIME, tope) -> RPC en transacción -> mover a final.
import type { Section } from "./questions";
import type { SubmissionInput } from "./schema";
import { verifySessionToken } from "./session";
import { filasAudio, moverAudios, validarRutas, verificarAudios } from "./submit-audios";
import { ErrorEnvio, conAlmacen } from "./submit-error";
import {
  TIEMPO_MINIMO_ENVIO_MS,
  estadoP23,
  generarCodigoEnvio,
  separarCondicionales,
} from "./submit-rules";
import { almacenEnviosSupabase } from "./submit-supabase";
import type { AlmacenEnvios, FilaEnvio } from "./submit-store";

export { ErrorEnvio } from "./submit-error";

export type EntradaEnvio = SubmissionInput & {
  submissionId: string;
  consentVersion: string;
};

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
    // Reintento: el envío ya está guardado; solo se completa el movimiento de audios.
    await conAlmacen(() => moverAudios(almacen, id, reglas.audios));
    return { code: existente };
  }

  await conAlmacen(() => almacen.borrarArchivos(reglas.descartados));
  await conAlmacen(() => verificarAudios(almacen, id, reglas.audios));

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
  const { code } = await conAlmacen(() => almacen.guardarEnvio(fila));
  await conAlmacen(() => moverAudios(almacen, id, reglas.audios));
  return { code };
}
