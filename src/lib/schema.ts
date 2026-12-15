import { z } from "zod";
import { PIEZAS, getQuestions } from "./questions";
import type { Section } from "./questions";

// Límites de entrada (docs/08-seguridad.md S-01, S-03, S-09; docs/02 RNF-09).
export const LIMITES = {
  respuestaMax: 5000,
  apodoMax: 60,
  audiosMax: 40,
  audioSegundosMax: 300,
  audioBytesMax: 10 * 1024 * 1024,
  tokenMax: 512,
  rutaMax: 300,
} as const;

export const MIMES_AUDIO = ["audio/webm", "audio/mp4", "audio/ogg"] as const;
type MimeAudio = (typeof MIMES_AUDIO)[number];

// Extensiones permitidas para cada MIME de audio.
const EXTENSIONES: Record<MimeAudio, readonly string[]> = {
  "audio/webm": ["webm"],
  "audio/mp4": ["m4a", "mp4"],
  "audio/ogg": ["ogg"],
};

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
// Ruta fijada por el servidor (S-01): pending/{submission_id}/{question_key}-{uuid}.{ext}
const RUTA_AUDIO = new RegExp(`^pending/(${UUID})/(p\\d{2})-(${UUID})\\.([a-z0-9]+)$`);

export type SubmissionInput = {
  sessionToken: string;
  answers: Record<string, string>;
  pieces: string[];
  satisfaction: number | null;
  audios: {
    questionKey: string;
    path: string;
    mime: string;
    durationS: number;
    sizeBytes: number;
  }[];
  website: string;
};

// Longitud máxima de una respuesta según su tipo: los textos cortos (nombre o apodo) van a 60.
// PROVISIONAL: el límite de 60 para textos cortos está pendiente de aprobación de Katalina.
function maxRespuesta(tipo: string): number {
  return tipo === "corto" ? LIMITES.apodoMax : LIMITES.respuestaMax;
}

// Valida que las respuestas usen solo claves de la sección y no superen su longitud.
// La longitud se cuenta en code points, para que un emoji cuente como 1.
function esquemaRespuestas(section: Section) {
  const tipos = new Map(getQuestions(section).map((q) => [q.key, q.type]));
  return z.record(z.string(), z.string()).superRefine((obj, ctx) => {
    for (const [clave, valor] of Object.entries(obj)) {
      const tipo = tipos.get(clave);
      if (tipo === undefined) {
        ctx.addIssue({
          code: "custom",
          path: [clave],
          message: "Pregunta desconocida",
        });
        continue;
      }
      if ([...valor].length > maxRespuesta(tipo)) {
        ctx.addIssue({
          code: "custom",
          path: [clave],
          message: `La respuesta supera ${maxRespuesta(tipo)} caracteres`,
        });
      }
    }
  });
}

// Valida cada audio: clave de pregunta de la sección, ruta, MIME, duración y tamaño.
function esquemaAudio(claves: Set<string>) {
  return z
    .object({
      questionKey: z
        .string()
        .refine((k) => claves.has(k), { error: "Pregunta de audio desconocida" }),
      path: z
        .string()
        .min(1, { error: "Ruta de audio vacía" })
        .max(LIMITES.rutaMax, { error: "Ruta de audio demasiado larga" }),
      mime: z.enum(MIMES_AUDIO, { error: "Formato de audio no permitido" }),
      durationS: z
        .number({ error: "Duración no válida" })
        .positive({ error: "Duración no válida" })
        .max(LIMITES.audioSegundosMax, { error: "El audio supera 5 minutos" }),
      sizeBytes: z
        .number({ error: "Tamaño no válido" })
        .int({ error: "Tamaño no válido" })
        .positive({ error: "Tamaño no válido" })
        .max(LIMITES.audioBytesMax, { error: "El audio supera 10 MB" }),
    })
    .strict()
    .superRefine((audio, ctx) => {
      const m = RUTA_AUDIO.exec(audio.path);
      if (!m || m[2] !== audio.questionKey) {
        ctx.addIssue({ code: "custom", path: ["path"], message: "Ruta de audio no válida" });
      } else if (!EXTENSIONES[audio.mime]?.includes(m[4])) {
        ctx.addIssue({
          code: "custom",
          path: ["path"],
          message: "La extensión no coincide con el formato de audio",
        });
      }
    });
}

// Esquema del envío completo. Todo objeto es estricto: no se aceptan claves extra.
export function buildSubmissionSchema(section: Section): z.ZodType<SubmissionInput> {
  const claves = new Set(getQuestions(section).map((q) => q.key));

  return z.strictObject({
    sessionToken: z
      .string({ error: "Falta la sesión del envío" })
      .min(1, { error: "Falta la sesión del envío" })
      .max(LIMITES.tokenMax, { error: "Sesión no válida" }),
    answers: esquemaRespuestas(section),
    pieces: z
      .array(
        z
          .string()
          .refine((p) => PIEZAS.includes(p), { error: "Pieza no válida" }),
      )
      .max(PIEZAS.length, { error: "Demasiadas piezas" })
      .refine((p) => new Set(p).size === p.length, {
        error: "Hay piezas repetidas",
      }),
    satisfaction: z
      .number({ error: "Satisfacción no válida" })
      .int({ error: "Satisfacción no válida" })
      .min(1, { error: "Satisfacción fuera de rango" })
      .max(5, { error: "Satisfacción fuera de rango" })
      .nullable(),
    audios: z
      .array(esquemaAudio(claves))
      .max(LIMITES.audiosMax, { error: "Máximo 40 audios por envío" }),
    website: z.literal("", { error: "Formulario no válido" }),
  });
}
