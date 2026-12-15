// Elige el formato de grabación que el navegador soporta.
// El orden importa: el primero compatible gana.
export const MIMES_PREFERIDOS = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg",
] as const;

export type SoportaTipo = (tipo: string) => boolean;

// Devuelve el primer tipo compatible o null. Sin función de soporte
// (no hay MediaRecorder) devuelve null.
export function pickMimeType(soporta?: SoportaTipo): string | null {
  if (!soporta) return null;
  for (const tipo of MIMES_PREFERIDOS) {
    if (soporta(tipo)) return tipo;
  }
  return null;
}

// Quita los códecs: "audio/webm;codecs=opus" -> "audio/webm".
// Es el tipo que se envía al servidor (docs/08 S-01).
export function baseMime(mime: string): string {
  return mime.split(";")[0].trim();
}
