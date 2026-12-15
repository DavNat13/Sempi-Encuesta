// Cuerpo de POST /api/upload-url. Estricto: la ruta la fija el servidor, no el cliente.
import { z } from "zod";
import { LIMITES } from "@/lib/schema";

export const esquemaSubida = z.strictObject({
  sessionToken: z.string().min(1).max(LIMITES.tokenMax),
  questionKey: z.string().min(1).max(10),
  mime: z.string().min(1).max(100),
});

export type CuerpoSubida = z.infer<typeof esquemaSubida>;
