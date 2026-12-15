// Cifras generales. El total y las sumas solo aparecen si ningún grupo quedó oculto (docs/08 S-21).
import type { Estadisticas } from "@/lib/stats/queries";
import { sumasResumen } from "@/lib/stats/vista";
import { etiquetaSeccion, formatearNumero, formatearSegundos } from "@/lib/stats/etiquetas";
import { TarjetasCifras, type Cifra } from "./TarjetasCifras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloqueResumen({ resumen }: { resumen: Estadisticas["resumen"] }) {
  const sumas = sumasResumen(resumen);
  const cifras: Cifra[] = sumas
    ? [
        { etiqueta: "Envíos", valor: formatearNumero(sumas.envios) },
        { etiqueta: "Con audio", valor: formatearNumero(sumas.conAudio), detalle: "Al menos una respuesta de voz" },
        { etiqueta: "Audio grabado", valor: formatearSegundos(sumas.segundosAudio) },
        { etiqueta: "Últimos 7 días", valor: formatearNumero(sumas.ultimos7Dias) },
      ]
    : resumen.grupos.map((g) => ({
        etiqueta: etiquetaSeccion(g.seccion),
        valor: formatearNumero(g.count),
        detalle: "Envíos de este grupo",
      }));

  return (
    <Hoja>
      <h2 className="text-xl font-bold text-marino">Panorama</h2>
      <TarjetasCifras cifras={cifras} />
      <NotaUmbral visible={resumen.totalVisible === null} />
    </Hoja>
  );
}
