import { describe, expect, it } from "vitest";
import { cargarPanel } from "./cargar";
import type { LlamarRpc } from "./queries";

const llamadasVacias = () => {
  const llamadas: { nombre: string; args: Record<string, unknown> }[] = [];
  const llamar: LlamarRpc = async (nombre, args) => {
    llamadas.push({ nombre, args });
    return [];
  };
  return { llamar, llamadas };
};

describe("cargarPanel", () => {
  it("usa los filtros por defecto cuando la URL no trae parámetros", async () => {
    const { llamar, llamadas } = llamadasVacias();
    const res = await cargarPanel({}, llamar);
    expect(res.ok).toBe(true);
    expect(res.ok && res.filtros).toEqual({ seccion: "todas", edad: "todas" });
    expect(llamadas).toHaveLength(5);
  });

  it("ignora parámetros vacíos y aplica los válidos", async () => {
    const { llamar, llamadas } = llamadasVacias();
    await cargarPanel({ seccion: "casados", desde: "", hasta: "2026-06-30", edad: "" }, llamar);
    expect(llamadas[0].args).toEqual({
      p_section: "casados",
      p_from: null,
      p_to: "2026-06-30",
      p_age: null,
    });
  });

  it("rechaza un filtro inválido sin llamar a la base de datos", async () => {
    const { llamar, llamadas } = llamadasVacias();
    const res = await cargarPanel({ seccion: "x'; DROP TABLE submissions;--" }, llamar);
    expect(res.ok).toBe(false);
    expect(llamadas).toHaveLength(0);
  });

  it("rechaza un rango de fechas invertido", async () => {
    const { llamar, llamadas } = llamadasVacias();
    const res = await cargarPanel({ desde: "2026-07-01", hasta: "2026-06-01" }, llamar);
    expect(res.ok).toBe(false);
    expect(llamadas).toHaveLength(0);
  });

  it("devuelve un mensaje genérico si la consulta falla", async () => {
    const llamar: LlamarRpc = async () => {
      throw new Error("fallo interno con detalles de la base");
    };
    const res = await cargarPanel({}, llamar);
    expect(res.ok).toBe(false);
    expect(!res.ok && res.mensaje).toBe("No se pudieron calcular las estadísticas.");
  });
});
