// Conformidad con la escala 1 a 5. El promedio solo existe si ningún grupo quedó oculto.
import type { Estadisticas } from "@/lib/stats/queries";
import { cifraMayor, filasSatisfaccion } from "@/lib/stats/vista";
import { GraficoBarras } from "./GraficoBarras";
import { TarjetasCifras } from "./TarjetasCifras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloqueSatisfaccion({ satisfaccion }: { satisfaccion: Estadisticas["satisfaccion"] }) {
  const filas = filasSatisfaccion(satisfaccion);
  const promedio = satisfaccion.promedio === null
    ? "No disponible"
    : `${satisfaccion.promedio.toFixed(1).replace(".", ",")} de 5`;
  return (
    <Hoja>
      <TarjetasCifras cifras={[{ etiqueta: "Conformidad promedio", valor: promedio, detalle: "Escala de 1 a 5" }]} />
      <GraficoBarras
        titulo="Conformidad"
        idea="Cuántos envíos eligieron cada calificación."
        cifra={cifraMayor(filas)}
        filas={filas}
      />
      <NotaUmbral visible={satisfaccion.totalVisible === null} />
    </Hoja>
  );
}
