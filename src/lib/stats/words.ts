// Frecuencia de palabras del texto abierto (RF-19, sin IA). Solo servidor.
import "server-only";

// Palabras vacías del español que no aportan significado al conteo.
const PALABRAS_VACIAS = new Set([
  "de", "la", "que", "el", "y", "a", "en", "los", "las", "un", "una",
  "es", "por", "con", "para",
  "pero", "como", "más", "mas", "se", "su", "sus", "al", "lo", "o", "si", "no",
  "del", "mi", "mis", "le", "les", "me", "te", "ya", "muy", "también", "cuando",
  "donde", "porque", "este", "esta", "eso", "esos", "esas", "ese", "ni", "sin",
  "sobre", "entre", "hasta", "desde", "nos", "nosotros",
]);

export interface FrecuenciaPalabra {
  word: string;
  count: number;
}

// Cuenta palabras sin distinguir mayúsculas; separa por cualquier signo o espacio.
export function wordFrequency(textos: string[]): FrecuenciaPalabra[] {
  const conteo = new Map<string, number>();
  for (const texto of textos) {
    for (const palabra of texto.toLocaleLowerCase("es").split(/[^\p{L}]+/u)) {
      if (!palabra || PALABRAS_VACIAS.has(palabra)) continue;
      conteo.set(palabra, (conteo.get(palabra) ?? 0) + 1);
    }
  }
  return [...conteo]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word, "es"));
}
