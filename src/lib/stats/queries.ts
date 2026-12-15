// Estadísticas agregadas del panel privado (RF-19, RF-20). Solo servidor: usa la service role.
// Los filtros se validan con Zod antes de llamar a cualquier RPC (docs/08, S-21).
import "server-only";
import { obtenerCliente } from "../audio-storage";
import { esquemaFiltros } from "./filtros";
import { applyMinGroup, type Bloque } from "./threshold";

export type NombreRpc =
  | "stats_resumen"
  | "stats_edad"
  | "stats_piezas"
  | "stats_satisfaccion"
  | "stats_diario";

export type ArgsRpc = {
  p_section: string | null;
  p_from: string | null;
  p_to: string | null;
  p_age: string | null;
};

// Interfaz inyectable: las pruebas usan un almacén falso, sin red.
export type LlamarRpc = (nombre: NombreRpc, args: ArgsRpc) => Promise<unknown[]>;

export const llamarRpcSupabase: LlamarRpc = async (nombre, args) => {
  const { data, error } = await obtenerCliente().rpc(nombre, args);
  if (error || !Array.isArray(data)) {
    throw new Error("No se pudieron calcular las estadísticas.");
  }
  return data;
};

interface ResumenBd { seccion: string; total: number; con_audio: number; segundos_audio: number; ultimos_7_dias: number }
interface EdadBd { seccion: string; rango: string; total: number }
interface PiezaBd { seccion: string; pieza: string; total: number }
interface SatisfaccionBd { seccion: string; calificacion: number; total: number }
interface DiarioBd { dia: string; total: number }

export interface Estadisticas {
  resumen: Bloque<{ seccion: string; count: number; conAudio: number; segundosAudio: number; ultimos7Dias: number }>;
  edad: Bloque<{ seccion: string; rango: string; count: number }>;
  piezas: Bloque<{ seccion: string; pieza: string; count: number }>;
  satisfaccion: Bloque<{ seccion: string; calificacion: number; count: number }> & { promedio: number | null };
  diario: Bloque<{ dia: string; count: number }>;
}

const TOP_PIEZAS = 8;

// Convierte filas de la base en grupos con "count" y aplica el umbral de 3.
function grupos<T extends { total: number }, R extends { count: number }>(
  filas: T[],
  mapa: (f: T) => R,
): Bloque<R> {
  return applyMinGroup(filas.map(mapa));
}

// Piezas: umbral de 3 y recorte a las 8 principales ANTES de sumar el total visible.
// Si queda oculto algo (por umbral o por recorte), el total no se devuelve.
function bloquePiezas(filas: PiezaBd[]): Bloque<{ seccion: string; pieza: string; count: number }> {
  const ordenadas = filas
    .map((p) => ({ seccion: p.seccion, pieza: p.pieza, count: p.total }))
    .sort((a, b) => b.count - a.count);
  const visibles = applyMinGroup(ordenadas).grupos;
  const top = visibles.slice(0, TOP_PIEZAS);
  const ocultos = ordenadas.length - top.length;
  const totalVisible = ocultos === 0 ? top.reduce((suma, g) => suma + g.count, 0) : null;
  return { grupos: top, totalVisible };
}

// Promedio de la escala 1 a 5, solo si no se ocultó ningún grupo (si no, sería una cifra parcial).
function promedioVisible(b: Bloque<{ calificacion: number; count: number }>): number | null {
  if (b.totalVisible === null || b.totalVisible === 0) return null;
  const suma = b.grupos.reduce((acc, g) => acc + g.calificacion * g.count, 0);
  return suma / b.totalVisible;
}

export async function estadisticas(
  entrada: unknown,
  llamar: LlamarRpc = llamarRpcSupabase,
): Promise<Estadisticas> {
  const f = esquemaFiltros.parse(entrada);
  const args: ArgsRpc = {
    p_section: f.seccion === "todas" ? null : f.seccion,
    p_from: f.desde ?? null,
    p_to: f.hasta ?? null,
    p_age: f.edad === "todas" ? null : f.edad,
  };
  const [resumen, edad, piezas, satisfaccion, diario] = await Promise.all([
    llamar("stats_resumen", args),
    llamar("stats_edad", args),
    llamar("stats_piezas", args),
    llamar("stats_satisfaccion", args),
    llamar("stats_diario", args),
  ]);

  const satis = grupos(satisfaccion as SatisfaccionBd[], (s) => ({
    seccion: s.seccion,
    calificacion: s.calificacion,
    count: s.total,
  }));

  return {
    resumen: grupos(resumen as ResumenBd[], (r) => ({
      seccion: r.seccion,
      count: r.total,
      conAudio: r.con_audio,
      segundosAudio: r.segundos_audio,
      ultimos7Dias: r.ultimos_7_dias,
    })),
    edad: grupos(edad as EdadBd[], (e) => ({ seccion: e.seccion, rango: e.rango, count: e.total })),
    piezas: bloquePiezas(piezas as PiezaBd[]),
    satisfaccion: { ...satis, promedio: promedioVisible(satis) },
    diario: grupos(diario as DiarioBd[], (d) => ({ dia: d.dia, count: d.total })),
  };
}
