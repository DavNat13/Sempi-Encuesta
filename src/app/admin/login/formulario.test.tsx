import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormularioLoginAdmin } from "./formulario";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("FormularioLoginAdmin", () => {
  it("muestra el campo de contraseña y el contenedor de Turnstile con la clave pública", () => {
    const { container } = render(<FormularioLoginAdmin siteKey="clave-publica-prueba" />);
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "password");
    expect(container.querySelector(".cf-turnstile")).toHaveAttribute("data-sitekey", "clave-publica-prueba");
  });

  it("muestra el mensaje del servidor cuando la clave es incorrecta", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Contraseña incorrecta." }), { status: 401 }),
    );
    render(<FormularioLoginAdmin siteKey="k" />);
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Contraseña incorrecta.");
    await waitFor(() => expect(screen.getByRole("button", { name: "Entrar" })).not.toBeDisabled());
  });
});
