// Exportación CSV segura (docs/08, S-11). Compatible con Excel en Chile: BOM UTF-8 y ';'.
const PREFIJOS_PELIGROSOS = new Set(["=", "+", "-", "@", "\t", "\r"]);

// Neutraliza inyección de fórmulas y escapa comillas, separadores y saltos de línea.
export function escapeCsvCell(valor: string): string {
  let celda = valor;
  if (celda.length > 0 && PREFIJOS_PELIGROSOS.has(celda[0])) {
    celda = `'${celda}`;
  }
  if (/[";\r\n]/.test(celda)) {
    return `"${celda.replace(/"/g, '""')}"`;
  }
  return celda;
}

export function construirCsv(cabecera: string[], filas: string[][]): string {
  const lineas = [cabecera, ...filas].map((fila) => fila.map(escapeCsvCell).join(";"));
  return `\uFEFF${lineas.join("\r\n")}\r\n`;
}
