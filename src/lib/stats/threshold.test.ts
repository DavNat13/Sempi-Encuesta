import { describe, expect, it } from "vitest";
import { applyMinGroup } from "./threshold";

describe("applyMinGroup", () => {
  it("oculta grupos de 1 o 2 envíos y conserva los de 3 o más", () => {
    const filas = [
      { k: "a", count: 1 },
      { k: "b", count: 2 },
      { k: "c", count: 3 },
      { k: "d", count: 10 },
    ];
    const r = applyMinGroup(filas);
    expect(r.grupos.map((f) => f.k)).toEqual(["c", "d"]);
  });

  it("umbral 3 por defecto y configurable", () => {
    const filas = [{ count: 2 }, { count: 4 }];
    expect(applyMinGroup(filas).grupos).toHaveLength(1);
    expect(applyMinGroup(filas, 2).grupos).toHaveLength(2);
  });

  it("sin grupos ocultos, totalVisible es la suma exacta", () => {
    const r = applyMinGroup([{ count: 3 }, { count: 5 }]);
    expect(r.totalVisible).toBe(8);
  });

  it("con un grupo oculto, totalVisible es null (supresión complementaria)", () => {
    const r = applyMinGroup([{ count: 1 }, { count: 5 }]);
    expect(r.grupos).toEqual([{ count: 5 }]);
    expect(r.totalVisible).toBeNull();
  });

  it("sin filas devuelve totalVisible 0", () => {
    expect(applyMinGroup([])).toEqual({ grupos: [], totalVisible: 0 });
  });
});
