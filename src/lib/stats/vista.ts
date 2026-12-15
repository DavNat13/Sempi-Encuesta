// Transforma las estadísticas en filas listas para los gráficos (función pura, sin red).
// Un bloque con grupos ocultos nunca produce totales: solo filas de los grupos visibles.
import type { Bloque } from "./threshold";
import type { Estadisticas } from "./queries";
import { etiquetaEdad, etiquetaSeccion, formatearDia } from "./etiquetas";

export interface Fila {
  etiqueta: string;
  valor: number;
  seccion?: string;
}

export interface SumasResumen {
  envios: number;
  conAudio: number;
  segundosAudio: number;
  ultimos7Dias: number;
}

// Porcentaje entero del valor sobre el máximo (0 a 100), para dibujar la barra.
export function porcentaje(valor: number, maximo: number): number {
  if (maximo <= 0) return 0;
  return Math.round((valor / maximo) * 100);
}

// Suma del resumen solo si ningún grupo quedó oculto (si no, sería una cifra parcial).
export function sumasResumen(bloque: Estadisticas["resumen"]): SumasResumen | null {
  if (bloque.totalVisible === null) return null;
  return bloque.grupos.reduce<SumasResumen>(
    (acc, g) => ({
      envios: acc.envios + g.count,
      conAudio: acc.conAudio + g.conAudio,
      segundosAudio: acc.segundosAudio + g.segundosAudio,
      ultimos7Dias: acc.ultimos7Dias + g.ultimos7Dias,
    }),
    { envios: 0, conAudio: 0, segundosAudio: 0, ultimos7Dias: 0 },
  );
}

export function filasEdad(bloque: Bloque<{ seccion: string; rango: string; count: number }>): Fila[] {
  return bloque.grupos.map((g) => ({
    etiqueta: `${etiquetaSeccion(g.seccion)} · ${etiquetaEdad(g.rango)}`,
    valor: g.count,
    seccion: g.seccion,
  }));
}

export function filasPiezas(bloque: Bloque<{ seccion: string; pieza: string; count: number }>): Fila[] {
  return bloque.grupos.map((g) => ({
    etiqueta: `${g.pieza} · ${etiquetaSeccion(g.seccion)}`,
    valor: g.count,
    seccion: g.seccion,
  }));
}

export function filasSatisfaccion(
  bloque: Bloque<{ seccion: string; calificacion: number; count: number }>,
): Fila[] {
  return bloque.grupos.map((g) => ({
    etiqueta: `Calificación ${g.calificacion} · ${etiquetaSeccion(g.seccion)}`,
    valor: g.count,
    seccion: g.seccion,
  }));
}

export function filasDiario(bloque: Bloque<{ dia: string; count: number }>): Fila[] {
  return bloque.grupos.map((g) => ({ etiqueta: formatearDia(g.dia), valor: g.count }));
}

// Cifra en texto junto al gráfico: el grupo con más registros entre los visibles.
export function cifraMayor(filas: Fila[], unidad?: string): string {
  if (filas.length === 0) return "No hay grupos con al menos 3 envíos para mostrar.";
  const mayor = filas.reduce((a, b) => (b.valor > a.valor ? b : a));
  const sufijo = unidad ? ` ${unidad}` : "";
  return `Mayor: ${mayor.etiqueta}, con ${mayor.valor}${sufijo}.`;
}

// Si algún bloque oculta grupos, ningún bloque puede mostrar totales (un total de otro bloque
// permitiría deducir el grupo oculto).
export function hayGruposOcultos(datos: Estadisticas): boolean {
  return [datos.resumen, datos.edad, datos.piezas, datos.satisfaccion, datos.diario].some(
    (bloque) => bloque.totalVisible === null,
  );
}
