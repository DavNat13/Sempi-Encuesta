import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Los módulos con la service role deben declarar server-only para no llegar nunca al bundle del cliente.
describe("módulos con service role", () => {
  it.each(["admin-supabase.ts", "audio-storage.ts"])("%s importa server-only", (archivo) => {
    const codigo = readFileSync(new URL(archivo, import.meta.url), "utf8");
    expect(codigo).toMatch(/^import "server-only";/m);
  });
});
