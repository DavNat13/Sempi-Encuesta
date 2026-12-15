import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioRecorder } from "./AudioRecorder";
import { GrabadorFalso, instalarMedios, quitarMedios } from "./recorderFakes.test-helper";

afterEach(cleanup);

describe("AudioRecorder: fallo de subida", () => {
  beforeEach(() => instalarMedios());
  afterEach(quitarMedios);

  it("muestra motivo propio y reintenta la subida sin volver a grabar", async () => {
    const alReintentar = vi.fn();
    const { rerender } = render(<AudioRecorder onReintentarSubida={alReintentar} />);
    fireEvent.click(await screen.findByRole("button", { name: "Grabar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Detener" }));
    await screen.findByText("Grabación lista");

    await act(async () => rerender(<AudioRecorder subiendo onReintentarSubida={alReintentar} />));
    expect(await screen.findByText("Subiendo tu audio")).toBeInTheDocument();

    await act(async () => rerender(<AudioRecorder falloSubida onReintentarSubida={alReintentar} />));
    expect(await screen.findByText("No pudimos subir tu audio")).toBeInTheDocument();
    expect(screen.queryByText(/No pudimos grabar/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reintentar subida" }));
    expect(alReintentar).toHaveBeenCalledTimes(1);

    await act(async () => rerender(<AudioRecorder subiendo onReintentarSubida={alReintentar} />));
    expect(await screen.findByText("Subiendo tu audio")).toBeInTheDocument();
    expect(GrabadorFalso.instancias).toHaveLength(1);
  });
});
