import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PanelEstadisticas } from "./PanelEstadisticas";
import { estadisticasDePrueba } from "./panel.test-helper";

const filtros = { seccion: "todas", edad: "todas" } as const;

describe("PanelEstadisticas: grupos ocultos", () => {
  it("no muestra total de envíos si un grupo quedó oculto y avisa del umbral", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    expect(screen.queryByText("Envíos")).not.toBeInTheDocument();
    expect(screen.getAllByText("Los grupos con menos de 3 envíos no se muestran.").length).toBeGreaterThan(0);
  });

  it("muestra el total de envíos cuando ningún grupo quedó oculto", () => {
    const datos = estadisticasDePrueba({
      resumen: {
        grupos: [
          { seccion: "casados", count: 12, conAudio: 8, segundosAudio: 300, ultimos7Dias: 2 },
          { seccion: "por_casarse", count: 3, conAudio: 1, segundosAudio: 45, ultimos7Dias: 1 },
        ],
        totalVisible: 15,
      },
    });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
    const tarjeta = screen.getByText("Envíos").closest("li");
    expect(tarjeta).toHaveTextContent("15");
  });

  it("no presenta el conteo de piezas como envíos ni como personas", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    expect(screen.getByText(/menciones de piezas/i)).toBeInTheDocument();
    expect(screen.queryByText(/piezas.*envíos/i)).not.toBeInTheDocument();
  });

  it("oculta la cifra de menciones de piezas si el bloque tiene grupos ocultos", () => {
    const datos = estadisticasDePrueba({
      piezas: { grupos: [{ seccion: "casados", pieza: "Menú", count: 5 }], totalVisible: null },
    });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
    expect(screen.queryByText(/menciones de piezas/i)).not.toBeInTheDocument();
  });

  it("muestra la tabla equivalente de cada gráfico", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    const tablas = screen.getAllByRole("table");
    expect(tablas.length).toBeGreaterThanOrEqual(3);
  });
});
