// Piezas de papelería. El total es un conteo de menciones, no de personas (docs/02 RF-19).
import type { Estadisticas } from "@/lib/stats/queries";
import { cifraMayor, filasPiezas } from "@/lib/stats/vista";
import { formatearNumero } from "@/lib/stats/etiquetas";
import { GraficoBarras } from "./GraficoBarras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloquePiezas({ piezas }: { piezas: Estadisticas["piezas"] }) {
  const filas = filasPiezas(piezas);
  return (
    <Hoja>
      <GraficoBarras
        titulo="Piezas de papelería"
        idea="Qué piezas de papelería se marcan con más frecuencia."
        cifra={cifraMayor(filas)}
        filas={filas}
      />
      {piezas.totalVisible !== null && (
        <p className="text-sm font-bold text-marino">
          {formatearNumero(piezas.totalVisible)} menciones de piezas (cada pieza marcada cuenta una vez por envío).
        </p>
      )}
      <NotaUmbral visible={piezas.totalVisible === null} />
    </Hoja>
  );
}
