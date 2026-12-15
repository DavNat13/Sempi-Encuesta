// Manejadores de /api/admin/* (docs/08, S-01, S-11, S-21). Sesión comprobada antes de cualquier dato.
// Logs sin IP ni contenido de respuestas.
import { autorizarAdminApi } from "./admin-guard";
import { esquemaBorrado, esquemaId, parsearListado } from "./admin-esquemas";
import { construirCsvEnvios } from "./admin-csv";
import type { AlmacenAdmin } from "./admin-tipos";
import { borrarEnvio, urlAudioFirmada } from "./admin-servicio";

const CABECERAS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

function error(estado: number, mensaje: string): Response {
  return Response.json({ error: mensaje }, { status: estado, headers: CABECERAS });
}

export async function manejarBorrado(request: Request, almacen: AlmacenAdmin): Promise<Response> {
  const noAutorizado = autorizarAdminApi(request);
  if (noAutorizado) return noAutorizado;
  const datos = await request.formData().catch(() => null);
  const entrada = datos ? Object.fromEntries(datos) : {};
  const valido = esquemaBorrado.safeParse(entrada);
  if (!valido.success) return error(400, "Confirma el borrado para continuar.");
  let borrado: boolean;
  try {
    borrado = await borrarEnvio(almacen, valido.data.id);
  } catch {
    // El detalle del fallo se queda en el adaptador: no se devuelve al cliente ni se registra contenido.
    console.error("Admin: el borrado del envío falló.");
    return error(500, "No se pudo completar el borrado. Inténtalo de nuevo.");
  }
  if (!borrado) return error(404, "El envío no existe o ya fue borrado.");
  console.info("Admin: envío borrado.");
  return new Response(null, {
    status: 303,
    headers: { ...CABECERAS, Location: new URL("/admin", request.url).toString() },
  });
}

export async function manejarExportacion(request: Request, almacen: AlmacenAdmin): Promise<Response> {
  const noAutorizado = autorizarAdminApi(request);
  if (noAutorizado) return noAutorizado;
  const url = new URL(request.url);
  const { seccion } = parsearListado(Object.fromEntries(url.searchParams));
  const filas = await almacen.listarParaExportar(seccion);
  console.info("Admin: exportación CSV generada.");
  return new Response(construirCsvEnvios(filas), {
    status: 200,
    headers: {
      ...CABECERAS,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="envios-sempi.csv"',
    },
  });
}

export async function manejarAudio(request: Request, almacen: AlmacenAdmin): Promise<Response> {
  const noAutorizado = autorizarAdminApi(request);
  if (noAutorizado) return noAutorizado;
  const id = esquemaId.safeParse(new URL(request.url).searchParams.get("id"));
  if (!id.success) return error(400, "Identificador de audio no válido.");
  const audio = await almacen.obtenerAudio(id.data);
  if (!audio) return error(404, "El audio no existe.");
  const firmada = await urlAudioFirmada(almacen, audio.storage_path);
  return new Response(null, { status: 302, headers: { ...CABECERAS, Location: firmada } });
}
