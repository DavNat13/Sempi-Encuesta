import { beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile";
import { POST, dynamic } from "./route";

// Cableado de produccion sin red: Turnstile y el almacen se simulan.
vi.mock("@/lib/turnstile", () => ({
  verifyTurnstile: vi.fn(async () => false),
}));
vi.mock("@/lib/rate-limit-supabase", () => ({
  almacenSupabase: { incrementar: async () => 1 },
}));

beforeEach(() => {
  process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
  process.env.RATE_LIMIT_SALT = "sal-de-prueba-largo-0123456789";
  vi.mocked(verifyTurnstile).mockClear();
});

describe("POST /api/session (cableado de produccion)", () => {
  it("exporta modo dinamico y responde sin cache, sin llamar a Cloudflare real", async () => {
    expect(dynamic).toBe("force-dynamic");
    const res = await POST(
      new Request("http://localhost/api/session", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
        body: JSON.stringify({ turnstileToken: "t", consentVersion: "1", isAdult: true }),
      }),
    );
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.status).toBe(403);
    expect(verifyTurnstile).toHaveBeenCalledTimes(1);
  });
});
