// Politica de seguridad de contenido (CSP) con nonce por peticion.
// La genera src/middleware.ts; no va en headers() para no duplicarla.
// Sin 'unsafe-inline' en script-src: los scripts inline de Next llevan el nonce.

export type OpcionesCsp = { nonce: string; supabaseOrigen: string | null };

// Cloudflare Turnstile: solo el script y el iframe de Turnstile, en la portada de la encuesta y en el acceso de administración.
const TURNSTILE_ORIGEN = "https://challenges.cloudflare.com";

export function generarNonce(): string {
  return btoa(crypto.randomUUID());
}

// Solo el origen (esquema, host y puerto) del proyecto Supabase, leido de SUPABASE_URL.
export function origenSupabase(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const origen = new URL(url).origin;
    return origen === "null" ? null : origen;
  } catch {
    return null;
  }
}

export function construirCsp({ nonce, supabaseOrigen }: OpcionesCsp): string {
  const supabase = supabaseOrigen ? [supabaseOrigen] : [];
  return [
    "default-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    // 'unsafe-inline' en estilos: React y Next escriben atributos style en el HTML
    // del servidor (hidratacion). Solo afecta a estilos, no a scripts.
    "style-src 'self' 'unsafe-inline'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${TURNSTILE_ORIGEN}`,
    `frame-src ${TURNSTILE_ORIGEN}`,
    ["connect-src 'self'", ...supabase].join(" "),
    ["media-src 'self' blob:", ...supabase].join(" "),
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}
