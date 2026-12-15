import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Migración 006: consultas parametrizadas de estadísticas (docs/02 RF-19/RF-20, docs/08 S-21).
const RUTA = join(process.cwd(), "supabase/migrations/006_estadisticas.sql");
const FUNCIONES = [
  "stats_envios_filtrados",
  "stats_resumen",
  "stats_edad",
  "stats_piezas",
  "stats_satisfaccion",
  "stats_diario",
];

const normalizar = (sql: string) =>
  sql
    .replace(/--.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const sql = existsSync(RUTA) ? normalizar(readFileSync(RUTA, "utf8")) : "";

// Cuerpo de una función: lo que hay entre "as $$" y el "$$" de cierre.
const cuerpo = (nombre: string) => {
  const inicio = sql.indexOf(`function public.${nombre}(`);
  if (inicio < 0) return "";
  const desde = sql.indexOf("as $$", inicio);
  const hasta = sql.indexOf("$$;", desde + 5);
  return desde < 0 || hasta < 0 ? "" : sql.slice(desde + 5, hasta);
};

describe("migración 006: consultas de estadísticas", () => {
  it("existe el archivo 006_estadisticas.sql", () => {
    expect(existsSync(RUTA)).toBe(true);
  });

  it.each(FUNCIONES)("%s existe con parámetros tipados", (nombre) => {
    expect(sql).toMatch(
      new RegExp(
        `create or replace function public\\.${nombre}\\(\\s*p_section text, p_from date, p_to date, p_age text\\s*\\)`,
      ),
    );
  });

  it.each(FUNCIONES)("%s fija search_path vacío", (nombre) => {
    expect(cuerpo(nombre)).not.toBe("");
    expect(sql).toMatch(new RegExp(`function public\\.${nombre}\\(.*?set search_path = ''`));
  });

  it.each(FUNCIONES)("%s no usa SQL dinámico ni concatenación", (nombre) => {
    const c = cuerpo(nombre);
    expect(c).not.toMatch(/\bexecute\b/);
    expect(c).not.toMatch(/\bformat\(/);
    expect(c).not.toMatch(/\|\|/);
    expect(c).not.toMatch(/\bquote_/);
  });

  it.each(FUNCIONES)("%s usa nombres completos del esquema público", (nombre) => {
    const c = cuerpo(nombre);
    expect(c).toMatch(/\bfrom public\.[a-z_]+/);
    expect(c).not.toMatch(/\b(from|join)\s+(submissions|audio_answers)\b/);
  });

  it("define exactamente las funciones previstas", () => {
    expect(sql.match(/create or replace function/g)).toHaveLength(FUNCIONES.length);
  });

  it.each(FUNCIONES)("%s revoca ejecución a public, anon y authenticated", (nombre) => {
    expect(sql).toMatch(
      new RegExp(`revoke execute on function public\\.${nombre}\\([^;]*?\\) from public, anon, authenticated`),
    );
  });

  it.each(FUNCIONES)("%s concede ejecución solo a service_role", (nombre) => {
    expect(sql).toMatch(
      new RegExp(`grant execute on function public\\.${nombre}\\([^;]*?\\) to service_role`),
    );
  });

  it("no concede ejecución a anon ni a authenticated en ninguna parte", () => {
    expect(sql).not.toMatch(/grant execute on function[^;]*to (anon|authenticated|public)/);
  });
});
