import { describe, expect, it } from "vitest";
import { duracionAudio, formatearDuracion } from "./duracion";

describe("formatearDuracion", () => {
  it("muestra 0:06 para una grabación de 6 segundos", () => {
    expect(formatearDuracion(6)).toBe("00:06");
  });

  it("completa minutos con dos dígitos", () => {
    expect(formatearDuracion(65)).toBe("01:05");
    expect(formatearDuracion(300)).toBe("05:00");
  });

  it("redondea hacia abajo y nunca muestra negativos", () => {
    expect(formatearDuracion(6.9)).toBe("00:06");
    expect(formatearDuracion(-3)).toBe("00:00");
  });

  it("trata valores no finitos como cero", () => {
    expect(formatearDuracion(Infinity)).toBe("00:00");
    expect(formatearDuracion(Number.NaN)).toBe("00:00");
  });
});

describe("duracionAudio", () => {
  it("usa la duración del cronómetro, no la del navegador", () => {
    expect(duracionAudio(6, Infinity)).toBe(6);
    expect(duracionAudio(6, 446296)).toBe(6);
  });

  it("usa la duración del navegador si el cronómetro no tiene datos", () => {
    expect(duracionAudio(0, 12)).toBe(12);
    expect(duracionAudio(0, Infinity)).toBe(0);
  });
});
