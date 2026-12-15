import { describe, expect, it } from "vitest";
import type { Estadisticas } from "./queries";
import {
  cifraMayor,
  filasDiario,
  filasEdad,
  filasPiezas,
  filasSatisfaccion,
  hayGruposOcultos,
  porcentaje,
  sumasResumen,
} from "./vista";

const vacio: Estadisticas = {
  resumen: { grupos: [], totalVisible: 0 },
  edad: { grupos: [], totalVisible: 0 },
  piezas: { grupos: [], totalVisible: 0 },
  satisfaccion: { grupos: [], totalVisible: 0, promedio: null },
  diario: { grupos: [], totalVisible: 0 },
};

describe("porcentaje", () => {
  it("escala el valor sobre el máximo en un rango de 0 a 100", () => {
    expect(porcentaje(5, 10)).toBe(50);
    expect(porcentaje(10, 10)).toBe(100);
  });

  it("devuelve 0 cuando el máximo es 0", () => {
    expect(porcentaje(0, 0)).toBe(0);
  });
});

describe("sumasResumen", () => {
  it("suma los envíos y el audio solo si ningún grupo quedó oculto", () => {
    const resumen = {
      grupos: [
        { seccion: "casados", count: 5, conAudio: 3, segundosAudio: 100, ultimos7Dias: 2 },
        { seccion: "por_casarse", count: 4, conAudio: 1, segundosAudio: 20, ultimos7Dias: 0 },
      ],
      totalVisible: 9,
    };
    expect(sumasResumen(resumen)).toEqual({ envios: 9, conAudio: 4, segundosAudio: 120, ultimos7Dias: 2 });
  });

  it("no devuelve ninguna suma cuando hay un grupo oculto", () => {
    const resumen = {
      grupos: [{ seccion: "casados", count: 5, conAudio: 3, segundosAudio: 100, ultimos7Dias: 2 }],
      totalVisible: null,
    };
    expect(sumasResumen(resumen)).toBeNull();
  });
});

describe("filas de cada bloque", () => {
  it("etiqueta los grupos de edad con sección y rango", () => {
    const filas = filasEdad({
      ...vacio.edad,
      grupos: [{ seccion: "casados", rango: "25-34", count: 5 }],
    });
    expect(filas).toEqual([{ etiqueta: "Ya casados · 25–34", valor: 5, seccion: "casados" }]);
  });

  it("nombra la pieza junto a su sección y cuenta menciones", () => {
    const filas = filasPiezas({
      ...vacio.piezas,
      grupos: [{ seccion: "por_casarse", pieza: "Menú", count: 4 }],
    });
    expect(filas).toEqual([{ etiqueta: "Menú · Por casarse", valor: 4, seccion: "por_casarse" }]);
  });

  it("muestra la calificación 1 a 5 por sección", () => {
    const filas = filasSatisfaccion({
      ...vacio.satisfaccion,
      grupos: [{ seccion: "casados", calificacion: 5, count: 3 }],
    });
    expect(filas).toEqual([{ etiqueta: "Calificación 5 · Ya casados", valor: 3, seccion: "casados" }]);
  });

  it("formatea los días con fecha corta en español", () => {
    const filas = filasDiario({ ...vacio.diario, grupos: [{ dia: "2026-12-14", count: 7 }] });
    expect(filas).toEqual([{ etiqueta: "14 dic 2026", valor: 7 }]);
  });
});

describe("cifraMayor", () => {
  it("nombra el grupo con más registros entre los visibles", () => {
    expect(
      cifraMayor([
        { etiqueta: "Menú", valor: 5 },
        { etiqueta: "Invitaciones", valor: 9 },
      ]),
    ).toBe("Mayor: Invitaciones, con 9.");
  });

  it("avisa cuando no hay grupos visibles", () => {
    expect(cifraMayor([])).toBe("No hay grupos con al menos 3 envíos para mostrar.");
  });

  it("usa la unidad indicada, por ejemplo menciones para piezas", () => {
    expect(cifraMayor([{ etiqueta: "Menú", valor: 5 }], "menciones")).toBe("Mayor: Menú, con 5 menciones.");
  });
});

describe("hayGruposOcultos", () => {
  it("es falso si todos los bloques muestran todos sus grupos", () => {
    const visible = { ...vacio, resumen: { ...vacio.resumen, totalVisible: 4 } };
    expect(hayGruposOcultos(visible)).toBe(false);
  });

  it("es verdadero si cualquier bloque tiene un grupo oculto", () => {
    const oculto = { ...vacio, edad: { grupos: [], totalVisible: null } };
    expect(hayGruposOcultos(oculto)).toBe(true);
  });
});
