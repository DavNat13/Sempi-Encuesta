// Cliente de la subida de audios y del envío final (docs/03, paso 4; docs/08, S-01).
// Recibe fetch inyectable: las pruebas usan respuestas falsas, sin red.
import { baseMime } from "@/components/audio/recorderMime";
import type { SesionEnvio } from "./sesion-publica";

export const MENSAJE_REINTENTAR =
  "No pudimos enviar tu encuesta. Revisa tu conexión y vuelve a intentarlo: tus respuestas siguen guardadas.";
export const MENSAJE_SIN_SESION =
  "No encontramos tu sesión de envío. Vuelve a la portada y elige la sección otra vez.";

// Error con mensaje ya en español, listo para mostrar a la persona.
export class ErrorEnvioCliente extends Error {}

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export interface AudioSubido {
  questionKey: string;
  path: string;
  mime: string;
  durationS: number;
  sizeBytes: number;
}

export interface GrabacionSubible {
  blob: Blob;
  mime: string;
  segundos: number;
}

// 4xx con mensaje del servidor se muestra tal cual; el resto (5xx, red) usa el aviso genérico.
function mensajeDeError(estado: number, error: unknown): string {
  if (estado >= 400 && estado < 500 && typeof error === "string" && error.length > 0) return error;
  return MENSAJE_REINTENTAR;
}

async function postJson(fetchFn: Fetch, url: string, cuerpo: unknown): Promise<Record<string, unknown>> {
  let respuesta: Response;
  try {
    respuesta = await fetchFn(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorEnvioCliente(MENSAJE_REINTENTAR);
  }
  const datos = (await respuesta.json().catch(() => ({}))) as Record<string, unknown>;
  if (!respuesta.ok) throw new ErrorEnvioCliente(mensajeDeError(respuesta.status, datos.error));
  return datos;
}

// Espera a todas las subidas en paralelo. Si alguna falla, rechaza con su error solo cuando
// terminaron todas, para no dejar subidas en vuelo al reintentar.
export async function esperarTodas(subidas: Promise<unknown>[]): Promise<void> {
  const resultados = await Promise.allSettled(subidas);
  const fallo = resultados.find((r): r is PromiseRejectedResult => r.status === "rejected");
  if (fallo) throw fallo.reason;
}

// Pide una URL firmada, sube el blob con PUT y devuelve la ruta pendiente y los datos del envío.
export async function subirAudio(
  fetchFn: Fetch,
  sesion: SesionEnvio,
  questionKey: string,
  grabacion: GrabacionSubible,
): Promise<AudioSubido> {
  const mime = baseMime(grabacion.mime).toLowerCase();
  const datos = await postJson(fetchFn, "/api/upload-url", {
    sessionToken: sesion.sessionToken,
    questionKey,
    mime,
  });
  const { uploadUrl, path } = datos;
  if (typeof uploadUrl !== "string" || typeof path !== "string") {
    throw new ErrorEnvioCliente(MENSAJE_REINTENTAR);
  }
  let subida: Response;
  try {
    subida = await fetchFn(uploadUrl, {
      method: "PUT",
      headers: { "content-type": mime },
      body: grabacion.blob,
    });
  } catch {
    throw new ErrorEnvioCliente(MENSAJE_REINTENTAR);
  }
  if (!subida.ok) throw new ErrorEnvioCliente(MENSAJE_REINTENTAR);
  return {
    questionKey,
    path,
    mime,
    durationS: Math.max(grabacion.segundos, 1),
    sizeBytes: grabacion.blob.size,
  };
}

// Envía el cuerpo de /api/submit. El código sale solo de la respuesta del servidor.
export async function enviarEncuesta(fetchFn: Fetch, cuerpo: unknown): Promise<{ code: string }> {
  const datos = await postJson(fetchFn, "/api/submit", cuerpo);
  if (typeof datos.code !== "string" || datos.code.length === 0) {
    throw new ErrorEnvioCliente(MENSAJE_REINTENTAR);
  }
  return { code: datos.code };
}
