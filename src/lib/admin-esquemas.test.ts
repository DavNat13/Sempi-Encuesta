import { describe, expect, it } from "vitest";
import {
  MAX_PAGINA,
  TAMANO_PAGINA,
  esquemaBorrado,
  esquemaId,
  parsearListado,
  rangoPagina,
  totalPaginas,
} from "./admin-esquemas";

const UUID = "123e4567-e89b-42d3-a456-426614174000";

describe("parsearListado (paginación y filtros validados)", () => {
  it("usa valores por defecto sin parámetros", () => {
    expect(parsearListado({})).toEqual({ pagina: 1, seccion: undefined });
  });

  it("acepta una sección válida y una página entera", () => {
    expect(parsearListado({ seccion: "casados", pagina: "3" })).toEqual({
      pagina: 3,
      seccion: "casados",
    });
  });

  it("descarta secciones inventadas", () => {
    expect(parsearListado({ seccion: "otra" }).seccion).toBeUndefined();
  });

  it("acota la página: cero, negativos, decimales, texto y valores altos", () => {
    expect(parsearListado({ pagina: "0" }).pagina).toBe(1);
    expect(parsearListado({ pagina: "-3" }).pagina).toBe(1);
    expect(parsearListado({ pagina: "2.5" }).pagina).toBe(1);
    expect(parsearListado({ pagina: "abc" }).pagina).toBe(1);
    expect(parsearListado({ pagina: String(MAX_PAGINA + 1) }).pagina).toBe(1);
  });
});

describe("rangoPagina y totalPaginas", () => {
  it("calcula el rango de 25 en 25", () => {
    expect(TAMANO_PAGINA).toBe(25);
    expect(rangoPagina(1)).toEqual({ desde: 0, hasta: 24 });
    expect(rangoPagina(3)).toEqual({ desde: 50, hasta: 74 });
  });

  it("siempre hay al menos una página", () => {
    expect(totalPaginas(0)).toBe(1);
    expect(totalPaginas(25)).toBe(1);
    expect(totalPaginas(26)).toBe(2);
  });
});

describe("esquemas de acción", () => {
  it("el id debe ser un UUID", () => {
    expect(esquemaId.safeParse(UUID).success).toBe(true);
    expect(esquemaId.safeParse("'; drop table submissions;--").success).toBe(false);
  });

  it("el borrado exige confirmación explícita", () => {
    expect(esquemaBorrado.safeParse({ id: UUID }).success).toBe(false);
    expect(esquemaBorrado.safeParse({ id: UUID, confirmar: "no" }).success).toBe(false);
    expect(esquemaBorrado.safeParse({ id: UUID, confirmar: "si" }).success).toBe(true);
  });
});
