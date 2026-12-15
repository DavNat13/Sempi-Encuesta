import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import PaginaSeguridad from "./seguridad/page";

const FUENTE = readFileSync(join(process.cwd(), "docs/08-seguridad.md"), "utf8").toLowerCase();

// Cada afirmación pública debe figurar en la página y tener respaldo en docs/08-seguridad.md.
const AFIRMACIONES = [
  { publica: "HTTPS", respaldo: "strict-transport-security" },
  { publica: "HSTS", respaldo: "strict-transport-security" },
  { publica: "Cloudflare Turnstile", respaldo: "cloudflare turnstile" },
  { publica: "honeypot", respaldo: "honeypot" },
  { publica: "tiempo mínimo", respaldo: "tiempo mínimo" },
  { publica: "límite de envíos por IP", respaldo: "límite por ip" },
  { publica: "dos factores", respaldo: "2fa" },
  { publica: "almacenamiento privado", respaldo: "bucket privado" },
  { publica: "npm audit", respaldo: "npm audit" },
  { publica: "npm audit", respaldo: "npm audit" },
];

describe("/seguridad frente a docs/08-seguridad.md", () => {
  afterEach(() => cleanup());

  it.each(AFIRMACIONES)("'$publica' figura en la página y tiene respaldo en docs/08", ({ publica, respaldo }) => {
    render(<PaginaSeguridad />);
    expect(document.body.textContent?.toLowerCase()).toContain(publica.toLowerCase());
    expect(FUENTE).toContain(respaldo);
  });
});
