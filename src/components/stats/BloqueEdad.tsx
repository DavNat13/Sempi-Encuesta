// Rango de edad de quienes respondieron (una idea: cómo se reparten).
import type { Estadisticas } from "@/lib/stats/queries";
import { cifraMayor, filasEdad } from "@/lib/stats/vista";
import { GraficoBarras } from "./GraficoBarras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloqueEdad({ edad }: { edad: Estadisticas["edad"] }) {
  const filas = filasEdad(edad);
  return (
    <Hoja titulo="Edad">
      <GraficoBarras
        titulo="Rangos de edad"
        idea="Cómo se reparten los envíos según el rango de edad."
        cifra={cifraMayor(filas)}
        filas={filas}
      />
      <NotaUmbral visible={edad.totalVisible === null} />
    </Hoja>
  );
}
