import { describe, expect, it } from "vitest";
import { baseMime, pickMimeType } from "./recorderMime";

const soportados = (lista: string[]) => (tipo: string) => lista.includes(tipo);

describe("pickMimeType", () => {
  it("prefiere webm con opus cuando el navegador lo soporta", () => {
    const todos = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
    expect(pickMimeType(soportados(todos))).toBe("audio/webm;codecs=opus");
  });

  it("sigue el orden: webm, luego mp4, luego ogg", () => {
    expect(pickMimeType(soportados(["audio/webm", "audio/mp4"]))).toBe("audio/webm");
    expect(pickMimeType(soportados(["audio/mp4", "audio/ogg"]))).toBe("audio/mp4");
    expect(pickMimeType(soportados(["audio/ogg"]))).toBe("audio/ogg");
  });

  it("devuelve null si ningún tipo es compatible", () => {
    expect(pickMimeType(soportados(["video/mp4"]))).toBeNull();
  });

  it("devuelve null sin función de soporte cuando no hay MediaRecorder", () => {
    expect(pickMimeType(undefined)).toBeNull();
  });
});

describe("baseMime", () => {
  it("quita los códecs al tipo base", () => {
    expect(baseMime("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(baseMime("audio/mp4")).toBe("audio/mp4");
  });
});
