// Caracteres que tiene la fuente Broadley Script DEMO (extraídos con fontTools,
// cmap de la fuente; sin los 3 glifos de uso privado). El espacio se permite siempre.
// No incluye á é í ó ú ü ñ Á É Í Ó Ú Ñ ¡ ¿ – —: esos textos van en Poppins Bold.
export const BROADLEY_CHARS =
  "!\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~";

const PERMITIDOS = new Set<string>([...BROADLEY_CHARS, " "]);

/** Lanza un Error en español si el texto trae caracteres que Broadley Script no tiene. */
export function assertBroadleySafe(text: string): void {
  const faltan = [...new Set([...text].filter((c) => !PERMITIDOS.has(c)))].sort();
  if (faltan.length > 0) {
    throw new Error(`Broadley Script no tiene los caracteres: ${faltan.join(", ")}`);
  }
}
