// Ayudas compartidas por las pruebas de seguridad (docs/08, docs/11). Sin red ni base de datos.
import { afterEach, beforeEach } from "vitest";
import { ADMIN_COOKIE, createAdminSession } from "@/lib/admin-session";
import { getQuestions } from "@/lib/questions";
import { signSessionToken } from "@/lib/session";
import { crearAlmacenEnviosFalso } from "@/lib/submit-store.test-helper";

export const ID = "3f2b1c4e-8a9d-4b6e-9c1f-2a7d5e8b0c34";
export const EMITIDO = 1_800_000_000_000;
export const AHORA_ENVIO = EMITIDO + 25_000;
export const BASE = getQuestions("por_casarse")[0].key;
export const RUTA_BASE = `pending/${ID}/${BASE}-9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b.webm`;
export const META = { sizeBytes: 2048, mime: "audio/webm" };
// Cargas de inyección típicas y caracteres raros (unicode de ancho completo, NUL, bidi).
export const CARGAS = [
  "' OR 1=1 --",
  "x'; DROP TABLE submissions; --",
  "\"comillas\" y 'simples' `tick`",
  "＇ ＯＲ １＝１ \u0000 ‮abc",
  "<script>alert(1)</script>",
];
export const IP = "203.0.113.9";
export const URL_SESION = "http://localhost/api/session";
export const URL_ENVIO = "http://localhost/api/submit";

const VARIABLES = ["SESSION_SECRET", "RATE_LIMIT_SALT"] as const;

// Fija secretos de prueba antes de cada caso y restaura los originales al terminar.
export function usarEntornoDePrueba(): void {
  const originales = VARIABLES.map((v) => process.env[v]);
  beforeEach(() => {
    process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
    process.env.RATE_LIMIT_SALT = "sal-de-prueba-largo-0123456789";
  });
  afterEach(() => {
    VARIABLES.forEach((v, i) => {
      if (originales[i] === undefined) delete process.env[v];
      else process.env[v] = originales[i];
    });
  });
}

export function pedidoJson(url: string, cuerpo: unknown, cabeceras: Record<string, string> = {}): Request {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...cabeceras },
    body: JSON.stringify(cuerpo),
  });
}

export function pedidoGet(url: string, cabeceras: Record<string, string> = {}): Request {
  return new Request(url, { headers: cabeceras });
}

export function cabeceraAdmin(): Record<string, string> {
  return { cookie: `${ADMIN_COOKIE}=${createAdminSession()}` };
}

export function audioBase(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    questionKey: BASE,
    path: RUTA_BASE,
    mime: "audio/webm",
    durationS: 12,
    sizeBytes: META.sizeBytes,
    ...extra,
  };
}

// Cuerpo del envío sin la cabecera (seccion, submissionId, consentVersion): lo que valida buildSubmissionSchema.
export function cuerpoEnvio(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    sessionToken: signSessionToken(ID, EMITIDO),
    answers: { [BASE]: "hola" },
    pieces: [],
    satisfaction: 4,
    audios: [audioBase()],
    website: "",
    ...extra,
  };
}

// Pedido completo a POST /api/submit, con la cabecera de sección y envío.
export function pedidoEnvio(cuerpo: Record<string, unknown>): Request {
  return pedidoJson(URL_ENVIO, {
    seccion: "por_casarse",
    submissionId: ID,
    consentVersion: "v1",
    ...cuerpo,
  });
}

export function almacenEnviosConAudio() {
  return crearAlmacenEnviosFalso({ [RUTA_BASE]: META });
}

// Mensaje de error de una respuesta JSON; lo que devuelven las rutas es texto en español.
export async function mensaje(res: Response): Promise<string> {
  const json = (await res.json()) as { error?: unknown };
  return typeof json.error === "string" ? json.error : "";
}
