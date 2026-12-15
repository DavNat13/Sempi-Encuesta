import { describe, expect, it } from "vitest";
import { headers, PRIVATE_HEADERS, SECURITY_HEADERS } from "@/config/headers";

function valor(lista: { key: string; value: string }[], clave: string): string | undefined {
  return lista.find((h) => h.key === clave)?.value;
}

describe("cabeceras de seguridad", () => {
  it("define cada cabecera requerida con su valor exacto", () => {
    expect(valor(SECURITY_HEADERS, "Content-Security-Policy")).toBe(
      "default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self' https://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    );
    expect(valor(SECURITY_HEADERS, "Strict-Transport-Security")).toBe(
      "max-age=63072000; includeSubDomains; preload",
    );
    expect(valor(SECURITY_HEADERS, "X-Content-Type-Options")).toBe("nosniff");
    expect(valor(SECURITY_HEADERS, "Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(valor(SECURITY_HEADERS, "Permissions-Policy")).toBe(
      "microphone=(self), camera=(), geolocation=()",
    );
    expect(valor(SECURITY_HEADERS, "X-Frame-Options")).toBe("DENY");
  });

  it("aplica las cabeceras de seguridad a todas las rutas", () => {
    const regla = headers().find((r) => r.source === "/(.*)");
    expect(regla?.headers).toEqual(SECURITY_HEADERS);
  });

  it("marca /admin y /api como no indexables y sin caché", () => {
    expect(valor(PRIVATE_HEADERS, "X-Robots-Tag")).toBe("noindex, nofollow");
    expect(valor(PRIVATE_HEADERS, "Cache-Control")).toBe("no-store");

    const fuentes = headers()
      .filter((r) => r.headers === PRIVATE_HEADERS)
      .map((r) => r.source);
    expect(fuentes).toEqual(expect.arrayContaining(["/admin", "/admin/:path*", "/api/:path*"]));
  });
});
