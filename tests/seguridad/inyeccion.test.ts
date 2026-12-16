// Cargas de inyección en la sesión pública y en el envío (docs/08, S-09, S-15). Sin red ni base de datos.
import { describe, expect, it, vi } from "vitest";
import { crearManejadorSesion, LIMITE_POR_IP } from "@/app/api/session/manejador";
import { crearManejadorEnvio } from "@/app/api/submit/manejador";
import type { AlmacenLimite } from "@/lib/rate-limit-store";
import {
  AHORA_ENVIO,
  BASE,
  CARGAS,
  IP,
  URL_SESION,
  almacenEnviosConAudio,
  cuerpoEnvio,
  mensaje,
  pedidoEnvio,
  pedidoJson,
  usarEntornoDePrueba,
} from "./comun.test-helper";

const CABECERA_IP = { "x-forwarded-for": IP };

usarEntornoDePrueba();

function almacenEspia(): AlmacenLimite & { claves: string[] } {
  const claves: string[] = [];
  return {
    claves,
    async incrementar(clave) {
      claves.push(clave);
      return 1;
    },
  };
}

describe("inyección en POST /api/session", () => {
  it.each(CARGAS)("turnstileToken con %s: 403 controlado y la clave del límite no lleva la carga", async (carga) => {
    const almacen = almacenEspia();
    const verificar = vi.fn<(token: string) => Promise<boolean>>(async () => false);
    const handler = crearManejadorSesion({ almacen, verificarTurnstile: verificar, limite: LIMITE_POR_IP });
    const res = await handler(pedidoJson(URL_SESION, { turnstileToken: carga, consentVersion: "1", isAdult: true }, CABECERA_IP));
    expect(res.status).toBe(403);
    expect(verificar).toHaveBeenCalledWith(carga);
    expect(almacen.claves.some((c) => c.includes(carga))).toBe(false);
    expect(await mensaje(res)).toMatch(/persona/);
  });

  // Hallazgo: consentVersion acepta texto libre de hasta 32 caracteres. No se fija un formato
  // (v1, 1, etc.) hasta que Katalina decida qué versiones usa; por eso la prueba solo exige
  // que la respuesta sea menor que 500 y que no repita la carga. La sesión no guarda ni consulta
  // este valor, así que no hay ruta de inyección hoy.
  it.each(CARGAS)("consentVersion con %s: nunca 500 ni eco de la carga en la respuesta", async (carga) => {
    const handler = crearManejadorSesion({
      almacen: almacenEspia(),
      verificarTurnstile: async () => true,
      limite: LIMITE_POR_IP,
    });
    const res = await handler(pedidoJson(URL_SESION, { turnstileToken: "t", consentVersion: carga, isAdult: true }, CABECERA_IP));
    expect(res.status).toBeLessThan(500);
    const cuerpo = await res.text();
    expect(cuerpo).not.toContain(carga);
    expect(cuerpo).not.toMatch(/sql|syntax|postgres|stack/i);
  });
});

describe("inyección en POST /api/submit", () => {
  const manejador = (almacen = almacenEnviosConAudio()) =>
    crearManejadorEnvio({ almacen, ahora: () => AHORA_ENVIO });

  it.each(CARGAS)("respuesta con %s se guarda como dato, sin 500 y sin interpretarse", async (carga) => {
    const almacen = almacenEnviosConAudio();
    const res = await manejador(almacen)(pedidoEnvio(cuerpoEnvio({ answers: { [BASE]: carga } })));
    expect(res.status).toBe(200);
    expect(almacen.filas[0].answers[BASE]).toBe(carga);
  });

  it.each(CARGAS)("clave de respuesta %s: 400 en español y nada se guarda", async (carga) => {
    const almacen = almacenEnviosConAudio();
    const res = await manejador(almacen)(pedidoEnvio(cuerpoEnvio({ answers: { [carga]: "x" } })));
    expect(res.status).toBe(400);
    expect(await mensaje(res)).toMatch(/no válidos/);
    expect(almacen.filas).toHaveLength(0);
  });

  it.each(CARGAS)("pieza %s y satisfacción textual: 400 en español", async (carga) => {
    const almacen = almacenEnviosConAudio();
    const conPieza = await manejador(almacen)(pedidoEnvio(cuerpoEnvio({ pieces: [carga] })));
    const conSatisfaccion = await manejador(almacen)(pedidoEnvio(cuerpoEnvio({ satisfaction: carga })));
    expect(conPieza.status).toBe(400);
    expect(conSatisfaccion.status).toBe(400);
    expect(almacen.filas).toHaveLength(0);
  });
});
