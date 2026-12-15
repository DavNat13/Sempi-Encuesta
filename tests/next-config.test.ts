// @vitest-environment node
import { describe, expect, it } from "vitest";
import config from "../next.config";

describe("next.config.ts", () => {
  it("exporta headers() con reglas para /(.*), /admin y /api", async () => {
    expect(typeof config.headers).toBe("function");
    const reglas = (await config.headers?.()) ?? [];
    const fuentes = reglas.map((r) => r.source);
    expect(fuentes).toEqual(
      expect.arrayContaining(["/(.*)", "/admin", "/admin/:path*", "/api/:path*"]),
    );
  });

  it("no duplica la CSP en headers(); la pone el middleware", async () => {
    const reglas = (await config.headers?.()) ?? [];
    const claves = reglas.flatMap((r) => r.headers.map((h) => h.key));
    expect(claves).not.toContain("Content-Security-Policy");
  });
});
