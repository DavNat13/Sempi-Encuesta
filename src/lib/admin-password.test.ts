import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { hashAdminPassword, verifyAdminPassword } from "./admin-password";

const CLAVE = "clave-de-prueba-muy-larga-para-admin-2026";
const original = process.env.ADMIN_PASSWORD_HASH;

beforeEach(async () => {
  process.env.ADMIN_PASSWORD_HASH = await hashAdminPassword(CLAVE);
});

afterEach(() => {
  if (original === undefined) delete process.env.ADMIN_PASSWORD_HASH;
  else process.env.ADMIN_PASSWORD_HASH = original;
});

describe("hashAdminPassword", () => {
  it("no guarda la clave en claro y usa un formato scrypt con sal", async () => {
    const hash = await hashAdminPassword(CLAVE);
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash).not.toContain(CLAVE);
    expect(await hashAdminPassword(CLAVE)).not.toBe(hash);
  });
});

describe("verifyAdminPassword", () => {
  it("acepta la contraseña correcta", async () => {
    expect(await verifyAdminPassword(CLAVE)).toBe(true);
  });

  it("rechaza una contraseña incorrecta", async () => {
    expect(await verifyAdminPassword("clave-incorrecta-de-prueba-xx")).toBe(false);
  });

  it("rechaza una contraseña de distinta longitud sin error", async () => {
    expect(await verifyAdminPassword("corta")).toBe(false);
    expect(await verifyAdminPassword("")).toBe(false);
  });

  it("lanza un error claro si falta ADMIN_PASSWORD_HASH (fail closed)", async () => {
    delete process.env.ADMIN_PASSWORD_HASH;
    await expect(verifyAdminPassword(CLAVE)).rejects.toThrow(/ADMIN_PASSWORD_HASH/);
  });

  it("lanza un error si el hash almacenado está mal formado", async () => {
    process.env.ADMIN_PASSWORD_HASH = "scrypt$no-valido";
    await expect(verifyAdminPassword(CLAVE)).rejects.toThrow(/ADMIN_PASSWORD_HASH/);
  });
});
