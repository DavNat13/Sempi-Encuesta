import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Portada } from "./Portada";
import { desinstalarTurnstileFalso, instalarTurnstileFalso, type TurnstileFalso } from "./portada.test-helper";

const empujar = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: empujar }) }));
vi.mock("next/script", () => ({ default: () => null }));

const CLAVE = "clave-publica-prueba";
const BOTON_CASARSE = () => screen.getByRole("button", { name: "¡Nos vamos a casar!" });
const CASILLA_ACEPTO = () => screen.getByRole("checkbox", { name: /Acepto participar/ });
const CASILLA_EDAD = () => screen.getByRole("checkbox", { name: "Soy mayor de 18 años." });

let turnstile: TurnstileFalso;

beforeEach(() => {
  empujar.mockClear();
  sessionStorage.clear();
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", CLAVE);
  turnstile = instalarTurnstileFalso();
});

afterEach(() => {
  cleanup();
  desinstalarTurnstileFalso();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function marcarAmbas() {
  fireEvent.click(CASILLA_ACEPTO());
  fireEvent.click(CASILLA_EDAD());
}

describe("Portada con Cloudflare Turnstile", () => {
  it("monta el widget con la clave pública de NEXT_PUBLIC_TURNSTILE_SITE_KEY", () => {
    render(<Portada />);
    expect(turnstile.render).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ sitekey: CLAVE }));
  });

  it("sin clave muestra el aviso en español, no monta el widget y deja los botones deshabilitados", () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    render(<Portada />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "La verificación anti bots no está configurada. Avisa a la administración.",
    );
    marcarAmbas();
    expect(BOTON_CASARSE()).toBeDisabled();
    expect(turnstile.render).not.toHaveBeenCalled();
  });

  it("con ambas casillas pero sin token del widget, los botones siguen deshabilitados", () => {
    render(<Portada />);
    marcarAmbas();
    expect(BOTON_CASARSE()).toBeDisabled();
  });

  it("un token del widget sin ambas casillas no habilita los botones", () => {
    render(<Portada />);
    turnstile.verificar("token-1");
    fireEvent.click(CASILLA_ACEPTO());
    expect(BOTON_CASARSE()).toBeDisabled();
  });

  it("con ambas casillas y el token, los botones se habilitan", () => {
    render(<Portada />);
    turnstile.verificar("token-1");
    marcarAmbas();
    expect(BOTON_CASARSE()).toBeEnabled();
  });

  it("si el token expira, los botones vuelven a deshabilitarse", () => {
    render(<Portada />);
    turnstile.verificar("token-1");
    marcarAmbas();
    turnstile.expirar();
    expect(BOTON_CASARSE()).toBeDisabled();
  });

  it("elegir una sección envía el token a POST /api/session y solo entonces avanza", async () => {
    const fetchSimulado = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ sessionToken: "sesion-1", submissionId: "id-1" }), { status: 200 }),
    );
    render(<Portada />);
    turnstile.verificar("token-1");
    marcarAmbas();
    fireEvent.click(BOTON_CASARSE());
    await waitFor(() => expect(empujar).toHaveBeenCalledWith("/encuesta/por_casarse"));
    const cuerpo = JSON.parse(String(fetchSimulado.mock.calls[0]?.[1]?.body));
    expect(cuerpo).toMatchObject({ turnstileToken: "token-1", isAdult: true });
  });

  it("si el servidor rechaza el token, no avanza, muestra el error y reinicia el widget", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "No pudimos verificar que eres una persona. Recarga e intenta de nuevo." }), { status: 403 }),
    );
    render(<Portada />);
    turnstile.verificar("token-1");
    marcarAmbas();
    fireEvent.click(BOTON_CASARSE());
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos verificar que eres una persona.");
    expect(empujar).not.toHaveBeenCalled();
    expect(turnstile.reset).toHaveBeenCalledWith("widget-1");
    expect(BOTON_CASARSE()).toBeDisabled();
  });
});
