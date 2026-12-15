import { describe, expect, it } from "vitest";
import { estadisticas, type LlamarRpc } from "./queries";

// Almacén falso: devuelve filas preparadas por nombre de función y anota cada llamada.
function fabricar(datos: Record<string, Record<string, unknown>[]>) {
  const llamadas: { nombre: string; args: Record<string, unknown> }[] = [];
  const llamar: LlamarRpc = async (nombre, args) => {
    llamadas.push({ nombre, args });
    return datos[nombre] ?? [];
  };
  return { llamar, llamadas };
}

describe("estadisticas", () => {
  it("rechaza un filtro con inyección antes de cualquier consulta", async () => {
    const { llamar, llamadas } = fabricar({});
    await expect(
      estadisticas({ seccion: "x'; DROP TABLE submissions;--" }, llamar),
    ).rejects.toThrow();
    expect(llamadas).toHaveLength(0);
  });

  it("envía null para 'todas' y los filtros tipados a cada RPC", async () => {
    const { llamar, llamadas } = fabricar({});
    await estadisticas({ seccion: "todas", edad: "todas" }, llamar);
    expect(llamadas).toHaveLength(5);
    for (const l of llamadas) {
      expect(l.args).toEqual({ p_section: null, p_from: null, p_to: null, p_age: null });
    }
  });

  it("pasa la sección, fechas y edad concretas", async () => {
    const { llamar, llamadas } = fabricar({});
    await estadisticas(
      { seccion: "por_casarse", desde: "2026-01-01", hasta: "2026-06-30", edad: "18-24" },
      llamar,
    );
    expect(llamadas[0].args).toEqual({
      p_section: "por_casarse",
      p_from: "2026-01-01",
      p_to: "2026-06-30",
      p_age: "18-24",
    });
  });

  it("oculta grupos de edad con menos de 3 envíos y anula el total visible", async () => {
    const { llamar } = fabricar({
      stats_edad: [
        { seccion: "casados", rango: "25-34", total: 5 },
        { seccion: "casados", rango: "45+", total: 1 },
      ],
    });
    const r = await estadisticas({}, llamar);
    expect(r.edad.grupos.map((g) => g.rango)).toEqual(["25-34"]);
    expect(r.edad.totalVisible).toBeNull();
  });

  it("ranking de piezas: ordena por frecuencia y recorta a 8", async () => {
    const filas = Array.from({ length: 10 }, (_, i) => ({
      seccion: "casados",
      pieza: `pieza-${i}`,
      total: 3 + i,
    }));
    const { llamar } = fabricar({ stats_piezas: filas });
    const r = await estadisticas({}, llamar);
    expect(r.piezas.grupos).toHaveLength(8);
    expect(r.piezas.grupos[0].pieza).toBe("pieza-9");
  });

  it("promedio de satisfacción solo cuando no hay grupos ocultos", async () => {
    const sinOcultos = fabricar({
      stats_satisfaccion: [
        { seccion: "casados", calificacion: 4, total: 3 },
        { seccion: "casados", calificacion: 5, total: 3 },
      ],
    });
    const ok = await estadisticas({}, sinOcultos.llamar);
    expect(ok.satisfaccion.promedio).toBe(4.5);

    const conOculto = fabricar({
      stats_satisfaccion: [
        { seccion: "casados", calificacion: 4, total: 3 },
        { seccion: "casados", calificacion: 1, total: 1 },
      ],
    });
    const oculto = await estadisticas({}, conOculto.llamar);
    expect(oculto.satisfaccion.promedio).toBeNull();
  });

  it("piezas: umbral y recorte de 8 se aplican antes del total visible", async () => {
    const piezas = (n: number, cuenta: (i: number) => number) =>
      Array.from({ length: n }, (_, i) => ({
        seccion: "casados",
        pieza: `pieza-${i}`,
        total: cuenta(i),
      }));
    const conUnaOculta = fabricar({
      stats_piezas: [...piezas(8, (i) => 3 + i), { seccion: "casados", pieza: "rara", total: 1 }],
    });
    expect((await estadisticas({}, conUnaOculta.llamar)).piezas.totalVisible).toBeNull();

    const conRecorte = fabricar({ stats_piezas: piezas(9, (i) => 3 + i) });
    expect((await estadisticas({}, conRecorte.llamar)).piezas.totalVisible).toBeNull();

    const sinOcultas = fabricar({ stats_piezas: piezas(8, (i) => 3 + i) });
    const r = await estadisticas({}, sinOcultas.llamar);
    expect(r.piezas.totalVisible).toBe(52);
  });
});
