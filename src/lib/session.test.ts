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

  it("un token con la firma alterada devuelve null", () => {
    const token = signSessionToken(ID, EMITIDO);
    const ultimo = token.slice(-1);
    const cambiado = ultimo === "A" ? "B" : "A";
    const alterado = token.slice(0, -1) + cambiado;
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
});
