import { describe, expect, it } from "vitest";
import { escapeCsvCell, construirCsv } from "./csv";

describe("escapeCsvCell", () => {
  it("neutraliza fórmulas con prefijo de comilla simple (S-11)", () => {
    expect(escapeCsvCell("=1+1")).toBe("'=1+1");
    expect(escapeCsvCell("+5")).toBe("'+5");
    expect(escapeCsvCell("-2")).toBe("'-2");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });

  it("neutraliza tabulador y retorno de carro al inicio", () => {
    expect(escapeCsvCell("\tx")).toBe("'\tx");
    expect(escapeCsvCell("\rx")).toBe('"\'\rx"');
  });

  it("deja intacto el texto normal", () => {
    expect(escapeCsvCell("hola")).toBe("hola");
    expect(escapeCsvCell("")).toBe("");
  });

  it("escapa comillas y entrecomilla si hay separador o saltos de línea", () => {
    expect(escapeCsvCell('dijo "sí"')).toBe('"dijo ""sí"""');
    expect(escapeCsvCell("uno;dos")).toBe('"uno;dos"');
    expect(escapeCsvCell("línea\nnueva")).toBe('"línea\nnueva"');
  });
});

describe("construirCsv", () => {
  it("usa BOM UTF-8, separador punto y coma y cabecera", () => {
    const salida = construirCsv(["a", "b"], [["1", "2"]]);
    expect(salida.startsWith("\uFEFF")).toBe(true);
    expect(salida.slice(1)).toBe("a;b\r\n1;2\r\n");
  });

  it("neutraliza celdas de datos", () => {
    const salida = construirCsv(["x"], [["=HYPERLINK"]]);
    expect(salida).toContain("'=HYPERLINK");
  });
});
