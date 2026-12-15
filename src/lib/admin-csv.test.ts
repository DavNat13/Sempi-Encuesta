import { describe, expect, it } from "vitest";
import { construirCsvEnvios } from "./admin-csv";
import type { FilaEnvio } from "./admin-tipos";

const envio: FilaEnvio = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  code: "AB12CD34",
  section: "casados",
  created_at: "2026-12-01T10:00:00.000Z",
  age_range: "25-34",
  nickname: "=cmd",
  satisfaction: 5,
  has_stationery: null,
  answers: { p07: "Playa; mar", p02: "Texto\nlargo" },
  stationery_pieces: ["Menú", "Libro de firmas"],
  audios: [
    {
      id: "aaaaaaaa-0000-4000-8000-000000000001",
      question_key: "p09",
      storage_path: "final/123e4567-e89b-42d3-a456-426614174000/p09-x.webm",
      duration_s: 42,
    },
  ],
};

describe("construirCsvEnvios", () => {
  const csv = construirCsvEnvios([envio]);
  const lineas = csv.slice(1).split("\r\n");
  const cabecera = lineas[0].split(";");

  it("tiene BOM, separador de punto y coma y columnas fijas", () => {
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(cabecera.slice(0, 8)).toEqual([
      "id",
      "code",
      "section",
      "created_at",
      "age_range",
      "nickname",
      "satisfaction",
      "has_stationery",
    ]);
    expect(cabecera).toContain("p02");
    expect(cabecera).toContain("p07");
    expect(cabecera.slice(-2)).toEqual(["piezas", "audios"]);
  });

  it("nunca incluye enlaces ni rutas de audio (S-11)", () => {
    expect(csv).not.toMatch(/https?:\/\//);
    expect(csv).not.toContain("final/");
    expect(csv).not.toContain("storage_path");
    expect(csv).not.toContain(".webm");
  });

  it("lista solo las claves de pregunta de los audios", () => {
    expect(lineas[0].split(";").at(-1)).toBe("audios");
    expect(lineas[1].split(";").at(-1)).toBe("p09");
  });

  it("une las piezas con punto y coma y entrecomilla la celda", () => {
    expect(lineas[1]).toContain('"Menú; Libro de firmas"');
  });

  it("neutraliza fórmulas en el apodo", () => {
    expect(lineas[1]).toContain("'=cmd");
  });

  it("entrecomilla respuestas con punto y coma o saltos de línea", () => {
    expect(csv).toContain('"Playa; mar"');
    expect(csv).toContain('"Texto\nlargo"');
  });
});
