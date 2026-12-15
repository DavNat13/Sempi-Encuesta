import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env.SUPABASE_TEST_URL;
const anon = process.env.SUPABASE_TEST_ANON_KEY;
const faltan = !url || !anon;

if (faltan) {
  console.warn(
    "acceso.test.ts omitido: defina SUPABASE_TEST_URL y SUPABASE_TEST_ANON_KEY " +
      "(proyecto Supabase de desarrollo, ver supabase/README.md).",
  );
}

// Se omite hasta que exista el proyecto de desarrollo de Supabase.
describe.skipIf(faltan)("acceso anónimo a la base (proyecto de desarrollo)", () => {
  const cliente = () =>
    createClient(url as string, anon as string, { auth: { persistSession: false } });

  it.each(["submissions", "audio_answers"])("select en %s no devuelve datos", async (t) => {
    const { data, error } = await cliente().from(t).select("*").limit(1);
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });

  it.each(["submissions", "audio_answers"])("insert en %s es rechazado", async (t) => {
    const { error } = await cliente().from(t).insert({});
    expect(error).not.toBeNull();
  });

  it("listar el bucket audios falla o no muestra nada", async () => {
    const { data, error } = await cliente().storage.from("audios").list("");
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });
});
