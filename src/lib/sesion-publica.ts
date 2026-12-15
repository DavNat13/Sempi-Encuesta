// Estado público de la encuesta que vive solo en la pestaña (sessionStorage):
// el consentimiento aceptado en la portada y el código de envío para la página
// de gracias. No contiene datos personales ni se envía a ningún servidor.
import type { Almacen } from "./draft";

export const VERSION_CONSENTIMIENTO = "consent-v0.1";
const CLAVE_CONSENTIMIENTO = "sempi-consentimiento";
const CLAVE_CODIGO = "sempi-codigo-envio";
const CLAVE_SESION = "sempi-sesion-envio";

// Sin almacenamiento disponible (SSR o navegador que lo bloquea) no se guarda nada.
function resolverAlmacen(almacen?: Almacen): Almacen | null {
  if (almacen) return almacen;
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

// Devuelve true si se guardó. Solo se llama al marcar ambas casillas de la portada.
export function guardarConsentimiento(almacen?: Almacen): boolean {
  const destino = resolverAlmacen(almacen);
  if (!destino) return false;
  try {
    destino.setItem(CLAVE_CONSENTIMIENTO, JSON.stringify({ version: VERSION_CONSENTIMIENTO, aceptado: true }));
    return true;
  } catch {
    return false;
  }
}

export function tieneConsentimiento(almacen?: Almacen): boolean {
  const destino = resolverAlmacen(almacen);
  if (!destino) return false;
  try {
    const crudo = destino.getItem(CLAVE_CONSENTIMIENTO);
    if (crudo === null) return false;
    const datos = JSON.parse(crudo) as { version?: unknown; aceptado?: unknown };
    return datos.version === VERSION_CONSENTIMIENTO && datos.aceptado === true;
  } catch {
    return false;
  }
}

export function guardarCodigoEnvio(codigo: string, almacen?: Almacen): void {
  const destino = resolverAlmacen(almacen);
  try {
    destino?.setItem(CLAVE_CODIGO, codigo);
  } catch {
    // Sin acción: la página de gracias mostrará que no hay código disponible.
  }
}

// Marca de sesión de envío (docs/legal/politica-de-cookies.md): solo en la pestaña.
export function guardarSesionEnvio(sessionToken: string, almacen?: Almacen): void {
  const destino = resolverAlmacen(almacen);
  try {
    destino?.setItem(CLAVE_SESION, sessionToken);
  } catch {
    // Sin acción: el envío pedirá una sesión nueva más adelante.
  }
}

export function leerCodigoEnvio(almacen?: Almacen): string | null {
  const destino = resolverAlmacen(almacen);
  if (!destino) return null;
  try {
    return destino.getItem(CLAVE_CODIGO);
  } catch {
    return null;
  }
}
