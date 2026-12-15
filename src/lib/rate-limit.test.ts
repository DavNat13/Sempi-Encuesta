import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, hashIp } from "./rate-limit";
import { crearAlmacenMemoria } from "./rate-limit-store.test-helper";

const SAL_PRUEBA = "sal-de-prueba-largo-0123456789";
const IP = "198.51.100.42";
const INICIO = Date.parse("2026-12-15T10:00:00Z");

const salOriginal = process.env.RATE_LIMIT_SALT;

beforeEach(() => {
  process.env.RATE_LIMIT_SALT = SAL_PRUEBA;
  vi.useFakeTimers();
  vi.setSystemTime(INICIO);
});

afterEach(() => {
  vi.useRealTimers();
  if (salOriginal === undefined) delete process.env.RATE_LIMIT_SALT;
  else process.env.RATE_LIMIT_SALT = salOriginal;
});

describe("hashIp", () => {
  it("es estable para la misma IP", () => {
    expect(hashIp(IP)).toBe(hashIp(IP));
  });

  it("no contiene la IP completa en claro, ni sin puntos", () => {
    expect(hashIp(IP)).not.toContain(IP);
    expect(hashIp(IP)).not.toContain(IP.replace(/\./g, ""));
  });

  it("devuelve un HMAC-SHA256 en hexadecimal de 64 caracteres", () => {
    expect(hashIp(IP)).toMatch(/^[0-9a-f]{64}$/);
  });

  it("cambia si cambia la sal", () => {
    const con = hashIp(IP);
    process.env.RATE_LIMIT_SALT = "otra-sal-completamente-distinta-999";
    expect(hashIp(IP)).not.toBe(con);
  });

  it("distingue IP distintas", () => {
    expect(hashIp(IP)).not.toBe(hashIp("198.51.100.43"));
  });

  it("lanza un error en español si falta RATE_LIMIT_SALT", () => {
    delete process.env.RATE_LIMIT_SALT;
    expect(() => hashIp(IP)).toThrow(/RATE_LIMIT_SALT/);
  });
});

describe("checkRateLimit", () => {
  it("bloquea la petición limit + 1 dentro de la ventana", async () => {
    const almacen = crearAlmacenMemoria();
    const limite = 3;

    for (let i = 0; i < limite; i++) {
      const r = await checkRateLimit("ip:x", limite, 60, almacen);
      expect(r.allowed).toBe(true);
    }
    const bloqueada = await checkRateLimit("ip:x", limite, 60, almacen);
    expect(bloqueada.allowed).toBe(false);
  });

  it("libera la clave al pasar la ventana", async () => {
    const almacen = crearAlmacenMemoria();

    await checkRateLimit("ip:y", 1, 60, almacen);
    expect((await checkRateLimit("ip:y", 1, 60, almacen)).allowed).toBe(false);

    vi.setSystemTime(INICIO + 61_000);
    expect((await checkRateLimit("ip:y", 1, 60, almacen)).allowed).toBe(true);
  });

  it("cuenta cada clave por separado", async () => {
    const almacen = crearAlmacenMemoria();

    await checkRateLimit("ip:a", 1, 60, almacen);
    expect((await checkRateLimit("ip:a", 1, 60, almacen)).allowed).toBe(false);
    expect((await checkRateLimit("ip:b", 1, 60, almacen)).allowed).toBe(true);
  });

  it("elimina filas vencidas del almacen", async () => {
    const almacen = crearAlmacenMemoria();

    await checkRateLimit("ip:z", 5, 60, almacen);
    expect(almacen.tamano()).toBe(1);

    vi.setSystemTime(INICIO + 120_000);
    await checkRateLimit("ip:otra", 5, 60, almacen);
    expect(almacen.tamano()).toBe(1);
  });
});
