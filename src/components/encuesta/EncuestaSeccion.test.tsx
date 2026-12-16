import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EncuestaSeccion } from "./EncuestaSeccion";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/audio/AudioRecorder", () => ({ AudioRecorder: () => null }));

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

describe("EncuestaSeccion", () => {
  it("sin consentimiento no muestra preguntas y envía a la portada", async () => {
    render(<EncuestaSeccion section="casados" />);
    expect(await screen.findByRole("link", { name: /Volver a la portada/ })).toHaveAttribute("href", "/");
    expect(screen.queryByText(/Paso 1 de/)).not.toBeInTheDocument();
  });

  it("con consentimiento muestra el título de la sección y la encuesta", async () => {
    sessionStorage.setItem("sempi-consentimiento", JSON.stringify({ version: "consent-v1.0", aceptado: true }));
    render(<EncuestaSeccion section="casados" />);
    expect(await screen.findByText("Paso 1 de 5")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "¡Ya nos casamos!" })).toBeInTheDocument();
  });
});
