// Envíos por día en hora de Chile (una idea: el ritmo de llegada).
import type { Estadisticas } from "@/lib/stats/queries";
import { cifraMayor, filasDiario } from "@/lib/stats/vista";
import { GraficoBarras } from "./GraficoBarras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloqueDiario({ diario }: { diario: Estadisticas["diario"] }) {
  const filas = filasDiario(diario);
  return (
    <Hoja titulo="Envíos por día">
      <GraficoBarras
        titulo="Días con más envíos"
        idea="Días en que llegaron más envíos, en hora de Chile."
        cifra={cifraMayor(filas)}
        filas={filas}
      />
      <NotaUmbral visible={diario.totalVisible === null} />
    </Hoja>
  );
}
