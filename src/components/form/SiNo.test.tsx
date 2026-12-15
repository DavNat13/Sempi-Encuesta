import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getQuestions } from "@/lib/questions";
import { SiNo } from "./SiNo";

afterEach(cleanup);

const TEXTO = getQuestions("por_casarse").find((q) => q.key === "p23")?.text ?? "";

describe("SiNo", () => {
  it("usa como leyenda el texto completo de la pregunta 23", () => {
    render(<SiNo legend={TEXTO} valor="" onCambio={vi.fn()} />);
    expect(TEXTO).toContain("¿Ya contrataron o consiguieron su papelería?");
    expect(screen.getByRole("group", { name: TEXTO })).toBeInTheDocument();
  });

  it("ofrece dos radios con etiquetas con tilde y valores si/no", () => {
    render(<SiNo legend={TEXTO} valor="" onCambio={vi.fn()} />);
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual(["si", "no"]);
    expect(screen.getByRole("radio", { name: "Sí" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "No" })).toBeInTheDocument();
  });

  it("marca la opción recibida", () => {
    render(<SiNo legend={TEXTO} valor="no" onCambio={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "No" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Sí" })).not.toBeChecked();
  });

  it("al elegir informa el valor interno", () => {
    const onCambio = vi.fn();
    render(<SiNo legend={TEXTO} valor="" onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("radio", { name: "Sí" }));
    expect(onCambio).toHaveBeenCalledWith("si");
  });

  it("se maneja con flechas del teclado y mueve el foco", () => {
    const onCambio = vi.fn();
    render(<SiNo legend={TEXTO} valor="si" onCambio={onCambio} />);
    const si = screen.getByRole("radio", { name: "Sí" });
    si.focus();
    fireEvent.keyDown(si, { key: "ArrowRight" });
    expect(onCambio).toHaveBeenLastCalledWith("no");
    expect(screen.getByRole("radio", { name: "No" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("radio", { name: "No" }), { key: "ArrowLeft" });
    expect(onCambio).toHaveBeenLastCalledWith("si");
  });

  it("cada opción ocupa al menos 44 px de alto", () => {
    render(<SiNo legend={TEXTO} valor="" onCambio={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "Sí" }).closest("label")).toHaveClass("min-h-11");
    expect(screen.getByRole("radio", { name: "No" }).closest("label")).toHaveClass("min-h-11");
  });
});
