import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("pie de página", () => {
  afterEach(() => cleanup());

  it("enlaza las cuatro páginas legales", () => {
    render(<Footer />);
    const hrefs = screen.getAllByRole("link").map((enlace) => enlace.getAttribute("href"));
    expect(hrefs).toEqual(["/privacidad", "/terminos", "/cookies", "/seguridad"]);
  });

  it("se marca como pie de página con navegación etiquetada", () => {
    render(<Footer />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Documentos legales" })).toBeInTheDocument();
  });
});
