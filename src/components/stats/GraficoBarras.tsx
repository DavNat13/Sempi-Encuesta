// Gráfico de barras horizontales con cifra en texto y tabla equivalente (docs/07, Estadísticas).
// Una idea por gráfico. El color (azul o fucsia por sección) nunca es el único dato: cada fila
// trae su etiqueta y su valor escritos.
import type { Fila } from "@/lib/stats/vista";
import { porcentaje } from "@/lib/stats/vista";
import { formatearNumero } from "@/lib/stats/etiquetas";
import { TablaEquivalente } from "./TablaEquivalente";

interface Props {
  titulo: string;
  idea: string;
  cifra: string;
  filas: Fila[];
}

export function GraficoBarras({ titulo, idea, cifra, filas }: Props) {
  const id = titulo.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const maximo = Math.max(0, ...filas.map((f) => f.valor));

  return (
    <figure aria-labelledby={`${id}-titulo`} className="flex flex-col gap-3">
      <h3 id={`${id}-titulo`} className="text-lg font-bold text-marino">{titulo}</h3>
      <p className="text-marino">{idea}</p>
      <p className="text-sm font-bold text-marino">{cifra}</p>
      {filas.length === 0 ? (
        <p className="text-marino">No hay datos para estos filtros.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filas.map((fila) => (
            <li key={fila.etiqueta} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              <span className="col-span-2 text-sm text-marino">{fila.etiqueta}</span>
              <span aria-hidden="true" className="h-4 rounded-sm bg-marino/10">
                <span
                  className={`block h-4 rounded-sm ${fila.seccion === "por_casarse" ? "bg-fucsia" : "bg-azul"}`}
                  style={{ width: `${porcentaje(fila.valor, maximo)}%` }}
                />
              </span>
              <span data-valor className="text-sm font-bold text-marino">{formatearNumero(fila.valor)}</span>
            </li>
          ))}
        </ul>
      )}
      <TablaEquivalente titulo={titulo} filas={filas} />
    </figure>
  );
}
