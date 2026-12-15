// Salto de posición del reproductor en segundos.
export const SALTO_SEGUNDOS = 5;

// Nueva posición tras un salto, limitada a [0, total]. Con total 0 (duración desconocida) no hay tope superior.
export function calcularPosicion(actual: number, salto: number, total: number): number {
  const tope = total > 0 ? total : Number.POSITIVE_INFINITY;
  return Math.max(0, Math.min(tope, actual + salto));
}
