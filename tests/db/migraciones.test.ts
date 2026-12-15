import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Por defecto, las migraciones reales. La prueba de mutación usa SEMPI_SQL_DIR.
const carpeta = process.env.SEMPI_SQL_DIR ?? join(process.cwd(), "supabase/migrations");
const F1 = "001_tablas.sql";
const F2 = "002_rls_y_permisos.sql";
const F3 = "003_buckets.sql";
const tablas = ["submissions", "audio_answers", "rate_limits"];

// Quita comentarios "--", colapsa espacios, pega paréntesis y pasa a minúsculas.
// Así una protección comentada deja de contar.
const normalizar = (sql: string) =>
  sql
    .replace(/--.*$/gm, "")
    .replace(/\s+/g, " ")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")")
    .trim()
    .toLowerCase();

// Sentencias completas, sin el ";" final.
const sentencias = (f: string) =>
  normalizar(readFileSync(join(carpeta, f), "utf8"))
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

// Verdadero si alguna sentencia completa casa con la expresión (usar ^ y $).
const hay = (f: string, re: RegExp) => sentencias(f).some((s) => re.test(s));

// Sentencia "create table" de una tabla; cadena vacía si no existe.
const creada = (t: string) =>
  sentencias(F1).find((s) => s.startsWith(`create table public.${t} (`)) ?? "";

const todoSql = () => [F1, F2, F3].flatMap(sentencias).join(" ; ");

describe("migración 001: tablas", () => {
  it.each(tablas)("crea la tabla %s", (t) => {
    expect(creada(t)).not.toBe("");
  });
  it("code es único", () => {
    expect(creada("submissions")).toMatch(/code text not null unique,/);
  });
  it("section solo admite casados y por_casarse", () => {
    expect(creada("submissions")).toMatch(
      /section text not null check \(section in \('casados', 'por_casarse'\)\),/,
    );
  });
  it("is_adult obligatorio y verdadero", () => {
    expect(creada("submissions")).toMatch(/is_adult boolean not null check \(is_adult\),/);
  });
  it("apodo de máximo 60 caracteres", () => {
    expect(creada("submissions")).toMatch(
      /nickname text null check \(nickname is null or char_length\(nickname\) <= 60\)/,
    );
  });
  it("rango de edad restringido a cuatro tramos", () => {
    expect(creada("submissions")).toMatch(
      /age_range text null check \(age_range is null or age_range in \('18-24', '25-34', '35-44', '45\+'\)\)/,
    );
  });
  it("satisfacción entre 1 y 5", () => {
    expect(creada("submissions")).toMatch(
      /satisfaction smallint null check \(satisfaction is null or satisfaction between 1 and 5\)/,
    );
  });
  it("duración entre 0 y 300 segundos", () => {
    expect(creada("audio_answers")).toMatch(
      /duration_s integer not null check \(duration_s between 0 and 300\)/,
    );
  });
  it("tamaño entre 1 byte y 10485760 bytes", () => {
    expect(creada("audio_answers")).toMatch(
      /size_bytes integer not null check \(size_bytes between 1 and 10485760\)/,
    );
  });
  it("mime de audio restringido a webm, mp4 y ogg", () => {
    expect(creada("audio_answers")).toMatch(
      /mime text not null check \(mime in \('audio\/webm', 'audio\/mp4', 'audio\/ogg'\)\)/,
    );
  });
  it("storage_path es único", () => {
    expect(creada("audio_answers")).toMatch(/storage_path text not null unique,/);
  });
  it("los audios se borran en cascada con su envío", () => {
    expect(creada("audio_answers")).toMatch(
      /submission_id uuid not null references public\.submissions \(id\) on delete cascade/,
    );
  });
  it("rate_limits tiene clave primaria compuesta", () => {
    expect(creada("rate_limits")).toMatch(/primary key \(key, window_start\)/);
  });
});

describe("migración 002: RLS y permisos", () => {
  it.each(tablas)("%s tiene ENABLE y FORCE row level security", (t) => {
    expect(hay(F2, new RegExp(`^alter table public\\.${t} enable row level security$`))).toBe(true);
    expect(hay(F2, new RegExp(`^alter table public\\.${t} force row level security$`))).toBe(true);
  });
  it.each(tablas)("%s revoca todo a anon, authenticated y public", (t) => {
    expect(
      hay(F2, new RegExp(`^revoke all on table public\\.${t} from anon, authenticated, public$`)),
    ).toBe(true);
  });
  it("revoca secuencias y funciones del esquema público", () => {
    expect(hay(F2, /^revoke all on all sequences in schema public from anon, authenticated$/)).toBe(true);
    expect(hay(F2, /^revoke all on all functions in schema public from anon, authenticated$/)).toBe(true);
  });
  it("revoca privilegios por defecto de tablas, secuencias y funciones", () => {
    for (const objeto of ["tables", "sequences", "functions"]) {
      expect(
        hay(
          F2,
          new RegExp(
            `^alter default privileges in schema public revoke all on ${objeto} from anon, authenticated$`,
          ),
        ),
      ).toBe(true);
    }
  });
  it("no existe ninguna política en ningún archivo", () => {
    expect(todoSql()).not.toMatch(/\bcreate policy\b/);
  });
});

describe("migración 003: bucket privado", () => {
  it("inserta el bucket audios como privado, 10 MB y tres mimes", () => {
    expect(
      hay(
        F3,
        /^insert into storage\.buckets \(id, name, public, file_size_limit, allowed_mime_types\) values \('audios', 'audios', false, 10485760, array\['audio\/webm', 'audio\/mp4', 'audio\/ogg'\]\)/,
      ),
    ).toBe(true);
  });
  it("si el bucket ya existe, lo deja privado con el mismo límite y mimes", () => {
    expect(
      hay(
        F3,
        /on conflict \(id\) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array\['audio\/webm', 'audio\/mp4', 'audio\/ogg'\]$/,
      ),
    ).toBe(true);
  });
});
