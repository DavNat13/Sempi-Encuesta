import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getQuestions, type Question } from "@/lib/questions";
import { PreguntaCampo } from "./PreguntaCampo";

vi.mock("@/components/audio/AudioRecorder", () => ({
  AudioRecorder: () => <p>Grabadora de prueba</p>,
}));

afterEach(cleanup);

const pregunta = (seccion: "casados" | "por_casarse", clave: string): Question =>
  getQuestions(seccion).find((q) => q.key === clave)!;

function montar(q: Question, valor = "") {
  return render(<PreguntaCampo pregunta={q} valor={valor} onCambio={vi.fn()} />);
}

describe("PreguntaCampo: despacho por tipo", () => {
  it("abierta: cuadro de texto con el texto completo y la grabadora al lado", () => {
    montar(pregunta("casados", "p04"));
    expect(screen.getByLabelText(pregunta("casados", "p04").text).tagName).toBe("TEXTAREA");
    expect(screen.getByText("Grabadora de prueba")).toBeInTheDocument();
  });

  it("corto: línea de texto sin grabadora", () => {
    montar(pregunta("casados", "p01"));
    expect(screen.getByLabelText(pregunta("casados", "p01").text).tagName).toBe("INPUT");
    expect(screen.queryByText("Grabadora de prueba")).not.toBeInTheDocument();
  });

  it("edad: rangos como radios", () => {
    montar(pregunta("casados", "p02"));
    expect(screen.getByRole("radio", { name: "18–24" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "45 o más" })).toBeInTheDocument();
  });

  it("opción: las opciones de la pregunta como radios", () => {
    montar(pregunta("casados", "p10"));
    expect(screen.getByRole("radio", { name: "Impresas" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Ambas" })).toBeInTheDocument();
  });

  it("casillas: las ocho piezas de papelería como casillas", () => {
    montar(pregunta("casados", "p19"));
    expect(screen.getAllByRole("checkbox")).toHaveLength(8);
    expect(screen.getByRole("checkbox", { name: "Save the date" })).toBeInTheDocument();
  });

  it("escala: sellos del 1 al 5 como radios", () => {
    montar(pregunta("casados", "p28"));
    expect(screen.getAllByRole("radio")).toHaveLength(5);
  });

  it("sí/no (P23): dos radios Sí y No, nunca los rangos de edad", () => {
    const { container } = montar(pregunta("por_casarse", "p23"));
    const grupo = within(container);
    expect(grupo.getByRole("radio", { name: "Sí" })).toBeInTheDocument();
    expect(grupo.getByRole("radio", { name: "No" })).toBeInTheDocument();
    expect(grupo.queryByRole("radio", { name: "18–24" })).not.toBeInTheDocument();
    expect(grupo.getByRole("group", { name: pregunta("por_casarse", "p23").text })).toBeInTheDocument();
  });
});
