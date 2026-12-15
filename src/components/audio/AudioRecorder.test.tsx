import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioRecorder } from "./AudioRecorder";
import { GrabadorFalso, instalarMedios, quitarMedios } from "./recorderFakes.test-helper";

afterEach(cleanup);

const SIN_SOPORTE = "Este navegador no permite grabar audio. Puedes responder por escrito; no pierdes nada.";
const DENEGADO = "No pudimos usar el micr\u00f3fono porque no diste permiso. Puedes seguir escribiendo tu respuesta.";
const VACIA = "La grabaci\u00f3n sali\u00f3 vac\u00eda. Intenta grabar de nuevo o escribe tu respuesta.";

describe("AudioRecorder: soporte", () => {
  afterEach(quitarMedios);

  it("sin MediaRecorder oculta el micr\u00f3fono y muestra solo una nota de texto", async () => {
    vi.stubGlobal("MediaRecorder", undefined);
    vi.stubGlobal("navigator", { mediaDevices: undefined });
    render(<AudioRecorder />);
    expect(await screen.findByText(SIN_SOPORTE)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Grabar" })).not.toBeInTheDocument();
  });

  it("con soporte muestra el bot\u00f3n Grabar", async () => {
    instalarMedios();
    render(<AudioRecorder />);
    expect(await screen.findByRole("button", { name: "Grabar" })).toBeInTheDocument();
  });
});

describe("AudioRecorder: estados y accesibilidad", () => {
  beforeEach(() => instalarMedios());
  afterEach(quitarMedios);

  it("anuncia los cambios de estado en una regi\u00f3n aria-live polite", async () => {
    render(<AudioRecorder />);
    const region = await screen.findByTestId("estado-grabadora");
    expect(region).toHaveAttribute("aria-live", "polite");
  });

  it("grabar pasa a grabando con texto visible, no solo color", async () => {
    render(<AudioRecorder />);
    fireEvent.click(await screen.findByRole("button", { name: "Grabar" }));
    expect(await screen.findByText("Grabando")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Detener" })).toBeInTheDocument();
  });

  it("tras detener aparecen escuchar, regrabar y borrar", async () => {
    render(<AudioRecorder />);
    fireEvent.click(await screen.findByRole("button", { name: "Grabar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Detener" }));
    expect(await screen.findByText("Grabaci\u00f3n lista")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Regrabar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Borrar" })).toBeInTheDocument();
  });

  it("permiso denegado queda en error con texto de ayuda", async () => {
    instalarMedios("denegado");
    render(<AudioRecorder />);
    fireEvent.click(await screen.findByRole("button", { name: "Grabar" }));
    expect(await screen.findByText(DENEGADO)).toBeInTheDocument();
    expect(GrabadorFalso.instancias).toHaveLength(0);
  });

  it("el cronómetro queda fuera de la región aria-live", async () => {
    render(<AudioRecorder />);
    fireEvent.click(await screen.findByRole("button", { name: "Grabar" }));
    const region = await screen.findByTestId("estado-grabadora");
    expect(region).not.toHaveTextContent(/\d{2}:\d{2}/);
    expect(screen.getByText("00:00 / 05:00")).toBeInTheDocument();
  });

  it("una grabación vacía pasa a error con texto propio", async () => {
    GrabadorFalso.datosVacios = true;
    render(<AudioRecorder />);
    fireEvent.click(await screen.findByRole("button", { name: "Grabar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Detener" }));
    expect(await screen.findByText("No pudimos grabar")).toBeInTheDocument();
    expect(screen.getByText(VACIA)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
  });
});
