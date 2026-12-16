import { describe, expect, it } from "vitest";
import { convertirEdades, rangoEdadDe } from "./submit-edad";
import { ErrorEnvio } from "./submit-error";

describe("convertirEdades", () => {
  it("cambia la edad escrita por su rango y no conserva el número", () => {
    const salida = convertirEdades("casados", { p01: "Ana", p02: "29" });
    expect(salida.p02).toBe("25-34");
    expect(Object.values(salida)).not.toContain("29");
    expect(salida.p01).toBe("Ana");
  });

  it("deja pasar una edad vacía porque la pregunta es opcional", () => {
    expect(convertirEdades("por_casarse", { p02: "" })).toEqual({ p02: "" });
  });

  it("rechaza una edad menor de 18 con error 400", () => {
    try {
      convertirEdades("casados", { p02: "16" });
      throw new Error("debió lanzar");
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorEnvio);
      expect((e as ErrorEnvio).estado).toBe(400);
      expect((e as ErrorEnvio).message).toContain("18 años");
    }
  });
});

describe("rangoEdadDe", () => {
  it("devuelve el rango ya convertido de la pregunta de edad", () => {
    const convertidas = convertirEdades("casados", { p02: "45" });
    expect(rangoEdadDe("casados", convertidas)).toBe("45+");
  });

  it("devuelve null si la edad no se escribió", () => {
    expect(rangoEdadDe("por_casarse", { p02: "" })).toBeNull();
  });
});
