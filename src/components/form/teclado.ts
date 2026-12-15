// Navegación por flechas de un grupo de radios: avanza o retrocede con ajuste circular.
const SIGUIENTE = new Set(["ArrowRight", "ArrowDown"]);
const ANTERIOR = new Set(["ArrowLeft", "ArrowUp"]);

export function indiceDeFlecha(tecla: string, actual: number, total: number): number | null {
  if (total <= 0) return null;
  if (SIGUIENTE.has(tecla)) return (actual + 1) % total;
  if (ANTERIOR.has(tecla)) return (actual - 1 + total) % total;
  return null;
}
