import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PIEZAS } from "@/lib/questions";
import { CheckboxGroup } from "./CheckboxGroup";

afterEach(cleanup);

const TEXTO = "¿Qué piezas de papelería tuvieron? Marquen todas las que usaron:";

describe("CheckboxGroup", () => {
  it("muestra las 8 piezas dentro de un fieldset con leyenda", () => {
    render(<CheckboxGroup legend={TEXTO} opciones={PIEZAS} valores={[]} onCambio={vi.fn()} />);
    expect(screen.getByRole("group", { name: TEXTO })).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(8);
    for (const pieza of PIEZAS) expect(screen.getByRole("checkbox", { name: pieza })).toBeInTheDocument();
  });

  it("marca las piezas recibidas", () => {
    render(<CheckboxGroup legend={TEXTO} opciones={PIEZAS} valores={["Menú"]} onCambio={vi.fn()} />);
    expect(screen.getByRole("checkbox", { name: "Menú" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Invitaciones" })).not.toBeChecked();
  });

  it("agrega y quita piezas informando la lista completa", () => {
    const onCambio = vi.fn();
    render(<CheckboxGroup legend={TEXTO} opciones={PIEZAS} valores={["Menú"]} onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Invitaciones" }));
    expect(onCambio).toHaveBeenLastCalledWith(["Menú", "Invitaciones"]);
  });

  it("quitar una pieza marcada la retira de la lista", () => {
    const onCambio = vi.fn();
    render(<CheckboxGroup legend={TEXTO} opciones={PIEZAS} valores={["Menú", "Invitaciones"]} onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Menú" }));
    expect(onCambio).toHaveBeenLastCalledWith(["Invitaciones"]);
  });

  it("muestra una marca visible al elegir, no solo color", () => {
    render(<CheckboxGroup legend={TEXTO} opciones={PIEZAS} valores={["Menú"]} onCambio={vi.fn()} />);
    const marca = screen.getByRole("checkbox", { name: "Menú" }).closest("label")!.querySelector("[data-marca]");
    expect(marca).not.toBeNull();
    expect(marca).toHaveAttribute("data-marcada", "si");
  });

  it("cada casilla ocupa al menos 44 px de alto", () => {
    render(<CheckboxGroup legend={TEXTO} opciones={PIEZAS} valores={[]} onCambio={vi.fn()} />);
    const fila = screen.getByRole("checkbox", { name: "Menú" }).closest("label");
    expect(fila).toHaveClass("min-h-11");
  });
});
