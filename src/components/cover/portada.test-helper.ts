// Sustituto de window.turnstile para las pruebas de la portada: guarda las opciones de render
// para simular que el widget devuelve un token, expira o falla. No es el script real de Cloudflare.
import { act } from "@testing-library/react";
import { vi } from "vitest";
import type { ApiTurnstile, OpcionesRender, VentanaTurnstile } from "@/lib/turnstile-cliente";

export type TurnstileFalso = {
  render: ReturnType<typeof vi.fn>;
  reset: ReturnType<typeof vi.fn>;
  remove: ReturnType<typeof vi.fn>;
  verificar: (token: string) => void;
  expirar: () => void;
};

export function instalarTurnstileFalso(): TurnstileFalso {
  let ultimas: OpcionesRender | undefined;
  const api = {
    render: vi.fn((_contenedor: HTMLElement, opciones: OpcionesRender) => {
      ultimas = opciones;
      return "widget-1";
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  (window as VentanaTurnstile).turnstile = api as unknown as ApiTurnstile;
  return {
    ...api,
    verificar: (token) => act(() => ultimas?.callback(token)),
    expirar: () => act(() => ultimas?.["expired-callback"]()),
  };
}

export function desinstalarTurnstileFalso(): void {
  delete (window as VentanaTurnstile).turnstile;
}
