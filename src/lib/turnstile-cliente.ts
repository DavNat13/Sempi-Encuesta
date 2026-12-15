// Tipos y constantes del widget de Cloudflare Turnstile en el navegador (API explícita del script api.js).
// Se usa en la portada de la encuesta y en el acceso de administración (S-16, docs/08-seguridad.md).
export const SCRIPT_TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/api.js";

export type OpcionesRender = {
  sitekey: string;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

export type ApiTurnstile = {
  render: (contenedor: HTMLElement, opciones: OpcionesRender) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};

export type VentanaTurnstile = Window & { turnstile?: ApiTurnstile };
