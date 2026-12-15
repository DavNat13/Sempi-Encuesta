import { describe, expect, it } from "vitest";
import robots from "@/app/robots";

describe("robots.txt", () => {
  it("bloquea /admin y /api y permite el resto", () => {
    const reglas = robots();
    const general = Array.isArray(reglas.rules) ? reglas.rules[0] : reglas.rules;
    expect(general.disallow).toEqual(expect.arrayContaining(["/admin", "/api"]));
    expect(general.allow).toBe("/");
  });
});
