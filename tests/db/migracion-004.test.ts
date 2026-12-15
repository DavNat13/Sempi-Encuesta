import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Migración 004: función atómica del límite de peticiones (rate_limits).
const RUTA = join(process.cwd(), "supabase/migrations/004_rate_limit.sql");

// Quita comentarios "--", colapsa espacios y pasa a minúsculas.
const normalizar = (sql: string) =>
  sql
    .replace(/--.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const sql = existsSync(RUTA) ? normalizar(readFileSync(RUTA, "utf8")) : "";

describe("migración 004: incrementar_limite", () => {
  it("existe el archivo 004_rate_limit.sql", () => {
    expect(existsSync(RUTA)).toBe(true);
  });

  it("define la función con los tres parámetros nombrados", () => {
    expect(sql).toMatch(
      /create or replace function public\.incrementar_limite\( p_key text, p_window_start timestamptz, p_expires_at timestamptz \)/,
    );
  });

  it("hace upsert atómico y devuelve el conteo resultante", () => {
    expect(sql).toMatch(
      /on conflict \(key, window_start\) do update set count = rate_limits\.count \+ 1 returning count/,
    );
  });

  it("usa solo parámetros: el cuerpo no tiene SQL dinámico ni concatenación", () => {
    const cuerpo = /as \$\$(.*?)\$\$/.exec(sql)?.[1] ?? "";
    expect(cuerpo).not.toBe("");
    expect(cuerpo).not.toMatch(/\bexecute\b/);
    expect(cuerpo).not.toMatch(/\|\|/);
    expect(cuerpo).not.toMatch(/\bformat\(/);
  });

  it("revoca la ejecución a public, anon y authenticated", () => {
    expect(sql).toMatch(
      /revoke execute on function public\.incrementar_limite\(text, timestamptz, timestamptz\) from public, anon, authenticated/,
    );
  });

  it("concede la ejecución solo a service_role", () => {
    expect(sql).toMatch(
      /grant execute on function public\.incrementar_limite\(text, timestamptz, timestamptz\) to service_role/,
    );
  });

  it("no crea políticas de seguridad", () => {
    expect(sql).not.toMatch(/\bcreate policy\b/);
  });
});
