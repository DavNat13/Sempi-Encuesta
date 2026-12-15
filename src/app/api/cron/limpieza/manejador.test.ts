import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { crearManejadorLimpieza } from "./manejador";
import type { ResumenLimpieza } from "@/lib/limpieza-tipos";

const SECRETO = "secreto-cron-de-prueba-0123456789abcdef";
const RESUMEN: ResumenLimpieza = {
  revisados: 3,
  borrados: 1,
  finalesHuerfanos: ["final/otro/p1.webm"],
  pendientesConFila: [],
};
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

function manejador(ejecutar: () => Promise<ResumenLimpieza> = async () => RESUMEN) {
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

  it("responde 401 con un secreto erroneo, sin cuerpo de datos", async () => {
    const { GET, llamadas } = manejador();
    const r = await GET(pedido("Bearer otro-secreto-que-no-coincide-xx"));
    expect(r.status).toBe(401);
    expect(llamadas()).toBe(0);
    expect(await r.json()).toEqual({ error: "No autorizado" });
  });

  it("responde 401 si el servidor no tiene CRON_SECRET", async () => {
    delete process.env.CRON_SECRET;
    const { GET } = manejador();
    const r = await GET(pedido(`Bearer ${SECRETO}`));
    expect(r.status).toBe(401);
  });

  it("con el secreto correcto ejecuta y devuelve conteos y listas de rutas", async () => {
    const { GET, llamadas } = manejador();
    const r = await GET(pedido(`Bearer ${SECRETO}`));
    expect(r.status).toBe(200);
    expect(llamadas()).toBe(1);
    expect(await r.json()).toEqual(RESUMEN);
  });

  it("no filtra campos extra del resumen al cuerpo", async () => {
    const extra = { ...RESUMEN, contenido: "respuesta de la persona" } as ResumenLimpieza;
    const { GET } = manejador(async () => extra);
    const r = await GET(pedido(`Bearer ${SECRETO}`));
    expect(Object.keys((await r.json()) as object).sort()).toEqual(
      ["borrados", "finalesHuerfanos", "pendientesConFila", "revisados"],
    );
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
