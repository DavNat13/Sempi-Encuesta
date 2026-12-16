import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tieneConsentimiento } from "@/lib/sesion-publica";
import { Portada } from "./Portada";
import { desinstalarTurnstileFalso, instalarTurnstileFalso, type TurnstileFalso } from "./portada.test-helper";

const empujar = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: empujar }) }));
vi.mock("next/script", () => ({ default: () => null }));

let turnstile: TurnstileFalso;

afterEach(() => {
  cleanup();
  desinstalarTurnstileFalso();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
beforeEach(() => {
  empujar.mockClear();
  sessionStorage.clear();
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "clave-publica-prueba");
  turnstile = instalarTurnstileFalso();
});

const BOTON_CASADOS = () => screen.getByRole("button", { name: "¡Ya nos casamos!" });
const BOTON_CASARSE = () => screen.getByRole("button", { name: "¡Nos vamos a casar!" });
const CASILLA_ACEPTO = () => screen.getByRole("checkbox", { name: /Acepto participar/ });
const CASILLA_EDAD = () => screen.getByRole("checkbox", { name: "Soy mayor de 18 años." });

describe("Portada", () => {
  it("muestra el título y el texto de presentación", () => {
    render(<Portada />);
    expect(screen.getByRole("heading", { level: 1, name: "¡Hola! Gracias por estar aquí." })).toBeInTheDocument();
    expect(screen.getByText(/Santo Tomás/)).toBeInTheDocument();
  });

  it("empieza con las dos casillas sin marcar", () => {
    render(<Portada />);
    expect(CASILLA_ACEPTO()).not.toBeChecked();
    expect(CASILLA_EDAD()).not.toBeChecked();
  });

  it("los dos botones de sección están deshabilitados sin ambas casillas, con una explicación", () => {
    render(<Portada />);
    expect(BOTON_CASADOS()).toBeDisabled();
    expect(BOTON_CASARSE()).toBeDisabled();
    expect(screen.getByText(/marca las dos casillas de arriba/)).toBeInTheDocument();
  });

  it("marcar solo una casilla no habilita los botones", () => {
    render(<Portada />);
    fireEvent.click(CASILLA_ACEPTO());
    expect(BOTON_CASARSE()).toBeDisabled();
  });

  it("con ambas casillas y el token del widget, los botones se habilitan y la explicación desaparece", () => {
    render(<Portada />);
    turnstile.verificar("token-1");
    fireEvent.click(CASILLA_ACEPTO());
    fireEvent.click(CASILLA_EDAD());
    expect(BOTON_CASADOS()).toBeEnabled();
    expect(BOTON_CASARSE()).toBeEnabled();
    expect(screen.queryByText(/marca las dos casillas de arriba/)).not.toBeInTheDocument();
  });

  it("elegir una sección guarda el consentimiento y lleva a su encuesta", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ sessionToken: "sesion-1", submissionId: "id-1" }), { status: 200 }),
    );
    render(<Portada />);
    turnstile.verificar("token-1");
    fireEvent.click(CASILLA_ACEPTO());
    fireEvent.click(CASILLA_EDAD());
    fireEvent.click(BOTON_CASARSE());
    await waitFor(() => expect(empujar).toHaveBeenCalledWith("/encuesta/por_casarse"));
    expect(tieneConsentimiento()).toBe(true);
  });

  it("los botones tienen los colores de marca: fucsia con texto marino y azul con texto blanco", () => {
    render(<Portada />);
    expect(BOTON_CASADOS().className).toContain("bg-fucsia");
    expect(BOTON_CASADOS().className).toContain("text-marino");
    expect(BOTON_CASARSE().className).toContain("bg-azul");
    expect(BOTON_CASARSE().className).toContain("text-papel");
  });

  it("muestra la nota de retiro con el correo de contacto visible", () => {
    render(<Portada />);
    expect(screen.getByText(/Puedes retirar tu consentimiento cuando quieras escribiendo a katasandovalgarrido@gmail\.com/)).toBeInTheDocument();
  });

  it("enlaza la política de privacidad y los términos", () => {
    render(<Portada />);
    const privacidad = screen.getAllByRole("link", { name: "Política de privacidad" });
    const terminos = screen.getAllByRole("link", { name: "Términos y condiciones" });
    expect(privacidad.length).toBeGreaterThan(0);
    for (const enlace of privacidad) expect(enlace).toHaveAttribute("href", "/privacidad");
    for (const enlace of terminos) expect(enlace).toHaveAttribute("href", "/terminos");
  });
});
