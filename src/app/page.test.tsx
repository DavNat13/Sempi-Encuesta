import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Inicio from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("página de inicio", () => {
  it("muestra la portada con su contenedor principal", () => {
    render(<Inicio />);
    expect(screen.getByRole("heading", { level: 1, name: "¡Hola! Gracias por estar aquí." })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });
});
