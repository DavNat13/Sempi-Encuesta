// Datos de prueba solo para Vitest: nunca se muestran en la página.
import type { Estadisticas } from "@/lib/stats/queries";

export function estadisticasDePrueba(parcial: Partial<Estadisticas> = {}): Estadisticas {
  return {
    resumen: {
      grupos: [
        { seccion: "casados", count: 12, conAudio: 8, segundosAudio: 300, ultimos7Dias: 2 },
      ],
      totalVisible: null,
    },
    edad: { grupos: [{ seccion: "casados", rango: "25-34", count: 7 }], totalVisible: null },
    piezas: { grupos: [{ seccion: "casados", pieza: "Menú", count: 5 }], totalVisible: 5 },
    satisfaccion: {
      grupos: [{ seccion: "casados", calificacion: 5, count: 4 }],
      totalVisible: 4,
      promedio: 5,
    },
    diario: { grupos: [{ dia: "2026-12-14", count: 3 }], totalVisible: 3 },
    ...parcial,
  };
}
