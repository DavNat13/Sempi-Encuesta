import { vi } from "vitest";

// Doble de MediaRecorder y de getUserMedia para pruebas sin micrófono real.
export interface PistaFalsa {
  stop: ReturnType<typeof vi.fn>;
}

export interface StreamFalso {
  getTracks: () => PistaFalsa[];
  pistas: PistaFalsa[];
}

export function crearStream(): StreamFalso {
  const pistas = [{ stop: vi.fn() }, { stop: vi.fn() }];
  return { pistas, getTracks: () => pistas };
}

export class GrabadorFalso {
  static instancias: GrabadorFalso[] = [];
  static soportados: string[] = ["audio/webm;codecs=opus"];
  static isTypeSupported = vi.fn((tipo: string) => GrabadorFalso.soportados.includes(tipo));
  // Interruptores para simular fallos y grabaciones vacías.
  static fallaAlIniciar = false;
  static datosVacios = false;

  state: "inactive" | "recording" | "paused" = "inactive";
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start = vi.fn(() => {
    if (GrabadorFalso.fallaAlIniciar) throw new Error("el grabador no arranca");
    this.state = "recording";
  });
  pause = vi.fn(() => {
    this.state = "paused";
  });
  resume = vi.fn(() => {
    this.state = "recording";
  });
  stop = vi.fn(() => {
    this.state = "inactive";
    if (!GrabadorFalso.datosVacios) {
      this.ondataavailable?.({ data: new Blob(["x"], { type: "audio/webm" }) });
    }
    this.onstop?.();
  });

  constructor(
    public stream: StreamFalso,
    public options?: { mimeType?: string },
  ) {
    GrabadorFalso.instancias.push(this);
  }
}

export function instalarMedios(permiso: "ok" | "denegado" | "sin-mic" = "ok") {
  const stream = crearStream();
  const getUserMedia = vi.fn(async () => {
    if (permiso === "denegado") {
      throw Object.assign(new Error("denegado"), { name: "NotAllowedError" });
    }
    if (permiso === "sin-mic") {
      throw Object.assign(new Error("sin mic"), { name: "NotFoundError" });
    }
    return stream;
  });
  URL.createObjectURL = vi.fn(() => "blob:falso");
  URL.revokeObjectURL = vi.fn();
  vi.stubGlobal("MediaRecorder", GrabadorFalso);
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
  return { stream, getUserMedia };
}

export function quitarMedios() {
  vi.unstubAllGlobals();
  GrabadorFalso.instancias = [];
  GrabadorFalso.fallaAlIniciar = false;
  GrabadorFalso.datosVacios = false;
}
