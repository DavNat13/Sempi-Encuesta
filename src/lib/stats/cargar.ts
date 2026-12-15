// Carga del panel: valida los filtros de la URL con Zod antes de cualquier consulta (RF-20, S-21).
import "server-only";
import { esquemaFiltros, type Filtros } from "./filtros";
import { estadisticas, type Estadisticas, type LlamarRpc } from "./queries";

export type ResultadoPanel =
  | { ok: true; filtros: Filtros; datos: Estadisticas }
  | { ok: false; mensaje: string };

type ParamsUrl = Record<string, string | string[] | undefined>;

// Solo se leen los cuatro filtros conocidos; los vacíos cuentan como "sin valor".
function filtrosDesdeUrl(params: ParamsUrl): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const clave of ["seccion", "desde", "hasta", "edad"]) {
    const valor = params[clave];
    const texto = Array.isArray(valor) ? valor[0] : valor;
    if (texto) salida[clave] = texto;
  }
  return salida;
}

export async function cargarPanel(
  params: ParamsUrl,
  llamar?: LlamarRpc,
): Promise<ResultadoPanel> {
  const valido = esquemaFiltros.safeParse(filtrosDesdeUrl(params));
  if (!valido.success) {
    return { ok: false, mensaje: "Los filtros no son válidos. Revísalos e inténtalo otra vez." };
  }
  try {
    const datos = await estadisticas(valido.data, llamar);
    return { ok: true, filtros: valido.data, datos };
  } catch {
    return { ok: false, mensaje: "No se pudieron calcular las estadísticas." };
  }
}
