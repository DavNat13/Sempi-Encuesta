import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Migración 007: guardar_envio recibe p_age_range y lo guarda en submissions.age_range.
const RUTA = join(process.cwd(), "supabase/migrations/007_guardar_edad.sql");

const normalizar = (sql: string) =>
  sql
    .replace(/--.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const sql = existsSync(RUTA) ? normalizar(readFileSync(RUTA, "utf8")) : "";

describe("migración 007: guardar edad", () => {
  it("existe el archivo 007_guardar_edad.sql", () => {
    expect(existsSync(RUTA)).toBe(true);
  });

  it("añade el parámetro p_age_range con valor por defecto null", () => {
    expect(sql).toMatch(/p_audios jsonb, p_age_range text default null\s*\)/);
  });

  it("inserta age_range en submissions con el valor recibido", () => {
    expect(sql).toMatch(/insert into public\.submissions \(.*\bage_range\b\s*\)/);
    expect(sql).toMatch(/p_satisfaction, p_has_stationery, p_age_range\s*\)/);
  });

  it("elimina la firma anterior antes de crear la nueva", () => {
    const quitar = sql.indexOf("drop function if exists public.guardar_envio(");
    const crear = sql.indexOf("create or replace function public.guardar_envio(");
    expect(quitar).toBeGreaterThanOrEqual(0);
    expect(quitar).toBeLessThan(crear);
  });

  it("mantiene la seguridad: invoker, search_path vacío y sin SQL dinámico", () => {
    expect(sql).toMatch(/security invoker/);
    expect(sql).toMatch(/set search_path = ''/);
    const cuerpo = /as \$\$(.*?)\$\$/.exec(sql)?.[1] ?? "";
    expect(cuerpo).not.toMatch(/\bexecute\b/);
    expect(cuerpo).not.toMatch(/\|\|/);
  });

  it("solo la service role puede ejecutarla, con la nueva firma", () => {
    expect(sql).toMatch(/revoke execute on function public\.guardar_envio.*jsonb, text \) from public, anon, authenticated/);
    expect(sql).toMatch(/grant execute on function public\.guardar_envio.*jsonb, text \) to service_role/);
  });
});
