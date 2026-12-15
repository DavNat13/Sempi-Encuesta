// Politica de seguridad de contenido (CSP) con nonce por peticion.
// La genera src/middleware.ts; no va en headers() para no duplicarla.
// Sin 'unsafe-inline' en script-src: los scripts inline de Next llevan el nonce.

export type OpcionesCsp = { nonce: string; supabaseOrigen: string | null };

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
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    ["connect-src 'self'", ...supabase].join(" "),
    ["media-src 'self' blob:", ...supabase].join(" "),
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}
