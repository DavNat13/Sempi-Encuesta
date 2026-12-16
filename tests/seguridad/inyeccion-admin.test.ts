// Cargas de inyección en el panel admin y en los filtros de estadísticas (docs/08, S-15, S-21).
// Sin red ni base de datos: los almacenes son falsos y se espían sus argumentos.
import { describe, expect, it, vi } from "vitest";
import { crearAlmacenAdminFalso } from "@/lib/admin-almacen.test-helper";
import { manejarAudio, manejarBorrado, manejarExportacion } from "@/lib/admin-api";
import { cargarPanel } from "@/lib/stats/cargar";
import type { ArgsRpc, LlamarRpc } from "@/lib/stats/queries";
import { CARGAS, cabeceraAdmin, mensaje, pedidoGet, usarEntornoDePrueba } from "./comun.test-helper";

usarEntornoDePrueba();

const CAMPOS = ["seccion", "desde", "hasta", "edad"] as const;
const TEXTO_CON_FECHA = "ver: 2026-01-01' OR 1=1 --";

// Espía de la consulta RPC: registra el nombre y los argumentos de cada llamada.
function espiaRpc() {
  const llamadas: { nombre: string; args: ArgsRpc }[] = [];
  const llamar: LlamarRpc = async (nombre, args) => {
    llamadas.push({ nombre, args });
    return [];
  };
  return { llamadas, llamar };
}

describe("inyección en /api/admin", () => {
  it.each(CARGAS)("export con seccion %s: el almacén recibe undefined, nunca la carga", async (carga) => {
    const almacen = crearAlmacenAdminFalso([]);
    const espia = vi.spyOn(almacen, "listarParaExportar");
    const url = `http://localhost/api/admin/export?seccion=${encodeURIComponent(carga)}`;
    const res = await manejarExportacion(pedidoGet(url, cabeceraAdmin()), almacen);
    expect(res.status).toBe(200);
    expect(espia).toHaveBeenCalledWith(undefined);
  });

  it.each(CARGAS)("audio con id %s: 400 en español y no consulta la base", async (carga) => {
    const almacen = crearAlmacenAdminFalso([]);
    const espia = vi.spyOn(almacen, "obtenerAudio");
    const url = `http://localhost/api/admin/audio?id=${encodeURIComponent(carga)}`;
    const res = await manejarAudio(pedidoGet(url, cabeceraAdmin()), almacen);
    expect(res.status).toBe(400);
    expect(await mensaje(res)).toMatch(/no válido/);
    expect(espia).not.toHaveBeenCalled();
  });

  it.each(CARGAS)("borrado con id %s: 400 en español y no borra nada", async (carga) => {
    const almacen = crearAlmacenAdminFalso([]);
    const espia = vi.spyOn(almacen, "borrarEnvio");
    const datos = new FormData();
    datos.set("id", carga);
    datos.set("confirmar", "si");
    const req = new Request("http://localhost/api/admin/delete", { method: "POST", body: datos, headers: cabeceraAdmin() });
    const res = await manejarBorrado(req, almacen);
    expect(res.status).toBe(400);
    expect(espia).not.toHaveBeenCalled();
  });
});

describe("inyección en filtros de estadísticas", () => {
  it.each([...CARGAS, TEXTO_CON_FECHA])("filtro con %s: no consulta y responde mensaje en español", async (carga) => {
    for (const campo of CAMPOS) {
      const { llamadas, llamar } = espiaRpc();
      const res = await cargarPanel({ [campo]: carga }, llamar);
      expect(res).toMatchObject({ ok: false, mensaje: expect.stringMatching(/no son válidos/) });
      expect(llamadas).toHaveLength(0);
    }
  });

  it("con filtros válidos la consulta recibe solo valores tipados, como parámetros", async () => {
    const { llamadas, llamar } = espiaRpc();
    await cargarPanel({ seccion: "casados", desde: "2026-01-01", hasta: "2026-12-31", edad: "25-34" }, llamar);
    const patron = /^(casados|por_casarse|\d{4}-\d{2}-\d{2}|18-24|25-34|35-44|45\+)$/;
    const valores = llamadas.flatMap((l) => Object.values(l.args));
    expect(valores.length).toBeGreaterThan(0);
    for (const v of valores) expect(v === null || (typeof v === "string" && patron.test(v))).toBe(true);
  });
});
