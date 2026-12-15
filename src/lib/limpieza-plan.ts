// Reconciliación pura de los audios (docs/03, "Limpieza"; docs/08, S-08). No toca el almacén.
// Solo se borra pending/ sin fila y de más de 24 h. final/ huérfanos y filas con ruta en
// pending/ se listan para que Katalina decida: nunca se borran solos.
import type { ObjetoAudio } from "./limpieza-tipos";

export const HORAS_GRACIA_MS = 24 * 60 * 60 * 1000;

export interface EntradaPlan {
  pendientes: ObjetoAudio[];
  finales: ObjetoAudio[];
  idsExistentes: ReadonlySet<string>;
  filasPendientes: string[];
  ahora: number;
}

export interface PlanLimpieza {
  borrar: string[];
  finalesHuerfanos: string[];
  pendientesConFila: string[];
}

// Ruta con forma "{prefijo}/{submission_id}/{archivo}": el id es el segundo segmento.
export function idDeRuta(ruta: string): string {
  return ruta.split("/")[1] ?? "";
}

export function planificarLimpieza(entrada: EntradaPlan): PlanLimpieza {
  const conFila = new Set(entrada.filasPendientes);
  const limite = entrada.ahora - HORAS_GRACIA_MS;

  const borrar = entrada.pendientes
    .filter((o) => o.creado !== null && o.creado.getTime() < limite)
    .filter((o) => !conFila.has(o.ruta))
    .map((o) => o.ruta);

  const finalesHuerfanos = entrada.finales
    .filter((o) => !entrada.idsExistentes.has(idDeRuta(o.ruta)))
    .map((o) => o.ruta);

  return {
    borrar,
    finalesHuerfanos,
    pendientesConFila: [...entrada.filasPendientes],
  };
}
