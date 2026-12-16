// Abuso y spam: honeypot, límite por IP, tamaño, formato y número de audios (docs/08, S-01, S-03, S-18).
import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { LIMITE_POR_IP, crearManejadorSesion } from "@/app/api/session/manejador";
import { crearManejadorEnvio } from "@/app/api/submit/manejador";
import { crearManejadorSubida } from "@/app/api/upload-url/manejador";
import { crearAlmacenFalso } from "@/app/api/upload-url/almacen-audios.test-helper";
import { buildSubmissionSchema, LIMITES } from "@/lib/schema";
import { signSessionToken } from "@/lib/session";
import { crearAlmacenMemoria } from "@/lib/rate-limit-store.test-helper";
import {
  AHORA_ENVIO,
  BASE,
  ID,
  IP,
  URL_SESION,
  almacenEnviosConAudio,
  audioBase,
  cuerpoEnvio,
  mensaje,
  pedidoEnvio,
  pedidoJson,
  usarEntornoDePrueba,
} from "./comun.test-helper";

usarEntornoDePrueba();

const CABECERA_IP = { "x-forwarded-for": IP };
const ESQUEMA = buildSubmissionSchema("por_casarse");
const MAX_BYTES = LIMITES.audioBytesMax;

const mensajesDe = (r: { success: boolean; error?: { issues: { message: string }[] } }) =>
  r.success ? [] : (r.error?.issues.map((i) => i.message) ?? []);

const manejadorEnvio = (almacen = almacenEnviosConAudio()) =>
  crearManejadorEnvio({ almacen, ahora: () => AHORA_ENVIO });

const sesionPublica = (almacen = crearAlmacenMemoria()) =>
  crearManejadorSesion({ almacen, verificarTurnstile: async () => false, limite: LIMITE_POR_IP });

describe("honeypot", () => {
  it("un envío con el campo trampa lleno responde 400 y no guarda nada", async () => {
    const almacen = almacenEnviosConAudio();
    const espia = vi.spyOn(almacen, "guardarEnvio");
    const res = await manejadorEnvio(almacen)(pedidoEnvio(cuerpoEnvio({ website: "soy un bot" })));
    expect(res.status).toBe(400);
    expect(await mensaje(res)).toMatch(/no válidos/);
    expect(espia).not.toHaveBeenCalled();
  });

  it("una sesión con el campo trampa responde 400 (el esquema es estricto)", async () => {
    const res = await sesionPublica()(pedidoJson(URL_SESION, { turnstileToken: "t", consentVersion: "1", isAdult: true, website: "x" }, CABECERA_IP));
    expect(res.status).toBe(400);
  });
});

describe("límite de peticiones por IP", () => {
  it("tras el límite responde 429 en español; otra IP sigue con su cupo", async () => {
    const handler = sesionPublica();
    const cuerpo = { turnstileToken: "t", consentVersion: "1", isAdult: true };
    for (let i = 0; i < LIMITE_POR_IP; i++) {
      const res = await handler(pedidoJson(URL_SESION, cuerpo, CABECERA_IP));
      expect(res.status).not.toBe(429);
    }
    const bloqueada = await handler(pedidoJson(URL_SESION, cuerpo, CABECERA_IP));
    expect(bloqueada.status).toBe(429);
    expect(await mensaje(bloqueada)).toMatch(/demasiados intentos/);
    const otra = await handler(pedidoJson(URL_SESION, cuerpo, { "x-forwarded-for": "198.51.100.7" }));
    expect(otra.status).not.toBe(429);
  });
});

describe("tamaño del audio", () => {
  it("un audio de 10 MB + 1 byte se rechaza con mensaje en español", () => {
    const r = ESQUEMA.safeParse(cuerpoEnvio({ audios: [audioBase({ sizeBytes: MAX_BYTES + 1 })] }));
    expect(r.success).toBe(false);
    expect(mensajesDe(r)).toContain("El audio supera 10 MB");
  });

  it("un audio de exactamente 10 MB se acepta por el esquema", () => {
    expect(ESQUEMA.safeParse(cuerpoEnvio({ audios: [audioBase({ sizeBytes: MAX_BYTES })] })).success).toBe(true);
  });

  it("el envío completo con 10 MB + 1 byte responde 400 y no guarda", async () => {
    const almacen = almacenEnviosConAudio();
    const cuerpo = cuerpoEnvio({ audios: [audioBase({ sizeBytes: MAX_BYTES + 1 })] });
    const res = await manejadorEnvio(almacen)(pedidoEnvio(cuerpo));
    expect(res.status).toBe(400);
    expect(almacen.filas).toHaveLength(0);
  });
});

describe("tipo de archivo", () => {
  it.each(["video/mp4", "text/html", "application/x-msdownload"])("el envío con %s se rechaza", (mime) => {
    const r = ESQUEMA.safeParse(cuerpoEnvio({ audios: [audioBase({ mime })] }));
    expect(r.success).toBe(false);
    expect(mensajesDe(r)).toContain("Formato de audio no permitido");
  });

  it.each(["text/html", "video/mp4"])("la URL de subida con %s responde 400 y no firma nada", async (mime) => {
    const almacen = crearAlmacenFalso();
    const cuerpo = { sessionToken: signSessionToken(ID, Date.now()), questionKey: BASE, mime };
    const res = await crearManejadorSubida({ almacen })(pedidoJson("http://localhost/api/upload-url", cuerpo));
    expect(res.status).toBe(400);
    expect(almacen.firmadas).toHaveLength(0);
  });
});

describe("número de audios", () => {
  const audios = (n: number) =>
    Array.from({ length: n }, () => audioBase({ path: `pending/${ID}/${BASE}-${randomUUID()}.webm` }));

  it("41 audios se rechazan; 40 se aceptan", () => {
    expect(mensajesDe(ESQUEMA.safeParse(cuerpoEnvio({ audios: audios(LIMITES.audiosMax + 1) })))).toContain(
      "Máximo 40 audios por envío",
    );
    expect(ESQUEMA.safeParse(cuerpoEnvio({ audios: audios(LIMITES.audiosMax) })).success).toBe(true);
  });

  it("la URL de subida se bloquea con 429 al llegar a 40 pendientes en el servidor", async () => {
    const handler = crearManejadorSubida({ almacen: crearAlmacenFalso(LIMITES.audiosMax) });
    const cuerpo = { sessionToken: signSessionToken(ID, Date.now()), questionKey: BASE, mime: "audio/webm" };
    const res = await handler(pedidoJson("http://localhost/api/upload-url", cuerpo));
    expect(res.status).toBe(429);
    expect(await mensaje(res)).toMatch(/40 audios/);
  });

  it("con 39 pendientes todavía se firma la subida", async () => {
    const handler = crearManejadorSubida({ almacen: crearAlmacenFalso(LIMITES.audiosMax - 1) });
    const cuerpo = { sessionToken: signSessionToken(ID, Date.now()), questionKey: BASE, mime: "audio/webm" };
    expect((await handler(pedidoJson("http://localhost/api/upload-url", cuerpo))).status).toBe(200);
  });
});
