// Cookie de administración, cabeceras HTTP y CSP con el middleware real (docs/08, S-05, S-14, S-20).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { construirCsp, generarNonce } from "@/config/csp";
import { headers } from "@/config/headers";
import { cookieAdmin, createAdminSession } from "@/lib/admin-session";
import { metadata as metaAdmin } from "@/app/admin/page";
import { metadata as metaDetalle } from "@/app/admin/[id]/page";
import { metadata as metaEstadisticas } from "@/app/admin/estadisticas/page";
import { middleware } from "@/middleware";
import { usarEntornoDePrueba } from "./comun.test-helper";

usarEntornoDePrueba();

describe("cookie de administración", () => {
  it("es httpOnly, Secure, SameSite=Strict, de ruta / y dura 8 horas", () => {
    const cabecera = cookieAdmin(createAdminSession());
    for (const atributo of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/", "Max-Age=28800"]) {
      expect(cabecera).toContain(atributo);
    }
  });

  it("al cerrar sesión expira al instante", () => {
    expect(cookieAdmin("", true)).toContain("Max-Age=0");
  });
});

describe("cabeceras HTTP", () => {
  const reglas = headers();
  const cabeceras = (fuente: string) => reglas.find((r) => r.source === fuente)?.headers ?? [];
  const valor = (lista: { key: string; value: string }[], clave: string) =>
    lista.find((h) => h.key === clave)?.value;

  it("globales: HSTS, nosniff, DENY y Referrer-Policy", () => {
    const globales = cabeceras("/(.*)");
    expect(valor(globales, "Strict-Transport-Security")).toMatch(/max-age=\d+; includeSubDomains/);
    expect(valor(globales, "X-Content-Type-Options")).toBe("nosniff");
    expect(valor(globales, "X-Frame-Options")).toBe("DENY");
    expect(valor(globales, "Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  it.each(["/admin", "/admin/:path*", "/api/:path*"])("%s es noindex y sin caché", (fuente) => {
    expect(valor(cabeceras(fuente), "X-Robots-Tag")).toBe("noindex, nofollow");
    expect(valor(cabeceras(fuente), "Cache-Control")).toBe("no-store");
  });

  it("las páginas de /admin declaran robots noindex en sus metadatos", () => {
    for (const meta of [metaAdmin, metaDetalle, metaEstadisticas]) {
      expect(meta.robots).toMatchObject({ index: false });
    }
  });
});

describe("política de contenido (CSP) generada", () => {
  // La CSP la aplica src/middleware.ts con un nonce por petición (no va en headers(), ver next-config.test).
  const csp = construirCsp({ nonce: generarNonce(), supabaseOrigen: "https://proyecto.supabase.co" });
  const directiva = (nombre: string) =>
    csp
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${nombre} `)) ?? "";

  it("script-src no admite unsafe-inline ni unsafe-eval, y usa nonce", () => {
    const scripts = directiva("script-src");
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toContain("'unsafe-eval'");
    expect(scripts).toMatch(/'nonce-[^']+'/);
  });

  it("bloquea enmarcado y acciones fuera del sitio", () => {
    expect(directiva("frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directiva("base-uri")).toBe("base-uri 'self'");
    expect(directiva("form-action")).toBe("form-action 'self'");
  });

  it("connect-src no lleva comodines", () => {
    expect(directiva("connect-src")).not.toMatch(/\*/);
  });
});

describe("middleware real (src/middleware.ts)", () => {
  const original = process.env.SUPABASE_URL;
  beforeEach(() => {
    process.env.SUPABASE_URL = "https://proyecto.supabase.co";
  });
  afterEach(() => {
    if (original === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = original;
  });

  it("responde con CSP que lleva nonce y no admite unsafe-inline en script-src", () => {
    const res = middleware(new NextRequest("http://localhost/admin"));
    const csp = res.headers.get("Content-Security-Policy") ?? "";
    const scripts = csp.split(";").map((s) => s.trim()).find((s) => s.startsWith("script-src ")) ?? "";
    expect(scripts).toMatch(/'nonce-[^']+'/);
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toContain("'unsafe-eval'");
  });

  it("cada petición recibe un nonce distinto", () => {
    const nonce = (res: Response) =>
      /'nonce-([^']+)'/.exec(res.headers.get("Content-Security-Policy") ?? "")?.[1];
    const a = nonce(middleware(new NextRequest("http://localhost/")));
    const b = nonce(middleware(new NextRequest("http://localhost/")));
    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
  });
});
