// Cabeceras HTTP de seguridad (docs/08-seguridad.md, "Cabeceras").
// La CSP con nonce no va aqui: la genera src/middleware.ts (ver src/config/csp.ts).

export type CabeceraHttp = { key: string; value: string };

export const SECURITY_HEADERS: CabeceraHttp[] = [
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
