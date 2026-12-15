// Duración de la grabación en segundos y formato mm:ss.
// MediaRecorder (webm) no guarda duración: el navegador puede informar Infinity.

export function formatearDuracion(segundos: number): string {
  const total = Number.isFinite(segundos) && segundos > 0 ? Math.floor(segundos) : 0;
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// Prefiere el cronómetro de la grabación; el dato del navegador solo si no hay cronómetro.
export function duracionAudio(cronometro: number, navegador: number): number {
  if (Number.isFinite(cronometro) && cronometro > 0) return cronometro;
  return Number.isFinite(navegador) ? navegador : 0;
}
