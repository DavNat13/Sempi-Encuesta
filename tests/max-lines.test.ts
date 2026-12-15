// @vitest-environment node
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";

const script = join(process.cwd(), "scripts", "max-lines.mjs");
let dir = "";

function proyecto(lineas: number) {
  dir = mkdtempSync(join(tmpdir(), "sempi-ml-"));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "x.ts"), "const a = 1;\n".repeat(lineas));
}

function correr() {
  return spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
}

afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("scripts/max-lines.mjs", () => {
  it("falla con un archivo de 151 líneas", () => {
    proyecto(151);
    const r = correr();
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("151");
  });

  it("pasa con un archivo de 150 líneas", () => {
    proyecto(150);
    expect(correr().status).toBe(0);
  });
});
