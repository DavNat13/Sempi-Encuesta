import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { requireAdmin } from "@/lib/admin-guard";
import { cargarPanel } from "@/lib/stats/cargar";
import PaginaEstadisticas, { metadata } from "./page";
import { estadisticasDePrueba } from "../../../../tests/stats/panel.test-helper";

vi.mock("@/lib/admin-guard", () => ({ requireAdmin: vi.fn(async () => undefined) }));
vi.mock("@/lib/stats/cargar", () => ({ cargarPanel: vi.fn() }));

describe("PaginaEstadisticas", () => {
  it("es privada: no indexable y exige sesión de administración", async () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
    vi.mocked(cargarPanel).mockResolvedValueOnce({
      ok: true,
      filtros: { seccion: "todas", edad: "todas" },
      datos: estadisticasDePrueba(),
    });
    render(await PaginaEstadisticas({ searchParams: Promise.resolve({}) }));
    expect(requireAdmin).toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1, name: "Estadísticas" })).toBeInTheDocument();
  });

  it("muestra un aviso claro cuando los filtros no son válidos", async () => {
    vi.mocked(cargarPanel).mockResolvedValueOnce({
      ok: false,
      mensaje: "Los filtros no son válidos. Revísalos e inténtalo otra vez.",
    });
    render(await PaginaEstadisticas({ searchParams: Promise.resolve({ seccion: "x" }) }));
    expect(screen.getByRole("alert")).toHaveTextContent("Los filtros no son válidos");
  });
});
