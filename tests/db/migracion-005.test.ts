import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Migración 005: RPC transaccional que guarda el envío y sus audios (docs/03, paso 4).
const RUTA = join(process.cwd(), "supabase/migrations/005_guardar_envio.sql");

const normalizar = (sql: string) =>
  sql
    .replace(/--.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const sql = existsSync(RUTA) ? normalizar(readFileSync(RUTA, "utf8")) : "";

describe("migración 005: guardar_envio", () => {
  it("existe el archivo 005_guardar_envio.sql", () => {
    expect(existsSync(RUTA)).toBe(true);
  });

  it("inserta el envío de forma idempotente por id", () => {
    expect(sql).toMatch(/on conflict \(id\) do nothing/);
  });

  it("inserta los audios en la misma función, con tipos explícitos", () => {
    expect(sql).toMatch(/insert into public\.audio_answers/);
    expect(sql).toMatch(/jsonb_to_recordset\(p_audios\)/);
  });

  it("no construye SQL dinámico en el cuerpo", () => {
    const cuerpo = /as \$\$(.*?)\$\$/.exec(sql)?.[1] ?? "";
    expect(cuerpo).not.toBe("");
    expect(cuerpo).not.toMatch(/\bexecute\b/);
    expect(cuerpo).not.toMatch(/\bformat\(/);
    expect(cuerpo).not.toMatch(/\|\|/);
  });

  it("solo la service role puede ejecutarla", () => {
    expect(sql).toMatch(/revoke execute on function public\.guardar_envio.*from public, anon, authenticated/);
    expect(sql).toMatch(/grant execute on function public\.guardar_envio.*to service_role/);
  });
});
