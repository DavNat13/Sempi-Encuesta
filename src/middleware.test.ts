// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

const URL_SUPABASE = "https://abcdefgh.supabase.co";
const original = process.env.SUPABASE_URL;

afterEach(() => {
  process.env.SUPABASE_URL = original;
});

describe("middleware de CSP", () => {
  it("pone en la respuesta una CSP con el nonce de la petición", () => {
    process.env.SUPABASE_URL = URL_SUPABASE;
    const respuesta = middleware(new NextRequest("http://localhost/"));
    const csp = respuesta.headers.get("content-security-policy") ?? "";
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce).toBeTruthy();
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(csp).toContain(`connect-src 'self' ${URL_SUPABASE}`);
  });

  it("genera un nonce distinto en cada petición", () => {
    process.env.SUPABASE_URL = URL_SUPABASE;
    const a = middleware(new NextRequest("http://localhost/")).headers.get("content-security-policy");
    const b = middleware(new NextRequest("http://localhost/")).headers.get("content-security-policy");
    expect(a).not.toBe(b);
  });
});
