import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioRecorder } from "./AudioRecorder";
import { GrabadorFalso, instalarMedios, quitarMedios } from "./recorderFakes.test-helper";

afterEach(cleanup);

async function iniciarGrabacion() {
  render(<AudioRecorder />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Grabar" }));
  });
  return GrabadorFalso.instancias[0];
}

function cambiarVisibilidad(valor: "hidden" | "visible") {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: valor });
  document.dispatchEvent(new Event("visibilitychange"));
}

describe("AudioRecorder: ciclo de vida", () => {
  let medios: ReturnType<typeof instalarMedios>;

  beforeEach(() => {
    medios = instalarMedios();
  });
  afterEach(() => {
    vi.useRealTimers();
    quitarMedios();
  });

  it("libera las pistas del micrófono al desmontar", async () => {
    const { unmount } = render(<AudioRecorder />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Grabar" }));
    });
    unmount();
    for (const pista of medios.stream.pistas) {
      expect(pista.stop).toHaveBeenCalled();
    }
  });

  it("pausa (no detiene) la grabación al ocultarse la pestaña y la reanuda al volver", async () => {
    const grabador = await iniciarGrabacion();
    await act(async () => cambiarVisibilidad("hidden"));
    expect(grabador.pause).toHaveBeenCalled();
    expect(grabador.stop).not.toHaveBeenCalled();
    expect(screen.getByText("En pausa")).toBeInTheDocument();
    await act(async () => cambiarVisibilidad("visible"));
    expect(grabador.resume).toHaveBeenCalled();
    expect(screen.getByText("Grabando")).toBeInTheDocument();
  });

  it("pausa al perder el foco de la ventana y reanuda al recuperarlo", async () => {
    const grabador = await iniciarGrabacion();
    await act(async () => {
      window.dispatchEvent(new Event("blur"));
    });
    expect(grabador.pause).toHaveBeenCalled();
    expect(grabador.stop).not.toHaveBeenCalled();
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    expect(grabador.resume).toHaveBeenCalled();
  });

  it("el cronómetro no avanza mientras la grabación está en pausa", async () => {
    vi.useFakeTimers();
    await iniciarGrabacion();
    await act(async () => cambiarVisibilidad("hidden"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(screen.getByText("00:00 / 05:00")).toBeInTheDocument();
  });

  it("se detiene sola al llegar a 300 segundos", async () => {
    vi.useFakeTimers();
    const grabador = await iniciarGrabacion();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(299_000);
    });
    expect(grabador.stop).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });
    expect(grabador.stop).toHaveBeenCalled();
    expect(screen.getByText(/límite de 5 minutos/)).toBeInTheDocument();
  });

  it("si el grabador no arranca, libera las pistas del micrófono", async () => {
    GrabadorFalso.fallaAlIniciar = true;
    render(<AudioRecorder />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Grabar" }));
    });
    for (const pista of medios.stream.pistas) {
      expect(pista.stop).toHaveBeenCalled();
    }
    expect(await screen.findByText("No pudimos grabar")).toBeInTheDocument();
  });
});
