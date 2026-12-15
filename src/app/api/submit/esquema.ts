// Campos de cabecera de POST /api/submit. El resto del cuerpo lo valida buildSubmissionSchema.
import { z } from "zod";

export const SECCIONES_ENVIO = ["casados", "por_casarse"] as const;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const esquemaCabecera = z.object({
  seccion: z.enum(SECCIONES_ENVIO, { error: "Sección no válida" }),
  submissionId: z.string().regex(UUID, { error: "Envío no válido" }),
  consentVersion: z.string().min(1).max(32),
});

export const CLAVES_CABECERA = ["seccion", "submissionId", "consentVersion"] as const;
