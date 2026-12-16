// Acceso sin sesión a /admin, /api/admin y audios firmados (docs/08, S-05, S-06, S-14).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signSessionToken } from "@/lib/session";
import PaginaAdmin from "@/app/admin/page";
import PaginaDetalle from "@/app/admin/[id]/page";
import PaginaEstadisticas from "@/app/admin/estadisticas/page";
import { GET as audio } from "@/app/api/admin/audio/route";
import { GET as exportar } from "@/app/api/admin/export/route";
import { POST as borrar } from "@/app/api/admin/delete/route";
import { ID, mensaje, pedidoGet, usarEntornoDePrueba } from "./comun.test-helper";

// La cookie de la prueba la fija cada caso; "sempi_admin" es el nombre de ADMIN_COOKIE.
const cookieSimulada = vi.hoisted(() => ({ valor: undefined as string | undefined }));

// Almacén admin falso: cualquier método lanza. Si el guard de sesión se rompe, la prueba falla
// en vez de tocar Supabase (sin red ni base de datos en pruebas).
vi.mock("@/lib/admin-supabase", () => {
  const prohibido = new Proxy(
    {},
    {
      get: () => () => {
        throw new Error("Prueba de acceso: el almacén admin real no debe usarse sin sesión.");
      },
    },
  );
  return { almacenAdminSupabase: prohibido };
});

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
