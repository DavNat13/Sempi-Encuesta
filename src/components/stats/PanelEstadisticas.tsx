// Cuaderno de resultados: filtros arriba y un bloque por tema (docs/07, Estadísticas).
import type { Estadisticas } from "@/lib/stats/queries";
import { FiltrosEstadisticas, type ValoresFiltro } from "./FiltrosEstadisticas";
import { BloqueResumen } from "./BloqueResumen";
import { BloqueEdad } from "./BloqueEdad";
import { BloquePiezas } from "./BloquePiezas";
import { BloqueSatisfaccion } from "./BloqueSatisfaccion";
import { BloqueDiario } from "./BloqueDiario";

export function PanelEstadisticas({ filtros, datos }: { filtros: ValoresFiltro; datos: Estadisticas }) {
  return (
    <div className="flex flex-col gap-8">
      <FiltrosEstadisticas filtros={filtros} />
      <BloqueResumen resumen={datos.resumen} />
      <BloqueEdad edad={datos.edad} />
      <BloquePiezas piezas={datos.piezas} />
      <BloqueSatisfaccion satisfaccion={datos.satisfaccion} />
      <BloqueDiario diario={datos.diario} />
    </div>
  );
}
