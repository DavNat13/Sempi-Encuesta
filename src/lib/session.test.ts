import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  SESSION_TTL_MS,
  signSessionToken,
  verifySessionToken,
} from "./session";

const SECRET_PRUEBA = "secreto-de-prueba-largo-0123456789-abcdef";
const ID = "9b2f6c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b";
const OTRO_ID = "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f";
const EMITIDO = 1_800_000_000_000;

const secretoOriginal = process.env.SESSION_SECRET;

beforeEach(() => {
  process.env.SESSION_SECRET = SECRET_PRUEBA;
});

afterEach(() => {
  if (secretoOriginal === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = secretoOriginal;
});

// Firma un payload arbitrario con el secreto de prueba (token "válido" a la vista del HMAC).
function firmarCrudo(datos: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(datos), "utf8").toString(
    "base64url",
  );
  const firma = createHmac("sha256", SECRET_PRUEBA)
    .update(payload)
    .digest("base64url");
  return `${payload}.${firma}`;
}

describe("token de sesión firmado", () => {
  it("el TTL es de 4 horas", () => {
    expect(SESSION_TTL_MS).toBe(4 * 60 * 60 * 1000);
  });

  it("un token válido se verifica y devuelve id y emisión", () => {
    const token = signSessionToken(ID, EMITIDO);
    expect(verifySessionToken(token, EMITIDO + 1000)).toEqual({
      id: ID,
      issuedAt: EMITIDO,
    });
  });

  it("un token con el payload alterado devuelve null", () => {
    const [, firma] = signSessionToken(ID, EMITIDO).split(".");
    const [payloadOtro] = signSessionToken(OTRO_ID, EMITIDO).split(".");
    expect(verifySessionToken(`${payloadOtro}.${firma}`, EMITIDO)).toBeNull();
  });

  it("una firma alterada en un byte central devuelve null", () => {
    const [payload, firma] = signSessionToken(ID, EMITIDO).split(".");
    const bytes = Buffer.from(firma, "base64url");
    bytes[Math.floor(bytes.length / 2)] ^= 0x01;
    const alterado = `${payload}.${bytes.toString("base64url")}`;
    expect(verifySessionToken(alterado, EMITIDO)).toBeNull();
  });

  it("un token vencido (4 h + 1 s) devuelve null", () => {
    const token = signSessionToken(ID, EMITIDO);
    expect(
      verifySessionToken(token, EMITIDO + SESSION_TTL_MS + 1000),
    ).toBeNull();
  });

  it("un token justo en las 4 h sigue siendo válido", () => {
    const token = signSessionToken(ID, EMITIDO);
    expect(verifySessionToken(token, EMITIDO + SESSION_TTL_MS)).toEqual({
      id: ID,
      issuedAt: EMITIDO,
    });
  });

  it("un token firmado con otro secreto devuelve null", () => {
    const token = signSessionToken(ID, EMITIDO);
    process.env.SESSION_SECRET = "otro-secreto-distinto-0123456789-xyz";
    expect(verifySessionToken(token, EMITIDO)).toBeNull();
  });

  it("entradas mal formadas devuelven null", () => {
    expect(verifySessionToken("", EMITIDO)).toBeNull();
    expect(verifySessionToken("basura", EMITIDO)).toBeNull();
    expect(verifySessionToken("a.b.c", EMITIDO)).toBeNull();
  });

  it("sin SESSION_SECRET firmar y verificar lanzan un error en español", () => {
    const token = signSessionToken(ID, EMITIDO);
    delete process.env.SESSION_SECRET;
    expect(() => signSessionToken(ID, EMITIDO)).toThrow(/SESSION_SECRET/);
    expect(() => verifySessionToken(token, EMITIDO)).toThrow(/SESSION_SECRET/);
  });

  it("firmar rechaza un id que no es UUID v4", () => {
    expect(() => signSessionToken("no-es-uuid", EMITIDO)).toThrow(/UUID/);
    expect(() =>
      signSessionToken("9b2f6c1e-3a4d-1e5f-8a6b-7c8d9e0f1a2b", EMITIDO),
    ).toThrow(/UUID/);
  });

  it("verificar devuelve null si el id firmado no es UUID v4", () => {
    const token = firmarCrudo({
      id: "no-es-uuid",
      iat: EMITIDO,
      proposito: "envio",
    });
    expect(verifySessionToken(token, EMITIDO)).toBeNull();
  });

  it("un token con otro propósito se rechaza", () => {
    const token = firmarCrudo({ id: ID, iat: EMITIDO, proposito: "otro" });
    expect(verifySessionToken(token, EMITIDO)).toBeNull();
  });

  it("un token sin propósito se rechaza", () => {
    const token = firmarCrudo({ id: ID, iat: EMITIDO });
    expect(verifySessionToken(token, EMITIDO)).toBeNull();
  });

  it("un token de más de 512 caracteres se rechaza antes de firmar", () => {
    const token = firmarCrudo({
      id: ID,
      iat: EMITIDO,
      proposito: "envio",
      relleno: "x".repeat(600),
    });
    expect(token.length).toBeGreaterThan(512);
    expect(verifySessionToken(token, EMITIDO)).toBeNull();
  });
});
