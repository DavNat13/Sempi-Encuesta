import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Almacen, claveDraft, loadDraft } from "./draft";
import { crearAutoguardado, ESPERA_AUTOGUARDADO_MS } from "./draft-autoguardado";

function almacenFalso(): Almacen & { escrituras: number } {
  const mapa = new Map<string, string>();
  const almacen = {
    escrituras: 0,
    getItem: (clave: string) => (mapa.has(clave) ? (mapa.get(clave) as string) : null),
    setItem: (clave: string, valor: string) => {
      almacen.escrituras += 1;
      mapa.set(clave, valor);
    },
    removeItem: (clave: string) => {
      mapa.delete(clave);
    },
  };
  return almacen;
}

describe("crearAutoguardado", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("usa una espera de 500 ms", () => {
    expect(ESPERA_AUTOGUARDADO_MS).toBe(500);
  });

  it("no guarda antes de cumplirse la espera", () => {
    const almacen = almacenFalso();
    const auto = crearAutoguardado({ section: "casados", almacen });
    auto.guardar({ answers: { p01: "Ana" }, audios: {} });
    vi.advanceTimersByTime(499);
    expect(almacen.escrituras).toBe(0);
  });

  it("guarda tras 500 ms", () => {
    const almacen = almacenFalso();
    const auto = crearAutoguardado({ section: "casados", almacen });
    auto.guardar({ answers: { p01: "Ana" }, audios: {} });
    vi.advanceTimersByTime(500);
    expect(almacen.escrituras).toBe(1);
    expect(loadDraft("casados", almacen)?.answers.p01).toBe("Ana");
  });

  it("agrupa cambios seguidos y guarda solo el último estado", () => {
    const almacen = almacenFalso();
    const auto = crearAutoguardado({ section: "casados", almacen });
    auto.guardar({ answers: { p01: "A" }, audios: {} });
    vi.advanceTimersByTime(300);
    auto.guardar({ answers: { p01: "Ana" }, audios: {} });
    vi.advanceTimersByTime(300);
    expect(almacen.escrituras).toBe(0);
    vi.advanceTimersByTime(200);
    expect(almacen.escrituras).toBe(1);
    expect(loadDraft("casados", almacen)?.answers.p01).toBe("Ana");
  });

  it("cancelar evita la escritura pendiente", () => {
    const almacen = almacenFalso();
    const auto = crearAutoguardado({ section: "casados", almacen });
    auto.guardar({ answers: { p01: "Ana" }, audios: {} });
    auto.cancelar();
    vi.advanceTimersByTime(1000);
    expect(almacen.escrituras).toBe(0);
    expect(almacen.getItem(claveDraft("casados"))).toBeNull();
  });
});
