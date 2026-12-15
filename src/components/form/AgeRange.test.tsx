import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EDAD_RANGOS } from "@/lib/questions";
import { AgeRange } from "./AgeRange";

afterEach(cleanup);

const TEXTO = "¿En qué rango de edad están?";

describe("AgeRange", () => {
  it("es un grupo de radios con los cuatro rangos de edad", () => {
    render(<AgeRange legend={TEXTO} valor="" onCambio={vi.fn()} />);
    expect(screen.getByRole("group", { name: TEXTO })).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual(EDAD_RANGOS);
  });

  it("marca el rango recibido", () => {
    render(<AgeRange legend={TEXTO} valor="25–34" onCambio={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "25–34" })).toBeChecked();
  });

  it("al elegir un rango informa el valor", () => {
    const onCambio = vi.fn();
    render(<AgeRange legend={TEXTO} valor="" onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("radio", { name: "45 o más" }));
    expect(onCambio).toHaveBeenCalledWith("45 o más");
  });

  it("cada opción ocupa al menos 44 px de alto", () => {
    render(<AgeRange legend={TEXTO} valor="" onCambio={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "18–24" }).closest("label")).toHaveClass("min-h-11");
  });
});
