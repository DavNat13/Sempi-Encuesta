import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getQuestions, type Question } from "@/lib/questions";
import { QuestionField } from "./QuestionField";

afterEach(cleanup);

const abierta: Question = getQuestions("casados").find((q) => q.key === "p04")!;
const corta: Question = getQuestions("casados").find((q) => q.key === "p01")!;

describe("QuestionField", () => {
  it("asocia la etiqueta con el cuadro de texto", () => {
    render(<QuestionField pregunta={abierta} valor="" onCambio={vi.fn()} />);
    expect(screen.getByLabelText(abierta.text).tagName).toBe("TEXTAREA");
  });

  it("limita la respuesta a 2000 caracteres", () => {
    render(<QuestionField pregunta={abierta} valor="" onCambio={vi.fn()} />);
    expect(screen.getByLabelText(abierta.text)).toHaveAttribute("maxlength", "2000");
  });

  it("muestra el contador N de 2000 caracteres y lo vincula al campo", () => {
    render(<QuestionField pregunta={abierta} valor="Hola" onCambio={vi.fn()} />);
    const contador = screen.getByText("4 de 2000 caracteres");
    const campo = screen.getByLabelText(abierta.text);
    expect(campo.getAttribute("aria-describedby")).toContain(contador.id);
  });

  it("avisa cuando el texto llega al límite", () => {
    render(<QuestionField pregunta={abierta} valor={"a".repeat(2000)} onCambio={vi.fn()} />);
    expect(screen.getByText("2000 de 2000 caracteres")).toBeInTheDocument();
  });

  it("informa cada cambio al padre", () => {
    const onCambio = vi.fn();
    render(<QuestionField pregunta={abierta} valor="" onCambio={onCambio} />);
    fireEvent.change(screen.getByLabelText(abierta.text), { target: { value: "Sí" } });
    expect(onCambio).toHaveBeenCalledWith("Sí");
  });

  it("las preguntas cortas usan una línea de texto", () => {
    render(<QuestionField pregunta={corta} valor="" onCambio={vi.fn()} />);
    expect(screen.getByLabelText(corta.text).tagName).toBe("INPUT");
  });
});
