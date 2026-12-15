import { describe, expect, it } from "vitest";
import { wordFrequency } from "./words";

describe("wordFrequency", () => {
  it("cuenta palabras y ordena de mayor a menor frecuencia", () => {
    const r = wordFrequency(["Playa playa bosque", "bosque playa"]);
    expect(r).toEqual([
      { word: "playa", count: 3 },
      { word: "bosque", count: 2 },
    ]);
  });

  it("ignora las palabras vacías del español", () => {
    const r = wordFrequency(["de la que el y a en los las un una es por con para"]);
    expect(r).toEqual([]);
  });

  it("ignora 'de', 'la' y 'que' en un texto real", () => {
    const r = wordFrequency(["Queremos la boda de la costa, que sea íntima"]);
    const palabras = r.map((f) => f.word);
    expect(palabras).not.toContain("de");
    expect(palabras).not.toContain("la");
    expect(palabras).not.toContain("que");
    expect(palabras).toContain("costa");
    expect(palabras).toContain("íntima");
  });

  it("ignora cada palabra vacía añadida en la ronda de correcciones", () => {
    const nuevas = [
      "pero", "como", "más", "mas", "se", "su", "sus", "al", "lo", "o", "si", "no",
      "del", "mi", "mis", "le", "les", "me", "te", "ya", "muy", "también", "cuando",
      "donde", "porque", "este", "esta", "eso", "esos", "esas", "ese", "ni", "sin",
      "sobre", "entre", "hasta", "desde", "nos", "nosotros",
    ];
    for (const p of nuevas) {
      expect(wordFrequency([p]), p).toEqual([]);
      expect(wordFrequency([p.toUpperCase()]), p).toEqual([]);
    }
  });

  it("no distingue mayúsculas y separa por signos de puntuación", () => {
    const r = wordFrequency(["Flores, FLORES. flores!"]);
    expect(r).toEqual([{ word: "flores", count: 3 }]);
  });

  it("sin textos devuelve lista vacía", () => {
    expect(wordFrequency([])).toEqual([]);
  });
});
