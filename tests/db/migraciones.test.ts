import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const leer = (f: string) =>
  readFileSync(join(process.cwd(), "supabase/migrations", f), "utf8");

const tablas = ["submissions", "audio_answers", "rate_limits"];
const sql001 = () => leer("001_tablas.sql");
const sql002 = () => leer("002_rls_y_permisos.sql");
const sql003 = () => leer("003_buckets.sql");
const todo = () => sql001() + sql002() + sql003();

describe("migración 001: tablas", () => {
  it("crea las tres tablas", () => {
    for (const t of tablas) {
      expect(sql001()).toMatch(new RegExp(`create table public\\.${t}\\b`, "i"));
    }
  });
  it("code es único", () => {
    expect(sql001()).toMatch(/code\s+text\s+not null\s+unique/i);
  });
  it("satisfaction entre 1 y 5", () => {
    expect(sql001()).toMatch(/satisfaction\s+between\s+1\s+and\s+5/i);
  });
  it("duración entre 0 y 300", () => {
    expect(sql001()).toMatch(/duration_s\s+between\s+0\s+and\s+300/i);
  });
  it("tamaño tope 10485760", () => {
    expect(sql001()).toMatch(/size_bytes\s+between\s+1\s+and\s+10485760/i);
  });
  it("is_adult obligatorio y verdadero", () => {
    expect(sql001()).toMatch(/is_adult\s+boolean\s+not null\s+check\s*\(\s*is_adult\s*\)/i);
  });
  it("FK con ON DELETE CASCADE", () => {
    expect(sql001()).toMatch(
      /submission_id\s+uuid\s+not null\s+references\s+public\.submissions\s*\(id\)\s+on delete cascade/i,
    );
  });
  it("sección, rango de edad y mimes restringidos", () => {
    expect(sql001()).toMatch(/section\s+in\s*\('casados',\s*'por_casarse'\)/i);
    expect(sql001()).toMatch(/'18-24',\s*'25-34',\s*'35-44',\s*'45\+'/);
    expect(sql001()).toMatch(/'audio\/webm',\s*'audio\/mp4',\s*'audio\/ogg'/);
  });
});

describe("migración 002: RLS y permisos", () => {
  it.each(tablas)("%s tiene ENABLE y FORCE row level security", (t) => {
    expect(sql002()).toMatch(
      new RegExp(`alter table public\\.${t}\\s+enable row level security`, "i"),
    );
    expect(sql002()).toMatch(
      new RegExp(`alter table public\\.${t}\\s+force row level security`, "i"),
    );
  });
  it.each(tablas)("%s revoca todo a anon y authenticated", (t) => {
    expect(sql002()).toMatch(
      new RegExp(`revoke all on table public\\.${t}\\s+from[^;]*\\banon\\b[^;]*\\bauthenticated\\b`, "i"),
    );
  });
  it("revoca secuencias, funciones y privilegios por defecto", () => {
    expect(sql002()).toMatch(/revoke all on all sequences in schema public from anon, authenticated/i);
    expect(sql002()).toMatch(/revoke all on all functions in schema public from anon, authenticated/i);
    expect(sql002()).toMatch(
      /alter default privileges in schema public\s+revoke all on tables from anon, authenticated/i,
    );
  });
  it("no existe ninguna política en ningún archivo", () => {
    expect(todo()).not.toMatch(/create\s+policy/i);
  });
});

describe("migración 003: bucket privado", () => {
  it("bucket audios privado, 10 MB y tres mimes", () => {
    const s = sql003();
    expect(s).toMatch(/'audios'/);
    expect(s).toMatch(/\bfalse\b/i);
    expect(s).not.toMatch(/\btrue\b\s*,\s*10485760/i);
    expect(s).toMatch(/10485760/);
    expect(s).toMatch(/array\['audio\/webm',\s*'audio\/mp4',\s*'audio\/ogg'\]/i);
    expect(s).toMatch(/on conflict \(id\) do update/i);
  });
  it("public=false en la inserción", () => {
    expect(sql003()).toMatch(/values\s*\(\s*'audios',\s*'audios',\s*false,\s*10485760/i);
  });
});
