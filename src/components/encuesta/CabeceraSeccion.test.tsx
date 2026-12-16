import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CabeceraSeccion } from "./CabeceraSeccion";

describe("CabeceraSeccion", () => {
  it("el logotipo es un enlace a la portada con nombre accesible", () => {
    render(<CabeceraSeccion />);
    const enlace = screen.getByRole("link", { name: "Volver al inicio de la encuesta" });
    expect(enlace).toHaveAttribute("href", "/");
    expect(enlace.querySelector("img")).toHaveAttribute("alt", "Sempi, estudio creativo");
  });

  it("mantiene la flecha de volver y el enlace de la portada sin cambios", () => {
    render(<CabeceraSeccion />);
    expect(screen.getByRole("link", { name: "Volver a la portada" })).toHaveAttribute("href", "/");
  });
});
