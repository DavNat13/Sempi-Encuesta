// Piezas de papelería. El total es un conteo de menciones, no de personas (docs/02 RF-19).
import type { Estadisticas } from "@/lib/stats/queries";
import { cifraMayor, filasPiezas } from "@/lib/stats/vista";
import { formatearNumero } from "@/lib/stats/etiquetas";
import { GraficoBarras } from "./GraficoBarras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloquePiezas({
  piezas,
  hayOcultos,
}: {
  piezas: Estadisticas["piezas"];
  hayOcultos: boolean;
}) {
  const filas = filasPiezas(piezas);
  return (
    <Hoja titulo="Piezas de papelería">
      <GraficoBarras
        titulo="Frecuencia por pieza"
        idea="Qué piezas de papelería se marcan con más frecuencia."
        cifra={cifraMayor(filas, "menciones")}
        filas={filas}
      />
      {!hayOcultos && piezas.totalVisible !== null && (
        <p className="text-sm font-bold text-marino">
          {formatearNumero(piezas.totalVisible)} menciones de piezas (cada pieza marcada cuenta una vez por envío).
        </p>
      )}
      <NotaUmbral visible={piezas.totalVisible === null} />
    </Hoja>
  );
}
