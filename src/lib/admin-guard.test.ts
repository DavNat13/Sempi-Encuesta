import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { ADMIN_COOKIE, createAdminSession } from "./admin-session";

const redirigir = vi.fn((destino: string) => {
  throw new Error(`NEXT_REDIRECT:${destino}`);
});
const cookiesMock = vi.fn();

vi.mock("next/navigation", () => ({ redirect: (d: string) => redirigir(d) }));
vi.mock("next/headers", () => ({ cookies: () => cookiesMock() }));

import { requireAdmin, autorizarAdminApi } from "./admin-guard";

const original = process.env.SESSION_SECRET;

beforeEach(() => {
  process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
  redirigir.mockClear();
});

afterEach(() => {
  if (original === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = original;
});

describe("requireAdmin (páginas /admin/*)", () => {
  it("redirige a /admin/login sin cookie", async () => {
    cookiesMock.mockResolvedValue({ get: () => undefined });
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
  });

  it("redirige con una cookie inválida", async () => {
    cookiesMock.mockResolvedValue({ get: () => ({ value: "falso.token" }) });
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
  });

  it("no lanza con una sesión válida", async () => {
    const token = createAdminSession(Date.now());
    cookiesMock.mockResolvedValue({
      get: (n: string) => (n === ADMIN_COOKIE ? { value: token } : undefined),
    });
    await expect(requireAdmin()).resolves.toBeUndefined();
  });
});

describe("autorizarAdminApi (/api/admin/*)", () => {
  it("responde 401 sin sesión, con no-store", () => {
    const res = autorizarAdminApi(new Request("http://localhost/api/admin/x"));
    expect(res).not.toBeNull();
    expect(res?.status).toBe(401);
    expect(res?.headers.get("Cache-Control")).toBe("no-store");
  });

  it("devuelve null con una cookie válida en la cabecera", () => {
    const token = createAdminSession(Date.now());
    const res = autorizarAdminApi(
      new Request("http://localhost/api/admin/x", {
        headers: { cookie: `${ADMIN_COOKIE}=${token}` },
      }),
    );
    expect(res).toBeNull();
  });
});
