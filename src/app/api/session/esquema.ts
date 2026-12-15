// Cuerpo de POST /api/session. Estricto: cualquier clave extra se rechaza.
import { z } from "zod";

export const esquemaSesion = z.strictObject({
  turnstileToken: z.string().min(1).max(2048),
  consentVersion: z.string().min(1).max(32),
  isAdult: z.literal(true),
  sessionToken: z.string().max(512).optional(),
});

export type CuerpoSesion = z.infer<typeof esquemaSesion>;
