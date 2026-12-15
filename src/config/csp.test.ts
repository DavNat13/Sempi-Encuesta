import { describe, expect, it } from "vitest";
import { construirCsp, generarNonce, origenSupabase } from "@/config/csp";

const SUPABASE = "https://abcdefgh.supabase.co";
const TURNSTILE = "https://challenges.cloudflare.com";

function directiva(csp: string, nombre: string): string {
  return csp.split(";").map((d) => d.trim()).find((d) => d.startsWith(`${nombre} `)) ?? "";
}

describe("construirCsp", () => {
  const csp = construirCsp({ nonce: "NONCE123", supabaseOrigen: SUPABASE });

  it("script-src usa nonce y strict-dynamic, sin unsafe-inline", () => {
    const script = directiva(csp, "script-src");
    expect(script).toBe(
      `script-src 'self' 'nonce-NONCE123' 'strict-dynamic' ${TURNSTILE}`,
    );
    expect(script).not.toContain("unsafe-inline");
    expect(script).not.toContain("unsafe-eval");
  });

  it("media-src incluye blob: y el origen de Supabase", () => {
    expect(directiva(csp, "media-src")).toBe(`media-src 'self' blob: ${SUPABASE}`);
  });

  it("connect-src solo incluye el origen de Supabase, sin comodín", () => {
    expect(directiva(csp, "connect-src")).toBe(`connect-src 'self' ${SUPABASE}`);
    expect(csp).not.toContain("*");
  });

  it("sin origen de Supabase no usa comodín ni host ajeno", () => {
    const sinSupabase = construirCsp({ nonce: "N", supabaseOrigen: null });
    expect(directiva(sinSupabase, "connect-src")).toBe("connect-src 'self'");
    expect(directiva(sinSupabase, "media-src")).toBe("media-src 'self' blob:");
    expect(sinSupabase).not.toContain("*");
  });

  it("mantiene las directivas de marco, base y formularios", () => {
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("default-src 'self'");
  });

  it("img-src no permite data:", () => {
    expect(directiva(csp, "img-src")).toBe("img-src 'self'");
  });

  it("script-src y frame-src permiten solo el origen de Cloudflare Turnstile", () => {
    expect(directiva(csp, "script-src")).toBe(
      `script-src 'self' 'nonce-NONCE123' 'strict-dynamic' ${TURNSTILE}`,
    );
    expect(directiva(csp, "frame-src")).toBe(`frame-src ${TURNSTILE}`);
  });

  it("Turnstile no añade orígenes a connect-src, media-src, img-src ni style-src", () => {
    expect(directiva(csp, "connect-src")).not.toContain(TURNSTILE);
    expect(directiva(csp, "media-src")).not.toContain(TURNSTILE);
    expect(directiva(csp, "img-src")).not.toContain(TURNSTILE);
    expect(directiva(csp, "style-src")).toBe("style-src 'self' 'unsafe-inline'");
    expect(directiva(csp, "default-src")).toBe("default-src 'self'");
  });

  it("Turnstile aparece solo en script-src y frame-src", () => {
    const apariciones = csp.split(";").filter((d) => d.includes(TURNSTILE));
    expect(apariciones.map((d) => d.trim().split(" ")[0])).toEqual(["script-src", "frame-src"]);
  });
});

describe("origenSupabase", () => {
  it("devuelve el origen de una URL https válida", () => {
    expect(origenSupabase(`${SUPABASE}/rest/v1/`)).toBe(SUPABASE);
  });

  it("devuelve null si falta o no es una URL válida", () => {
    expect(origenSupabase(undefined)).toBeNull();
    expect(origenSupabase("")).toBeNull();
    expect(origenSupabase("no-es-url")).toBeNull();
  });
});

describe("generarNonce", () => {
  it("genera valores distintos y en base64", () => {
    const a = generarNonce();
    const b = generarNonce();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9+/=]+$/);
  });
});
