import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { crearManejadorLimpieza } from "./manejador";

const SECRETO = "secreto-cron-de-prueba-0123456789abcdef";
const RESUMEN = { revisados: 3, borrados: 1, finalesHuerfanos: 1, pendientesConFila: 0 };
const original = process.env.CRON_SECRET;

beforeEach(() => {
  process.env.CRON_SECRET = SECRETO;
});

afterEach(() => {
  if (original === undefined) delete process.env.CRON_SECRET;
  else process.env.CRON_SECRET = original;
});

function pedido(cabecera?: string): Request {
  const headers: Record<string, string> = {};
  if (cabecera !== undefined) headers.authorization = cabecera;
  return new Request("http://localhost/api/cron/limpieza", { method: "GET", headers });
}

function manejador(ejecutar = async () => RESUMEN) {
  let llamadas = 0;
  const GET = crearManejadorLimpieza({
    ejecutar: async () => {
      llamadas += 1;
      return ejecutar();
    },
  });
  return { GET, llamadas: () => llamadas };
}

describe("GET /api/cron/limpieza", () => {
  it("responde 401 sin Authorization y no ejecuta la limpieza", async () => {
    const { GET, llamadas } = manejador();
    const r = await GET(pedido());
    expect(r.status).toBe(401);
    expect(llamadas()).toBe(0);
  });

  it("responde 401 con un secreto erroneo", async () => {
    const { GET, llamadas } = manejador();
    const r = await GET(pedido("Bearer otro-secreto-que-no-coincide-xx"));
    expect(r.status).toBe(401);
    expect(llamadas()).toBe(0);
  });

  it("responde 401 si el servidor no tiene CRON_SECRET", async () => {
    delete process.env.CRON_SECRET;
    const { GET } = manejador();
    const r = await GET(pedido(`Bearer ${SECRETO}`));
    expect(r.status).toBe(401);
  });

  it("con el secreto correcto ejecuta y responde solo conteos", async () => {
    const { GET, llamadas } = manejador();
    const r = await GET(pedido(`Bearer ${SECRETO}`));
    expect(r.status).toBe(200);
    expect(llamadas()).toBe(1);
    const cuerpo = (await r.json()) as Record<string, unknown>;
    expect(cuerpo).toEqual(RESUMEN);
    for (const valor of Object.values(cuerpo)) expect(typeof valor).toBe("number");
  });

  it("responde 503 generico si la limpieza falla, sin detalles", async () => {
    const { GET } = manejador(async () => {
      throw new Error("pending/secreto/archivo.webm");
    });
    const r = await GET(pedido(`Bearer ${SECRETO}`));
    expect(r.status).toBe(503);
    expect(await r.text()).not.toContain("pending");
  });
});
