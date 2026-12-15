import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScaleInput } from "./ScaleInput";

afterEach(cleanup);

const TEXTO = "Del 1 al 5, ¿qué tan conformes quedaron con su papelería?";

describe("ScaleInput", () => {
  it("es un grupo de radios 1 a 5 con leyenda", () => {
    render(<ScaleInput legend={TEXTO} valor="" onCambio={vi.fn()} />);
    const grupo = screen.getByRole("group", { name: TEXTO });
    expect(grupo).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("marca el valor recibido", () => {
    render(<ScaleInput legend={TEXTO} valor="3" onCambio={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "3" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "4" })).not.toBeChecked();
  });

  it("al elegir un sello informa el valor", () => {
    const onCambio = vi.fn();
    render(<ScaleInput legend={TEXTO} valor="" onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("radio", { name: "4" }));
    expect(onCambio).toHaveBeenCalledWith("4");
  });

  it("se maneja con flechas del teclado y mueve el foco", () => {
    const onCambio = vi.fn();
    render(<ScaleInput legend={TEXTO} valor="2" onCambio={onCambio} />);
    const dos = screen.getByRole("radio", { name: "2" });
    dos.focus();
    fireEvent.keyDown(dos, { key: "ArrowRight" });
    expect(onCambio).toHaveBeenLastCalledWith("3");
    expect(screen.getByRole("radio", { name: "3" })).toHaveFocus();
  });

  it("las flechas izquierda y arriba retroceden", () => {
    const onCambio = vi.fn();
    render(<ScaleInput legend={TEXTO} valor="3" onCambio={onCambio} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "3" }), { key: "ArrowLeft" });
    expect(onCambio).toHaveBeenLastCalledWith("2");
    fireEvent.keyDown(screen.getByRole("radio", { name: "3" }), { key: "ArrowUp" });
    expect(onCambio).toHaveBeenLastCalledWith("2");
  });

  it("la selección se ve por forma: marca visible en el sello elegido", () => {
    const { container } = render(<ScaleInput legend={TEXTO} valor="4" onCambio={vi.fn()} />);
    const marcas = container.querySelectorAll("[data-marca]");
    expect(marcas).toHaveLength(1);
    expect(screen.getByRole("radio", { name: "4" }).closest("label")).toContainElement(marcas[0] as HTMLElement);
  });

  it("cada sello tiene al menos 44 px", () => {
    render(<ScaleInput legend={TEXTO} valor="" onCambio={vi.fn()} />);
    const sello = screen.getByRole("radio", { name: "1" }).closest("label");
    expect(sello).toHaveClass("min-h-11");
    expect(sello).toHaveClass("min-w-11");
  });
});
