import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ReproductorGrabacion } from "./ReproductorGrabacion";

afterEach(cleanup);

function marcador() {
  return screen.getByText(/\d\d:\d\d \/ \d\d:\d\d/).textContent;
}

describe("ReproductorGrabacion · saltos", () => {
  it("Adelantar 5 segundos avanza 5 s y se limita al total", () => {
    render(<ReproductorGrabacion url="blob:x" segundos={6} />);
    fireEvent.click(screen.getByRole("button", { name: "Adelantar 5 segundos" }));
    expect(marcador()).toBe("00:05 / 00:06");
    fireEvent.click(screen.getByRole("button", { name: "Adelantar 5 segundos" }));
    expect(marcador()).toBe("00:06 / 00:06");
  });

  it("Retroceder 5 segundos baja 5 s y se detiene en cero", () => {
    render(<ReproductorGrabacion url="blob:x" segundos={6} />);
    fireEvent.click(screen.getByRole("button", { name: "Adelantar 5 segundos" }));
    fireEvent.click(screen.getByRole("button", { name: "Retroceder 5 segundos" }));
    expect(marcador()).toBe("00:00 / 00:06");
    fireEvent.click(screen.getByRole("button", { name: "Retroceder 5 segundos" }));
    expect(marcador()).toBe("00:00 / 00:06");
  });

  it("expone la barra de posición con el total medido", () => {
    render(<ReproductorGrabacion url="blob:x" segundos={6} />);
    const barra = screen.getByRole("slider", { name: "Posición del audio" });
    expect(barra.getAttribute("max")).toBe("6");
    fireEvent.change(barra, { target: { value: "2" } });
    expect(marcador()).toBe("00:02 / 00:06");
  });
});
