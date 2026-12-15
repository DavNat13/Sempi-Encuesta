import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Inicio from "./page";

describe("página de inicio", () => {
  it("muestra el título y el contenedor principal", () => {
    render(<Inicio />);
    expect(screen.getByRole("heading", { name: "Encuesta SEMPI" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });
});
