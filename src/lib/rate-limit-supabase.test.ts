import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, createClient } = vi.hoisted(() => {
  const rpc = vi.fn();
  const createClient = vi.fn(() => ({ rpc }));
  return { rpc, createClient };
});

vi.mock("@supabase/supabase-js", () => ({ createClient }));

const CLAVE = "hash-de-prueba";
const INICIO = 1_800_000_000_000;
const EXPIRA = INICIO + 60_000;

async function cargarAdaptador() {
  vi.resetModules();
  const modulo = await import("./rate-limit-supabase");
  return modulo.almacenSupabase;
}

beforeEach(() => {
  process.env.SUPABASE_URL = "https://proyecto-de-prueba.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "llave-de-prueba";
  rpc.mockReset();
  createClient.mockClear();
});

afterEach(() => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

describe("almacenSupabase.incrementar", () => {
  it("devuelve el conteo cuando la RPC responde un entero", async () => {
    rpc.mockResolvedValue({ data: 3, error: null });
    const almacen = await cargarAdaptador();

    expect(await almacen.incrementar(CLAVE, INICIO, EXPIRA)).toBe(3);
    expect(rpc).toHaveBeenCalledWith("incrementar_limite", {
      p_key: CLAVE,
      p_window_start: new Date(INICIO).toISOString(),
      p_expires_at: new Date(EXPIRA).toISOString(),
    });
  });

  it.each([
    ["una cadena", "3"],
    ["nulo", null],
    ["un decimal", 2.5],
  ])("lanza un error en español si la RPC devuelve %s", async (_, valor) => {
    rpc.mockResolvedValue({ data: valor, error: null });
    const almacen = await cargarAdaptador();

    await expect(almacen.incrementar(CLAVE, INICIO, EXPIRA)).rejects.toThrow(
      /no es un entero válido/,
    );
  });

  it("crea un único cliente de Supabase aunque se llame varias veces", async () => {
    rpc.mockResolvedValue({ data: 1, error: null });
    const almacen = await cargarAdaptador();
    expect(createClient).not.toHaveBeenCalled();

    await almacen.incrementar(CLAVE, INICIO, EXPIRA);
    await almacen.incrementar(CLAVE, INICIO, EXPIRA);

    expect(createClient).toHaveBeenCalledTimes(1);
  });

  it("lanza un error en español si faltan las variables de Supabase", async () => {
    delete process.env.SUPABASE_URL;
    const almacen = await cargarAdaptador();

    await expect(almacen.incrementar(CLAVE, INICIO, EXPIRA)).rejects.toThrow(
      /SUPABASE_URL/,
    );
  });
});
