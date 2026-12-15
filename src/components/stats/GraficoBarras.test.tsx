import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { GraficoBarras } from "./GraficoBarras";

const filas = [
  { etiqueta: "Ya casados · 25–34", valor: 7, seccion: "casados" },
  { etiqueta: "Por casarse · 18–24", valor: 4, seccion: "por_casarse" },
];

describe("GraficoBarras", () => {
  it("muestra la idea y la cifra en texto junto al gráfico", () => {
    render(
      <GraficoBarras titulo="Edad" idea="Predominan los 25 a 34." cifra="Mayor grupo: 7" filas={filas} />,
    );
    expect(screen.getByRole("heading", { name: "Edad" })).toBeInTheDocument();
    expect(screen.getByText("Predominan los 25 a 34.")).toBeInTheDocument();
    expect(screen.getByText("Mayor grupo: 7")).toBeInTheDocument();
  });

  it("entrega una tabla equivalente con cada grupo y su valor", () => {
    render(<GraficoBarras titulo="Edad" idea="Idea" cifra="Cifra" filas={filas} />);
    const tabla = screen.getByRole("table");
    const filasTabla = within(tabla).getAllByRole("row");
    expect(filasTabla).toHaveLength(3);
    expect(within(tabla).getByRole("cell", { name: "7" })).toBeInTheDocument();
    expect(within(tabla).getByRole("cell", { name: "Por casarse · 18–24" })).toBeInTheDocument();
  });

  it("escribe el valor como texto junto a cada barra, sin depender del color", () => {
    const { container } = render(
      <GraficoBarras titulo="Edad" idea="Idea" cifra="Cifra" filas={filas} />,
    );
    const valores = container.querySelectorAll("[data-valor]");
    expect(valores).toHaveLength(2);
    expect(valores[0]).toHaveTextContent("7");
  });

  it("indica que no hay datos cuando la lista está vacía", () => {
    render(<GraficoBarras titulo="Edad" idea="Idea" cifra="Cifra" filas={[]} />);
    expect(screen.getByText("No hay datos para estos filtros.")).toBeInTheDocument();
  });
});
