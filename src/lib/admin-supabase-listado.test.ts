import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Cliente falso encadenable: registra cada llamada y resuelve con la respuesta preparada.
const { registro, respuesta, createClient } = vi.hoisted(() => {
  const registro: Array<{ metodo: string; args: unknown[] }> = [];
  const respuesta = { valor: { data: [] as unknown[], error: null as unknown, count: null as number | null } };
  const cadena: Record<string, unknown> = {};
  for (const metodo of ["from", "select", "order", "range", "eq"]) {
    cadena[metodo] = (...args: unknown[]) => {
      registro.push({ metodo, args });
      return cadena;
    };
  }
  cadena.then = (ok: (v: unknown) => unknown) => ok(respuesta.valor);
  const createClient = vi.fn(() => cadena);
  return { registro, respuesta, createClient };
});

vi.mock("@supabase/supabase-js", () => ({ createClient }));

async function cargarAlmacen() {
  vi.resetModules();
  const modulo = await import("./admin-supabase");
  return modulo.almacenAdminSupabase;
}

beforeEach(() => {
  process.env.SUPABASE_URL = "https://proyecto-de-prueba.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "llave-de-prueba";
  registro.length = 0;
  respuesta.valor = { data: [], error: null, count: null };
});

afterEach(() => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

describe("almacenAdminSupabase.listarEnvios", () => {
  it("pide solo las columnas del listado y el rango de la página", async () => {
    const almacen = await cargarAlmacen();
    await almacen.listarEnvios(undefined, 25, 49);

    const select = registro.find((r) => r.metodo === "select");
    expect(select?.args).toEqual(["id, code, section, created_at, audio_answers(id)"]);
    expect(registro.find((r) => r.metodo === "range")?.args).toEqual([25, 49]);
    expect(registro.some((r) => r.metodo === "eq")).toBe(false);
  });

  it("filtra por sección cuando se indica", async () => {
    const almacen = await cargarAlmacen();
    await almacen.listarEnvios("casados", 0, 24);

    expect(registro.find((r) => r.metodo === "eq")?.args).toEqual(["section", "casados"]);
  });

  it("devuelve filas con el número de audios y sin respuestas", async () => {
    respuesta.valor = {
      error: null,
      count: null,
      data: [
        {
          id: "7d2f0c1e-0000-4000-8000-000000000001",
          code: "SEM-001",
          section: "casados",
          created_at: "2026-12-01T10:00:00Z",
          audio_answers: [{ id: "a1" }, { id: "a2" }],
        },
      ],
    };
    const almacen = await cargarAlmacen();
    const filas = await almacen.listarEnvios(undefined, 0, 24);

    expect(filas).toEqual([
      {
        id: "7d2f0c1e-0000-4000-8000-000000000001",
        code: "SEM-001",
        section: "casados",
        created_at: "2026-12-01T10:00:00Z",
        audios: [{ id: "a1" }, { id: "a2" }],
      },
    ]);
    expect(filas[0]).not.toHaveProperty("answers");
    expect(filas[0]).not.toHaveProperty("audio_answers");
  });

  it("lanza un error genérico si la base falla", async () => {
    respuesta.valor = { data: null as unknown as unknown[], error: { message: "detalle interno" }, count: null };
    const almacen = await cargarAlmacen();

    await expect(almacen.listarEnvios(undefined, 0, 24)).rejects.toThrow("No se pudo listar los envíos.");
  });
});
