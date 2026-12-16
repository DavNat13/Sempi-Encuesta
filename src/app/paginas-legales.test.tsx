import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CONTENIDO_SEGURIDAD } from "@/lib/legal/contenido-seguridad";
import { versionPublica } from "@/lib/legal/publico";
import PaginaCookies from "./cookies/page";
import PaginaPrivacidad from "./privacidad/page";
import PaginaSeguridad from "./seguridad/page";
import PaginaTerminos from "./terminos/page";

function leerFuente(archivo: string): string {
  return readFileSync(join(process.cwd(), "docs/legal", archivo), "utf8");
}

const CASOS = [
  { nombre: "privacidad", Pagina: PaginaPrivacidad, md: () => leerFuente("politica-de-privacidad.md"), version: "privacy-v0.1" },
  { nombre: "terminos", Pagina: PaginaTerminos, md: () => leerFuente("terminos-y-condiciones.md"), version: "terms-v0.1" },
  { nombre: "cookies", Pagina: PaginaCookies, md: () => leerFuente("politica-de-cookies.md"), version: "cookies-v0.1" },
  { nombre: "seguridad", Pagina: PaginaSeguridad, md: () => CONTENIDO_SEGURIDAD, version: "seguridad-v0.1" },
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

describe.each(CASOS)("página legal $nombre", ({ Pagina, md, version }) => {
  afterEach(() => cleanup());

  it("muestra su título principal del documento", () => {
    const titulo = md().match(/^# (.+)$/m)?.[1];
    expect(titulo).toBeTruthy();
    render(<Pagina />);
    expect(screen.getByRole("heading", { level: 1, name: quitarMarcado(titulo ?? "") })).toBeInTheDocument();
  });

  it("muestra la versión del documento", () => {
    render(<Pagina />);
    expect(document.body.textContent).toContain(version);
  });

  it("contiene cada párrafo del Markdown sin texto añadido", () => {
    render(<Pagina />);
    const visible = normalizar(document.body.textContent ?? "");
    for (const fragmento of fragmentos(versionPublica(md()))) {
      expect(visible).toContain(normalizar(fragmento));
    }
  });
});

describe("contenido interno no se publica", () => {
  afterEach(() => cleanup());

  it("/cookies no muestra la sección para quien implemente, pero sí Cloudflare Turnstile", () => {
    render(<PaginaCookies />);
    expect(document.body.innerHTML).not.toContain("Notas para quien implemente");
    expect(document.body.innerHTML).toContain("Cloudflare Turnstile");
  });

  it("/privacidad no muestra la nota para completar los campos", () => {
    render(<PaginaPrivacidad />);
    expect(document.body.textContent).not.toContain("Completar");
    expect(document.body.textContent).not.toContain("[campos]");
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

  it("deja visibles los campos [ ] que aún no se completan", () => {
    render(<PaginaPrivacidad />);
    expect(document.body.textContent).toContain("[15 días hábiles]");
  });
});
