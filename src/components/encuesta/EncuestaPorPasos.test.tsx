import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { claveDraft, saveDraft } from "@/lib/draft";
import { EncuestaPorPasos } from "./EncuestaPorPasos";

vi.mock("@/components/audio/AudioRecorder", () => ({ AudioRecorder: () => null }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const siguiente = () => fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));

describe("EncuestaPorPasos", () => {
  it("sin borrador muestra el primer paso con su barra de avance", async () => {
    render(<EncuestaPorPasos section="casados" onEnviar={vi.fn()} onEnviado={vi.fn()} subirAudio={vi.fn()} />);
    expect(await screen.findByText("Paso 1 de 5")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atrás" })).toBeDisabled();
  });

  it("con borrador ofrece continuar o empezar de nuevo", async () => {
    saveDraft("casados", { answers: { p01: "Ana" }, audios: {} });
    render(<EncuestaPorPasos section="casados" onEnviar={vi.fn()} onEnviado={vi.fn()} subirAudio={vi.fn()} />);
    expect(await screen.findByRole("button", { name: "Continuar donde quedaste" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continuar donde quedaste" }));
    expect(screen.getByLabelText(/llamemos/)).toHaveValue("Ana");
  });

  it("empezar de nuevo borra el borrador y deja la encuesta vacía", async () => {
    saveDraft("casados", { answers: { p01: "Ana" }, audios: {} });
    render(<EncuestaPorPasos section="casados" onEnviar={vi.fn()} onEnviado={vi.fn()} subirAudio={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar de nuevo" }));
    expect(screen.getByLabelText(/llamemos/)).toHaveValue("");
    expect(localStorage.getItem(claveDraft("casados"))).toBeNull();
  });

  it("guarda el borrador tras una pausa de 500 ms", async () => {
    render(<EncuestaPorPasos section="casados" onEnviar={vi.fn()} onEnviado={vi.fn()} subirAudio={vi.fn()} />);
    fireEvent.change(await screen.findByLabelText(/llamemos/), { target: { value: "Pepe" } });
    await waitFor(() => expect(localStorage.getItem(claveDraft("casados"))).toContain("Pepe"), { timeout: 2000 });
  });

  it("en 'Nos vamos a casar' la pregunta 23 decide si aparece el paso 5", async () => {
    render(<EncuestaPorPasos section="por_casarse" onEnviar={vi.fn()} onEnviado={vi.fn()} subirAudio={vi.fn()} />);
    expect(await screen.findByText("Paso 1 de 4")).toBeInTheDocument();
    for (let i = 0; i < 3; i++) siguiente();
    expect(screen.getByText("Paso 4 de 4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Sí" }));
    expect(screen.getByText("Paso 4 de 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "No" }));
    expect(screen.getByText("Paso 4 de 4")).toBeInTheDocument();
  });

  it("en el último paso envía las respuestas y avisa del código", async () => {
    const onEnviar = vi.fn().mockResolvedValue({ code: "ABCD2345" });
    const onEnviado = vi.fn();
    render(<EncuestaPorPasos section="casados" onEnviar={onEnviar} onEnviado={onEnviado} subirAudio={vi.fn()} />);
    await screen.findByText("Paso 1 de 5");
    fireEvent.change(screen.getByLabelText(/llamemos/), { target: { value: "Ana" } });
    siguiente();
    siguiente();
    siguiente();
    siguiente();
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect(onEnviado).toHaveBeenCalledWith("ABCD2345"));
    expect(onEnviar.mock.calls[0][0].answers.p01).toBe("Ana");
  });

  it("si el envío falla, muestra un mensaje y no avanza", async () => {
    const onEnviar = vi.fn().mockRejectedValue(new Error("caído"));
    render(<EncuestaPorPasos section="casados" onEnviar={onEnviar} onEnviado={vi.fn()} subirAudio={vi.fn()} />);
    await screen.findByText("Paso 1 de 5");
    siguiente();
    siguiente();
    siguiente();
    siguiente();
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos enviar tu encuesta. Revisa tu conexión");
  });
});
