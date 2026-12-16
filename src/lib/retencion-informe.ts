// Texto de salida del script de retención: solo conteos y el corte (sin ids, códigos ni rutas).
import type { Ejecucion } from "./retencion-tipos";

export function lineasInforme(ejecucion: Ejecucion): string[] {
  const { plan, borrado } = ejecucion;
  const corte = plan.corte ? `${plan.corte.toISOString().slice(0, 10)} (UTC)` : "no aplica (envío por código)";
  const modo = borrado
    ? "Modo: borrado confirmado."
    : "Modo: simulación. No se borró nada. Agrega --confirmar para borrar.";
  const verbo = borrado ? "Borrados" : "Se borrarían";
  return [
    `Retención · corte: ${corte}`,
    modo,
    `${verbo}: ${plan.envios.length} envíos, ${plan.audios.length} filas de audio, ${plan.objetos.length} objetos de almacenamiento.`,
    `Objetos sin fecha (no se tocan): ${plan.sinFecha}.`,
  ];
}
