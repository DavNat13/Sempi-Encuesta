import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { assertBroadleySafe } from "@/lib/font-coverage";
import { PORTADA, TEXTOS_BROADLEY, type Parte } from "./textos";

// Fuente de verdad: docs/legal/texto-de-consentimiento.md (leído tal cual, sin copiarlo).
const DOC = readFileSync(resolve(process.cwd(), "docs/legal/texto-de-consentimiento.md"), "utf8").replace(/\r\n/g, "\n");

// Texto plano de una línea del documento: quita la sintaxis Markdown del documento.
function plano(linea: string): string {
  return linea
    .replace(/^- /, "")
    .replace(/^\[ \] /, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`/g, "")
    .replace(/\*\*/g, "")
    .replace(/^\*(.+)\*$/, "$1")
    .trim();
}

// Líneas no vacías de un bloque "## titulo" del documento.
function bloque(titulo: string): string[] {
  const trozo = DOC.split(/^## /m).find((p) => p.startsWith(`${titulo}\n`));
  if (trozo === undefined) throw new Error(`Falta el bloque "${titulo}" en el documento`);
  return trozo
    .split("\n")
    .slice(1)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

// Une las partes de un texto (cadenas y enlaces) en una sola cadena, como se ve en pantalla.
function aTexto(partes: Parte[]): string {
  return partes.map((p) => (typeof p === "string" ? p : p.texto)).join("");
}

describe("textos de la portada", () => {
  it("todos los textos en Broadley Script pasan el chequeo de caracteres", () => {
    for (const texto of TEXTOS_BROADLEY) {
      expect(() => assertBroadleySafe(texto)).not.toThrow();
    }
  });

  it("el título con signos de apertura o tildes no va en Broadley", () => {
    expect(() => assertBroadleySafe(PORTADA.titulo)).toThrow(/Broadley Script no tiene los caracteres/);
  });

  it("las dos secciones usan los textos exactos del consentimiento", () => {
    expect(PORTADA.secciones.map((s) => s.texto)).toEqual(["¡Ya nos casamos!", "¡Nos vamos a casar!"]);
    expect(PORTADA.casillas.map((c) => c.id)).toEqual(["acepto-participar", "mayor-de-18"]);
  });
});

describe("textos iguales al documento docs/legal/texto-de-consentimiento.md", () => {
  it("portada: título e introducción", () => {
    expect(bloque("Portada").map(plano)).toEqual([PORTADA.titulo, ...PORTADA.intro]);
  });

  it("sobre tus respuestas: cada viñeta", () => {
    expect(bloque("Sobre tus respuestas").map(plano)).toEqual(PORTADA.sobreRespuestas.items);
  });

  it("cómo cuidamos tus datos: cada viñeta, con el correo y el enlace tal cual", () => {
    expect(bloque("Cómo cuidamos tus datos (resumen)").map(plano)).toEqual(
      PORTADA.cuidadoDatos.items.map(aTexto),
    );
  });

  it("casillas y nota de retiro, con el correo de contacto visible", () => {
    const lineas = bloque("Casillas (sin premarcar; ambas obligatorias para continuar)").map(plano);
    expect(lineas).toEqual([...PORTADA.casillas.map((c) => aTexto(c.partes)), PORTADA.retiro]);
    expect(PORTADA.retiro).toContain("katasandovalgarrido@gmail.com");
  });

  it("elige tu sección: título y descripción de cada opción", () => {
    const esperado = PORTADA.secciones.map((s) => `${s.texto} ${s.descripcion}`);
    expect(bloque("Elige tu sección").filter((l) => l.startsWith("- ")).map(plano)).toEqual(esperado);
  });
});
