// Convierte Markdown legal en bloques. Soporta títulos (#, ##, ###), párrafos,
// citas (>), listas (-), tablas y negritas/cursivas/código/enlaces en línea.
export type Bloque =
  | { tipo: "titulo"; nivel: 1 | 2 | 3; texto: string }
  | { tipo: "parrafo"; texto: string }
  | { tipo: "cita"; texto: string }
  | { tipo: "lista"; items: string[] }
  | { tipo: "tabla"; cabecera: string[]; filas: string[][] };

const SEPARADOR_TABLA = /^\|?[\s:-]+\|[\s|:-]*$/;

function celdas(linea: string): string[] {
  return linea.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((celda) => celda.trim());
}

function esInicioDeBloque(linea: string): boolean {
  return /^#{1,3}\s/.test(linea) || linea.startsWith("- ") || linea.startsWith(">") || linea.startsWith("|");
}

export function parsearMarkdown(md: string): Bloque[] {
  const lineas = md.split("\n").map((linea) => linea.trim());
  const bloques: Bloque[] = [];
  let i = 0;
  while (i < lineas.length) {
    const linea = lineas[i];
    if (!linea) {
      i++;
      continue;
    }
    const titulo = /^(#{1,3})\s+(.*)$/.exec(linea);
    if (titulo) {
      bloques.push({ tipo: "titulo", nivel: titulo[1].length as 1 | 2 | 3, texto: titulo[2] });
      i++;
    } else if (linea.startsWith("|") && SEPARADOR_TABLA.test(lineas[i + 1] ?? "")) {
      const cabecera = celdas(linea);
      const filas: string[][] = [];
      i += 2;
      while (i < lineas.length && lineas[i].startsWith("|")) {
        filas.push(celdas(lineas[i]));
        i++;
      }
      bloques.push({ tipo: "tabla", cabecera, filas });
    } else if (linea.startsWith("- ")) {
      const items: string[] = [];
      while (i < lineas.length && lineas[i].startsWith("- ")) {
        items.push(lineas[i].slice(2));
        i++;
      }
      bloques.push({ tipo: "lista", items });
    } else if (linea.startsWith(">")) {
      const partes: string[] = [];
      while (i < lineas.length && lineas[i].startsWith(">")) {
        partes.push(lineas[i].replace(/^>\s?/, ""));
        i++;
      }
      bloques.push({ tipo: "cita", texto: partes.join(" ") });
    } else {
      // Un párrafo siempre consume su primera línea, aunque parezca otro bloque.
      const partes = [linea];
      i++;
      while (i < lineas.length && lineas[i] && !esInicioDeBloque(lineas[i])) {
        partes.push(lineas[i]);
        i++;
      }
      bloques.push({ tipo: "parrafo", texto: partes.join(" ") });
    }
  }
  return bloques;
}
