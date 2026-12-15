// Quita del Markdown legal el contenido interno que no debe verse en la página pública.
// Los documentos de docs/legal son fuente de verdad; la exclusión ocurre solo al mostrarlos.

// Sección completa para desarrollo (encabezado de nivel 2 y todo su contenido hasta el siguiente).
const SECCION_INTERNA = /^##\s+Notas para quien implemente\s*$/;

// Frase para Katalina que acompaña al borrador (no es contenido legal).
const FRASE_INTERNA = /\s*Completar `\[campos\]`.*?antes de publicar\./s;

export function versionPublica(md: string): string {
  const salida: string[] = [];
  let oculto = false;
  for (const linea of md.split("\n")) {
    if (/^#{1,2}\s/.test(linea)) oculto = SECCION_INTERNA.test(linea);
    if (!oculto) salida.push(linea);
  }
  return salida.join("\n").replace(FRASE_INTERNA, "");
}
