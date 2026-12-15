import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_TEST_URL;
const anon = process.env.SUPABASE_TEST_ANON_KEY;
// Opcional: solo para sembrar filas sentinela y comprobar que anon no las ve.
const servicio = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
const faltan = !url || !anon;

if (faltan) {
  console.warn(
    "acceso.test.ts omitido: defina SUPABASE_TEST_URL y SUPABASE_TEST_ANON_KEY " +
      "(proyecto Supabase de desarrollo, ver supabase/README.md).",
  );
} else if (!servicio) {
  console.warn(
    "acceso.test.ts: falta SUPABASE_TEST_SERVICE_ROLE_KEY; se omiten las pruebas con fila sentinela.",
  );
}

type ErrorApi = { code?: string; message?: string } | null;

// Rechazo por permisos o RLS: código 42501 o mensaje de permiso denegado.
const denegado = (e: ErrorApi) =>
  e !== null && (e.code === "42501" || /permission denied|row-level security|permiso/i.test(e.message ?? ""));

// Lectura sin filas: o bien denegada, o bien una lista vacía.
const sinFilas = (r: { data: unknown[] | null; error: ErrorApi }) =>
  r.error ? denegado(r.error) : (r.data ?? []).length === 0;

// Envío que cumple los checks de la migración 001 (sin datos personales).
const envioValido = (code: string) => ({
  code,
  section: "casados",
  consent_version: "prueba",
  consent_at: new Date().toISOString(),
  is_adult: true,
});

const audioValido = () => ({
  submission_id: randomUUID(),
  question_key: "p01",
  storage_path: `prueba/${randomUUID()}.webm`,
  mime: "audio/webm",
  duration_s: 10,
  size_bytes: 1000,
});

// Se omite hasta que exista el proyecto de desarrollo de Supabase.
describe.skipIf(faltan)("acceso anónimo a la base (proyecto de desarrollo)", () => {
  const anonCliente = () =>
    createClient(url as string, anon as string, { auth: { persistSession: false } });
  const servicioCliente = () =>
    createClient(url as string, servicio as string, { auth: { persistSession: false } });

  it("insert en submissions con envío válido es rechazado", async () => {
    const { error } = await anonCliente()
      .from("submissions")
      .insert(envioValido(`prueba-${randomUUID()}`));
    expect(denegado(error)).toBe(true);
  });

  it("insert en audio_answers con datos válidos es rechazado", async () => {
    const { error } = await anonCliente().from("audio_answers").insert(audioValido());
    expect(denegado(error)).toBe(true);
  });

  it.each(["submissions", "audio_answers"])("select en %s no devuelve filas", async (t) => {
    const r = await anonCliente().from(t).select("*").limit(10);
    expect(sinFilas(r)).toBe(true);
  });

  it("listar el bucket audios no muestra objetos", async () => {
    const { data, error } = await anonCliente().storage.from("audios").list("");
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });

  describe.skipIf(!servicio)("con fila sentinela (service role)", () => {
    const code = `sentinela-${randomUUID()}`;
    const nombre = `${code}.webm`;

    beforeAll(async () => {
      const admin = servicioCliente();
      const { error: e1 } = await admin.from("submissions").insert(envioValido(code));
      if (e1) throw new Error(`No se creó el envío sentinela: ${e1.message}`);
      const { error: e2 } = await admin.storage
        .from("audios")
        .upload(nombre, new Blob(["x"], { type: "audio/webm" }), { contentType: "audio/webm" });
      if (e2) throw new Error(`No se subió el audio sentinela: ${e2.message}`);
    });

    afterAll(async () => {
      const admin = servicioCliente();
      await admin.from("submissions").delete().eq("code", code);
      await admin.storage.from("audios").remove([nombre]);
    });

    it("anon no ve el envío sentinela", async () => {
      const r = await anonCliente().from("submissions").select("code").eq("code", code);
      expect(sinFilas(r)).toBe(true);
    });

    it("anon no lista el audio sentinela", async () => {
      const { data, error } = await anonCliente().storage.from("audios").list("");
      expect(error !== null || !(data ?? []).some((o) => o.name === nombre)).toBe(true);
    });
  });
});
