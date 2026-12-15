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

  it("libera las pistas del micr\u00f3fono al desmontar", async () => {
    const { unmount } = render(<AudioRecorder />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Grabar" }));
    });
    unmount();
    for (const pista of medios.stream.pistas) {
      expect(pista.stop).toHaveBeenCalled();
    }
  });

  it("detiene la grabaci\u00f3n al cambiar de pesta\u00f1a", async () => {
    const grabador = await iniciarGrabacion();
    await act(async () => cambiarVisibilidad("hidden"));
    cambiarVisibilidad("visible");
    expect(grabador.stop).toHaveBeenCalled();
    expect(screen.getByText(/cambiaste de pesta/)).toBeInTheDocument();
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
    expect(screen.getByText(/l\u00edmite de 5 minutos/)).toBeInTheDocument();
  });
});
