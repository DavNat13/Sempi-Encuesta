import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CONTENIDO_SEGURIDAD } from "@/lib/legal/contenido-seguridad";
import PaginaCookies from "./cookies/page";
import PaginaPrivacidad from "./privacidad/page";
import PaginaSeguridad from "./seguridad/page";
import PaginaTerminos from "./terminos/page";

function leerFuente(archivo: string): string {
  return readFileSync(join(process.cwd(), "docs/legal", archivo), "utf8");
}

const CASOS = [
  { nombre: "privacidad", Pagina: PaginaPrivacidad, md: () => leerFuente("politica-de-privacidad.md") },
  { nombre: "terminos", Pagina: PaginaTerminos, md: () => leerFuente("terminos-y-condiciones.md") },
  { nombre: "cookies", Pagina: PaginaCookies, md: () => leerFuente("politica-de-cookies.md") },
  { nombre: "seguridad", Pagina: PaginaSeguridad, md: () => CONTENIDO_SEGURIDAD },
];

function normalizar(texto: string): string {
  return texto.replace(/\s+/g, " ").trim();
}

// Quita la sintaxis Markdown de una línea para comparar solo el texto visible.
function quitarMarcado(texto: string): string {
  return normalizar(texto.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*|\*|`/g, ""));
}

// Extrae cada fragmento de texto visible del Markdown (párrafos, títulos, ítems y celdas).
function fragmentos(md: string): string[] {
  const salida: string[] = [];
  for (const crudo of md.split("\n")) {
    const linea = crudo.trim();
    if (!linea || /^\|?[\s:-]+\|[\s|:-]*$/.test(linea)) continue;
    if (linea.startsWith("|")) {
      salida.push(...linea.split("|").map((celda) => celda.trim()).filter(Boolean));
      continue;
    }
    salida.push(linea.replace(/^#+\s*/, "").replace(/^>\s?/, "").replace(/^-\s+/, ""));
  }
  return salida.map(quitarMarcado).filter(Boolean);
}

describe.each(CASOS)("página legal $nombre", ({ Pagina, md }) => {
  afterEach(() => cleanup());

  it("muestra su título principal del documento", () => {
    const titulo = md().match(/^# (.+)$/m)?.[1];
    expect(titulo).toBeTruthy();
    render(<Pagina />);
    expect(screen.getByRole("heading", { level: 1, name: quitarMarcado(titulo ?? "") })).toBeInTheDocument();
  });

  it("muestra la versión 1.0 con la fecha de vigencia", () => {
    render(<Pagina />);
    expect(document.body.textContent).toContain("versión 1.0");
    expect(document.body.textContent).toContain("Vigente desde el 16 de diciembre de 2026");
  });

  it("no muestra rótulos de borrador ni marcadores pendientes", () => {
    render(<Pagina />);
    const texto = document.body.textContent ?? "";
    expect(texto).not.toMatch(/borrador/i);
    expect(texto).not.toContain("v0.1");
    expect(texto).not.toMatch(/[[\]]/);
  });

  it("ofrece el botón Volver al inicio arriba y abajo", () => {
    render(<Pagina />);
    const botones = screen.getAllByRole("link", { name: "Volver al inicio" });
    expect(botones).toHaveLength(2);
    for (const boton of botones) expect(boton).toHaveAttribute("href", "/");
  });

  it("contiene cada párrafo del Markdown sin texto añadido", () => {
    render(<Pagina />);
    const visible = normalizar(document.body.textContent ?? "");
    for (const fragmento of fragmentos(md())) {
      expect(visible).toContain(normalizar(fragmento));
    }
  });
});

describe("contenido interno no se publica", () => {
  afterEach(() => cleanup());

  it("/cookies no muestra notas internas, pero sí Cloudflare Turnstile", () => {
    render(<PaginaCookies />);
    expect(document.body.innerHTML).not.toContain("Notas para quien implemente");
    expect(document.body.innerHTML).toContain("Cloudflare Turnstile");
  });

  it("/privacidad no muestra la nota para completar los campos", () => {
    render(<PaginaPrivacidad />);
    expect(document.body.textContent).not.toContain("Completar");
    expect(document.body.textContent).not.toContain("[campos]");
  });

  it("/privacidad describe la ubicación de los datos en Brasil y Estados Unidos", () => {
    render(<PaginaPrivacidad />);
    expect(document.body.textContent).toContain("São Paulo, Brasil");
    expect(document.body.textContent).toContain("Estados Unidos");
  });
});

describe("enlaces internos entre documentos", () => {
  afterEach(() => cleanup());

  it("el documento de términos enlaza la política de privacidad", () => {
    render(<PaginaTerminos />);
    const enlaces = screen.getAllByRole("link", { name: "Política de privacidad" });
    expect(enlaces.length).toBeGreaterThan(0);
    for (const enlace of enlaces) expect(enlace).toHaveAttribute("href", "/privacidad");
  });

  it("muestra el correo de contacto de la política de privacidad", () => {
    render(<PaginaPrivacidad />);
    expect(document.body.textContent).toContain("katasandovalgarrido@gmail.com");
  });

  it("indica el plazo de respuesta de 15 días hábiles", () => {
    render(<PaginaPrivacidad />);
    expect(document.body.textContent).toContain("15 días hábiles");
  });
});
