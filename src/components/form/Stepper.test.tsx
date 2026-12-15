import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Stepper } from "./Stepper";

afterEach(cleanup);

describe("Stepper", () => {
  it("muestra la barra con Paso 3 de 8", () => {
    render(<Stepper paso={3} total={8} onAtras={vi.fn()} onSiguiente={vi.fn()}>contenido</Stepper>);
    expect(screen.getByText("Paso 3 de 8")).toBeInTheDocument();
    const barra = screen.getByRole("progressbar");
    expect(barra).toHaveAttribute("aria-valuenow", "3");
    expect(barra).toHaveAttribute("aria-valuemax", "8");
  });

  it("Atrás está deshabilitado en el primer paso", () => {
    render(<Stepper paso={1} total={5} onAtras={vi.fn()} onSiguiente={vi.fn()}>x</Stepper>);
    expect(screen.getByRole("button", { name: "Atrás" })).toBeDisabled();
  });

  it("Siguiente, Atrás y Saltar llaman a su función", () => {
    const atras = vi.fn();
    const siguiente = vi.fn();
    const saltar = vi.fn();
    render(
      <Stepper paso={2} total={5} onAtras={atras} onSiguiente={siguiente} onSaltar={saltar}>x</Stepper>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Atrás" }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.click(screen.getByRole("button", { name: "Saltar" }));
    expect(atras).toHaveBeenCalledTimes(1);
    expect(siguiente).toHaveBeenCalledTimes(1);
    expect(saltar).toHaveBeenCalledTimes(1);
  });

  it("no muestra Saltar si no recibe onSaltar", () => {
    render(<Stepper paso={2} total={5} onAtras={vi.fn()} onSiguiente={vi.fn()}>x</Stepper>);
    expect(screen.queryByRole("button", { name: "Saltar" })).not.toBeInTheDocument();
  });

  it("todos los botones tienen al menos 44 px de alto", () => {
    render(
      <Stepper paso={2} total={5} onAtras={vi.fn()} onSiguiente={vi.fn()} onSaltar={vi.fn()}>x</Stepper>,
    );
    const botones = screen.getAllByRole("button");
    expect(botones).toHaveLength(3);
    for (const boton of botones) expect(boton).toHaveClass("min-h-11");
  });

  it("renderiza el contenido del paso", () => {
    render(<Stepper paso={1} total={5} onAtras={vi.fn()} onSiguiente={vi.fn()}><p>Pregunta uno</p></Stepper>);
    expect(screen.getByText("Pregunta uno")).toBeInTheDocument();
  });
});
