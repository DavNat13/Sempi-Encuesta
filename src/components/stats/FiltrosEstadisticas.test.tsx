import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FiltrosEstadisticas } from "./FiltrosEstadisticas";

describe("FiltrosEstadisticas", () => {
  it("ofrece sección, fechas y edad con etiquetas visibles", () => {
    render(<FiltrosEstadisticas filtros={{ seccion: "todas", edad: "todas" }} />);
    expect(screen.getByLabelText("Sección")).toBeInTheDocument();
    expect(screen.getByLabelText("Desde")).toBeInTheDocument();
    expect(screen.getByLabelText("Hasta")).toBeInTheDocument();
    expect(screen.getByLabelText("Edad")).toBeInTheDocument();
  });

  it("conserva los filtros aplicados en los controles", () => {
    render(
      <FiltrosEstadisticas
        filtros={{ seccion: "casados", edad: "25-34", desde: "2026-01-01", hasta: "2026-06-30" }}
      />,
    );
    expect(screen.getByLabelText("Sección")).toHaveValue("casados");
    expect(screen.getByLabelText("Edad")).toHaveValue("25-34");
    expect(screen.getByLabelText("Desde")).toHaveValue("2026-01-01");
    expect(screen.getByLabelText("Hasta")).toHaveValue("2026-06-30");
  });

  it("envía los filtros por GET a la misma página, sin contenido de respuestas", () => {
    const { container } = render(<FiltrosEstadisticas filtros={{ seccion: "todas", edad: "todas" }} />);
    const form = container.querySelector("form");
    expect(form).toHaveAttribute("method", "get");
    expect(form).toHaveAttribute("action", "/admin/estadisticas");
  });
});
