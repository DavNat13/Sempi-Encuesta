// Acceso sin sesión a /admin, /api/admin y audios firmados; cookie y cabeceras (docs/08, S-05, S-06, S-14, S-20).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { construirCsp, generarNonce } from "@/config/csp";
import { headers } from "@/config/headers";
import { cookieAdmin, createAdminSession } from "@/lib/admin-session";
import { signSessionToken } from "@/lib/session";
import PaginaAdmin, { metadata as metaAdmin } from "@/app/admin/page";
import PaginaDetalle, { metadata as metaDetalle } from "@/app/admin/[id]/page";
import PaginaEstadisticas, { metadata as metaEstadisticas } from "@/app/admin/estadisticas/page";
import { GET as audio } from "@/app/api/admin/audio/route";
import { GET as exportar } from "@/app/api/admin/export/route";
import { POST as borrar } from "@/app/api/admin/delete/route";
import { ID, mensaje, pedidoGet, usarEntornoDePrueba } from "./comun.test-helper";

// La cookie de la prueba la fija cada caso; "sempi_admin" es el nombre de ADMIN_COOKIE.
const cookieSimulada = vi.hoisted(() => ({ valor: undefined as string | undefined }));

vi.mock("next/navigation", () => ({
  redirect: (destino: string) => {
    throw new Error(`NEXT_REDIRECT:${destino}`);
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) =>
      cookieSimulada.valor && nombre === "sempi_admin" ? { value: cookieSimulada.valor } : undefined,
  }),
}));

usarEntornoDePrueba();

const URL_AUDIO = `http://localhost/api/admin/audio?id=${ID}`;
const SIN_CAMPOS = { searchParams: Promise.resolve({}) };
const DESTINO = "NEXT_REDIRECT:/admin/login";
// Sesiones que no deben abrir /admin: ausente, firma falsa y un token de envío (otro propósito).
const COOKIES_INVALIDAS: [string, () => string | undefined][] = [
  ["ausente", () => undefined],
  ["firma falsa", () => "falso.token"],
  ["token de envío", () => signSessionToken(ID, Date.now())],
];

beforeEach(() => {
  cookieSimulada.valor = undefined;
});

describe("páginas /admin sin sesión redirigen a /admin/login", () => {
  it.each(COOKIES_INVALIDAS)("listado, detalle y estadísticas con cookie %s", async (_nombre, valor) => {
    cookieSimulada.valor = valor();
    await expect(PaginaAdmin(SIN_CAMPOS)).rejects.toThrow(DESTINO);
    await expect(PaginaDetalle({ params: Promise.resolve({ id: ID }) })).rejects.toThrow(DESTINO);
    await expect(PaginaEstadisticas(SIN_CAMPOS)).rejects.toThrow(DESTINO);
  });
});

describe("rutas /api/admin sin sesión responden 401", () => {
  it("audio firmado, exportación y borrado, con no-store", async () => {
    const respuestas = [
      await audio(pedidoGet(URL_AUDIO)),
      await exportar(pedidoGet("http://localhost/api/admin/export")),
      await borrar(new Request("http://localhost/api/admin/delete", { method: "POST" })),
    ];
    for (const res of respuestas) {
      expect(res.status).toBe(401);
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect(await mensaje(res)).toMatch(/iniciar sesión/);
    }
  });

  it("el audio firmado no se entrega con un token de envío en la cookie", async () => {
    const token = signSessionToken(ID, Date.now());
    const res = await audio(pedidoGet(URL_AUDIO, { cookie: `sempi_admin=${token}` }));
    expect(res.status).toBe(401);
    expect(res.headers.get("Location")).toBeNull();
  });

  it("con una firma falsa en la cookie tampoco hay datos", async () => {
    const res = await exportar(pedidoGet("http://localhost/api/admin/export", { cookie: "sempi_admin=falso.token" }));
    expect(res.status).toBe(401);
  });
});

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

describe("política de contenido (CSP)", () => {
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
