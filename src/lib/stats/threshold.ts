// Umbral mínimo de 3 envíos por grupo y supresión complementaria (docs/02 RF-19; docs/08 S-21).
// Un grupo con menos envíos no se muestra. Si se oculta alguno, el total visible tampoco se
// devuelve: restarlo del total real revelaría el grupo oculto.

export const MIN_GRUPO = 3;

export interface Bloque<T> {
  grupos: T[];
  totalVisible: number | null;
}

export function applyMinGroup<T extends { count: number }>(
  rows: T[],
  min = MIN_GRUPO,
): Bloque<T> {
  const grupos = rows.filter((r) => r.count >= min);
  const ocultos = rows.length - grupos.length;
  const totalVisible = ocultos === 0 ? grupos.reduce((suma, r) => suma + r.count, 0) : null;
  return { grupos, totalVisible };
}
