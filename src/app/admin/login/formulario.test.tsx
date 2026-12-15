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

  it("sin clave pública deshabilita el formulario y avisa en español, sin saltarse el captcha", () => {
    render(<FormularioLoginAdmin siteKey="" />);
    expect(screen.getByRole("button", { name: "Entrar" })).toBeDisabled();
    expect(screen.getByLabelText("Contraseña")).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "La verificación anti bots no está configurada. Avisa a la administración.",
    );
  });

  it("envía el token de Turnstile (cf-turnstile-response) como turnstileToken", async () => {
    const fetchSimulado = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "No pudimos verificar que eres una persona." }), { status: 403 }),
    );
    const { container } = render(<FormularioLoginAdmin siteKey="k" />);
    const campoToken = document.createElement("input");
    campoToken.type = "hidden";
    campoToken.name = "cf-turnstile-response";
    campoToken.value = "token-de-prueba";
    container.querySelector(".cf-turnstile")?.appendChild(campoToken);
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByRole("alert");
    const cuerpo = JSON.parse(String(fetchSimulado.mock.calls[0]?.[1]?.body));
    expect(cuerpo).toEqual({ password: "x", turnstileToken: "token-de-prueba" });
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
