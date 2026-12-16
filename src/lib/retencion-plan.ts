// Cálculo puro de la retención (docs/09 §4). No toca el almacén: solo decide qué se borra.
// Regla: se borra lo creado antes del corte. Un objeto sin fecha no se borra solo: se cuenta
// aparte para que Katalina lo revise.
import { idDeRuta } from "./limpieza-plan";
import type { ObjetoAudio } from "./limpieza-tipos";
import type { EnvioRetencion, FilaAudioRetencion, PlanRetencion } from "./retencion-tipos";

// Solo se borran rutas de final/ o pending/, sin subir de carpeta. El error no muestra la ruta.
export function asegurarRutasRetenibles(rutas: string[]): void {
  for (const ruta of rutas) {
    const valida = (ruta.startsWith("final/") || ruta.startsWith("pending/")) && !ruta.split("/").includes("..");
    if (!valida) throw new Error("Borrado rechazado: solo se pueden borrar rutas de audio.");
  }
}

export function planificarCorte(
  corte: Date,
  envios: EnvioRetencion[],
  filas: FilaAudioRetencion[],
  objetos: ObjetoAudio[],
): PlanRetencion {
  const limite = corte.getTime();
  const antiguos = envios.filter((e) => e.creado.getTime() < limite).map((e) => e.id);
  const conjunto = new Set(antiguos);
  const audios = filas.filter((f) => conjunto.has(f.submissionId)).map((f) => f.ruta);
  const fechados = objetos.filter((o) => o.creado !== null);
  return {
    corte,
    envios: antiguos,
    audios,
    objetos: fechados.filter((o) => (o.creado as Date).getTime() < limite).map((o) => o.ruta),
    sinFecha: objetos.length - fechados.length,
  };
}

// Plan para borrar un solo envío (por código): sus filas de audio y todos sus objetos.
export function planificarPorEnvio(
  id: string,
  filas: FilaAudioRetencion[],
  objetos: ObjetoAudio[],
): PlanRetencion {
  const audios = filas.filter((f) => f.submissionId === id).map((f) => f.ruta);
  const enBucket = objetos.filter((o) => idDeRuta(o.ruta) === id).map((o) => o.ruta);
  return {
    corte: null,
    envios: [id],
    audios,
    objetos: [...new Set([...enBucket, ...audios])],
    sinFecha: 0,
  };
}
