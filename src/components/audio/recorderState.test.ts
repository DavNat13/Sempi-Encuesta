import { describe, expect, it } from "vitest";
import { MAX_SEGUNDOS, estadoInicial, recorderReducer } from "./recorderState";

describe("recorderReducer: transiciones válidas", () => {
  it("idle pasa a permission al pedir micrófono", () => {
    const s = recorderReducer(estadoInicial(), { tipo: "PEDIR" });
    expect(s.estado).toBe("permission");
  });

  it("permission pasa a recording con cronómetro en cero", () => {
    const s = recorderReducer({ ...estadoInicial(), estado: "permission" }, { tipo: "PERMISO_OK" });
    expect(s).toMatchObject({ estado: "recording", segundos: 0 });
  });

  it("recording suma segundos con TICK", () => {
    const grabando = { ...estadoInicial(), estado: "recording" as const, segundos: 4 };
    expect(recorderReducer(grabando, { tipo: "TICK" }).segundos).toBe(5);
  });

  it("recording pasa a recorded al detener manualmente", () => {
    const grabando = { ...estadoInicial(), estado: "recording" as const, segundos: 12 };
    const s = recorderReducer(grabando, { tipo: "DETENER", motivo: "manual" });
    expect(s).toMatchObject({ estado: "recorded", motivoParada: "manual", segundos: 12 });
  });

  it("recorded puede regrabar, descartar o subir", () => {
    const grabado = { ...estadoInicial(), estado: "recorded" as const, segundos: 9 };
    expect(recorderReducer(grabado, { tipo: "PEDIR" }).estado).toBe("permission");
    expect(recorderReducer(grabado, { tipo: "DESCARTAR" }).estado).toBe("idle");
    expect(recorderReducer(grabado, { tipo: "SUBIR" }).estado).toBe("uploading");
  });

  it("uploading vuelve a idle si la subida sale bien y a error si falla", () => {
    const subiendo = { ...estadoInicial(), estado: "uploading" as const };
    expect(recorderReducer(subiendo, { tipo: "SUBIDA_OK" }).estado).toBe("idle");
    expect(recorderReducer(subiendo, { tipo: "SUBIDA_ERROR" })).toMatchObject({
      estado: "error",
      motivoError: "subida",
    });
  });

  it("error permite volver a intentarlo", () => {
    const error = { ...estadoInicial(), estado: "error" as const, motivoError: "denegado" as const };
    expect(recorderReducer(error, { tipo: "PEDIR" }).estado).toBe("permission");
  });

  it("un fallo de subida permite reintentar la subida sin regrabar", () => {
    const fallida = { ...estadoInicial(), estado: "error" as const, motivoError: "subida" as const };
    expect(recorderReducer(fallida, { tipo: "SUBIR" }).estado).toBe("uploading");
    expect(recorderReducer(fallida, { tipo: "PEDIR" })).toBe(fallida);
    expect(recorderReducer(fallida, { tipo: "DESCARTAR" }).estado).toBe("idle");
  });
});

describe("recorderReducer: pausa", () => {
  const grabando = { ...estadoInicial(), estado: "recording" as const, segundos: 7 };

  it("PAUSAR marca la grabación en pausa sin detenerla", () => {
    const s = recorderReducer(grabando, { tipo: "PAUSAR" });
    expect(s).toMatchObject({ estado: "recording", pausada: true, segundos: 7 });
  });

  it("un TICK en pausa no suma segundos", () => {
    const pausada = recorderReducer(grabando, { tipo: "PAUSAR" });
    expect(recorderReducer(pausada, { tipo: "TICK" }).segundos).toBe(7);
  });

  it("REANUDAR quita la pausa y el cronómetro vuelve a contar", () => {
    const pausada = recorderReducer(grabando, { tipo: "PAUSAR" });
    const s = recorderReducer(pausada, { tipo: "REANUDAR" });
    expect(s.pausada).toBe(false);
    expect(recorderReducer(s, { tipo: "TICK" }).segundos).toBe(8);
  });

  it("PAUSAR y REANUDAR fuera de la grabación no cambian nada", () => {
    const inicial = estadoInicial();
    expect(recorderReducer(inicial, { tipo: "PAUSAR" })).toBe(inicial);
    expect(recorderReducer(inicial, { tipo: "REANUDAR" })).toBe(inicial);
  });
});

describe("recorderReducer: grabación vacía", () => {
  it("una grabación sin datos pasa a error con motivo fallo y marca vacía", () => {
    const grabado = { ...estadoInicial(), estado: "recorded" as const, segundos: 2 };
    expect(recorderReducer(grabado, { tipo: "VACIA" })).toMatchObject({
      estado: "error",
      motivoError: "fallo",
      grabacionVacia: true,
    });
  });
});

describe("recorderReducer: límite y errores", () => {
  it("se detiene solo al llegar a 300 segundos", () => {
    const casi = { ...estadoInicial(), estado: "recording" as const, segundos: MAX_SEGUNDOS - 1 };
    const s = recorderReducer(casi, { tipo: "TICK" });
    expect(s).toMatchObject({ estado: "recorded", motivoParada: "limite", segundos: MAX_SEGUNDOS });
  });

  it("permiso denegado deja estado error con motivo denegado", () => {
    const s = recorderReducer({ ...estadoInicial(), estado: "permission" }, { tipo: "PERMISO_DENEGADO" });
    expect(s).toMatchObject({ estado: "error", motivoError: "denegado" });
  });

  it("un fallo durante la grabación pasa a error con motivo fallo", () => {
    const grabando = { ...estadoInicial(), estado: "recording" as const, segundos: 3 };
    expect(recorderReducer(grabando, { tipo: "FALLO" })).toMatchObject({
      estado: "error",
      motivoError: "fallo",
    });
  });
});

describe("recorderReducer: transiciones inválidas", () => {
  it("un TICK en idle no cambia nada", () => {
    const inicial = estadoInicial();
    expect(recorderReducer(inicial, { tipo: "TICK" })).toBe(inicial);
  });

  it("no se puede subir sin haber grabado", () => {
    const inicial = estadoInicial();
    expect(recorderReducer(inicial, { tipo: "SUBIR" })).toBe(inicial);
  });

  it("no se puede detener si no se está grabando", () => {
    const inicial = estadoInicial();
    expect(recorderReducer(inicial, { tipo: "DETENER", motivo: "manual" })).toBe(inicial);
  });
});
