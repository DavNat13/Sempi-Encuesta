// Cifras generales. El total y las sumas solo aparecen si ningún bloque del panel tiene grupos ocultos
// (docs/08 S-21): un total junto a un desglose parcial permitiría deducir el grupo oculto.
import type { Estadisticas } from "@/lib/stats/queries";
import { sumasResumen } from "@/lib/stats/vista";
import { formatearNumero, formatearSegundos } from "@/lib/stats/etiquetas";
import { TarjetasCifras } from "./TarjetasCifras";
import { NotaUmbral } from "./NotaUmbral";
import { Hoja } from "./Hoja";

export function BloqueResumen({
  resumen,
  hayOcultos,
}: {
  resumen: Estadisticas["resumen"];
  hayOcultos: boolean;
}) {
  const sumas = hayOcultos ? null : sumasResumen(resumen);

  return (
    <Hoja titulo="Resumen">
      {sumas && (
        <TarjetasCifras
          cifras={[
            { etiqueta: "Envíos", valor: formatearNumero(sumas.envios) },
            { etiqueta: "Con audio", valor: formatearNumero(sumas.conAudio), detalle: "Al menos una respuesta de voz" },
            { etiqueta: "Audio grabado", valor: formatearSegundos(sumas.segundosAudio) },
            { etiqueta: "Últimos 7 días", valor: formatearNumero(sumas.ultimos7Dias) },
          ]}
        />
      )}
      <NotaUmbral visible={hayOcultos} />
    </Hoja>
  );
}
