import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PanelEstadisticas } from "./PanelEstadisticas";
import { estadisticasDePrueba } from "../../../tests/stats/panel.test-helper";

const filtros = { seccion: "todas", edad: "todas" } as const;

const resumenCompleto = {
  grupos: [
    { seccion: "casados", count: 12, conAudio: 8, segundosAudio: 300, ultimos7Dias: 2 },
    { seccion: "por_casarse", count: 3, conAudio: 1, segundosAudio: 45, ultimos7Dias: 1 },
  ],
  totalVisible: 15,
};

describe("PanelEstadisticas: grupos ocultos", () => {
  it("no muestra total de envíos si un grupo quedó oculto y avisa del umbral", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    expect(screen.queryByText("Envíos")).not.toBeInTheDocument();
    expect(screen.getAllByText("Los grupos con menos de 3 envíos no se muestran.").length).toBeGreaterThan(0);
  });

  it("no muestra el total del resumen si OTRO bloque tiene grupos ocultos", () => {
    const datos = estadisticasDePrueba({ resumen: resumenCompleto });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
    expect(screen.queryByText("Envíos")).not.toBeInTheDocument();
    expect(screen.queryByText("15")).not.toBeInTheDocument();
    expect(screen.queryByText("Con audio")).not.toBeInTheDocument();
    expect(screen.queryByText("Últimos 7 días")).not.toBeInTheDocument();
  });

  it("muestra el total de envíos cuando ningún grupo quedó oculto", () => {
    const datos = estadisticasDePrueba({
      resumen: resumenCompleto,
      edad: { grupos: [{ seccion: "casados", rango: "25-34", count: 7 }], totalVisible: 7 },
    });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
    const tarjeta = screen.getByText("Envíos").closest("li");
    expect(tarjeta).toHaveTextContent("15");
  });

  it("omite la tarjeta de conformidad promedio si hay grupos ocultos", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    expect(screen.queryByText("Conformidad promedio")).not.toBeInTheDocument();
  });

  it("muestra la tarjeta de conformidad promedio si ningún grupo quedó oculto", () => {
    const datos = estadisticasDePrueba({
      resumen: resumenCompleto,
      edad: { grupos: [{ seccion: "casados", rango: "25-34", count: 7 }], totalVisible: 7 },
    });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
    expect(screen.getByText("Conformidad promedio")).toBeInTheDocument();
  });

  it("no presenta el conteo de piezas como envíos ni como personas", () => {
    const datos = estadisticasDePrueba({
      resumen: resumenCompleto,
      edad: { grupos: [{ seccion: "casados", rango: "25-34", count: 7 }], totalVisible: 7 },
    });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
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

  it("oculta el total de piezas si OTRO bloque (edad) tiene grupos ocultos", () => {
    const datos = estadisticasDePrueba({
      edad: { grupos: [{ seccion: "casados", rango: "25-34", count: 1 }], totalVisible: null },
    });
    render(<PanelEstadisticas filtros={filtros} datos={datos} />);
    expect(screen.queryByText(/menciones de piezas/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Mayor: .* con 5 menciones\./)).toBeInTheDocument();
  });

  it("dice menciones en la cifra mayor de piezas", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    expect(screen.getByText(/^Mayor: .* con 5 menciones\.$/)).toBeInTheDocument();
  });

  it("muestra la tabla equivalente de cada gráfico", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    const tablas = screen.getAllByRole("table");
    expect(tablas.length).toBeGreaterThanOrEqual(3);
  });
});

describe("PanelEstadisticas: jerarquía de encabezados", () => {
  it("tiene un encabezado de nivel 2 por bloque", () => {
    render(<PanelEstadisticas filtros={filtros} datos={estadisticasDePrueba()} />);
    for (const nombre of ["Resumen", "Edad", "Piezas de papelería", "Conformidad", "Envíos por día"]) {
      expect(screen.getByRole("heading", { level: 2, name: nombre })).toBeInTheDocument();
    }
  });
});
