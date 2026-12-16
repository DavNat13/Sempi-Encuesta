import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FilaEnvio } from "./submit-store";

const { rpc, createClient } = vi.hoisted(() => {
  const rpc = vi.fn();
  const createClient = vi.fn(() => ({ rpc }));
  return { rpc, createClient };
});

vi.mock("@supabase/supabase-js", () => ({ createClient }));

const FILA: FilaEnvio = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  code: "AB23CD45",
  section: "casados",
  consentVersion: "v1",
  consentAt: new Date(1_800_000_000_000),
  answers: { p02: "25-34" },
  pieces: ["Menú"],
  satisfaction: 4,
  hasStationery: null,
  ageRange: "25-34",
  audios: [],
};

async function cargarAdaptador() {
  vi.resetModules();
  const modulo = await import("./submit-supabase");
  return modulo.almacenEnviosSupabase;
}

beforeEach(() => {
  process.env.SUPABASE_URL = "https://proyecto-de-prueba.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "llave-de-prueba";
  rpc.mockReset();
  rpc.mockResolvedValue({ data: "AB23CD45", error: null });
  createClient.mockClear();
});

afterEach(() => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

describe("almacenEnviosSupabase.guardarEnvio", () => {
  it("envía p_age_range con el rango ya convertido", async () => {
    const almacen = await cargarAdaptador();
    await almacen.guardarEnvio(FILA);
    expect(rpc).toHaveBeenCalledWith(
      "guardar_envio",
      expect.objectContaining({ p_age_range: "25-34" }),
    );
  });

  it("envía p_age_range nulo cuando no se escribió la edad", async () => {
    const almacen = await cargarAdaptador();
    await almacen.guardarEnvio({ ...FILA, ageRange: null });
    expect(rpc.mock.calls[0]?.[1]).toHaveProperty("p_age_range", null);
  });
});
