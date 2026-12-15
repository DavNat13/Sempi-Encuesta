// Cabeceras HTTP de seguridad (docs/08-seguridad.md, "Cabeceras").
// script-src lleva 'unsafe-inline': el App Router de Next.js inyecta scripts
// inline de arranque (hidratación). Usar nonce exigiría middleware y volver
// dinámicas todas las páginas; se acepta como compromiso documentado.

export type CabeceraHttp = { key: string; value: string };

const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://*.supabase.co",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const SECURITY_HEADERS: CabeceraHttp[] = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

export const PRIVATE_HEADERS: CabeceraHttp[] = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
];

const RUTAS_PRIVADAS = ["/admin", "/admin/:path*", "/api/:path*"];

export function headers(): { source: string; headers: CabeceraHttp[] }[] {
  return [
    { source: "/(.*)", headers: SECURITY_HEADERS },
    ...RUTAS_PRIVADAS.map((source) => ({ source, headers: PRIVATE_HEADERS })),
  ];
}
