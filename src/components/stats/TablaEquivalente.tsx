// Tabla equivalente de un gráfico: la misma información en texto, para lectores de pantalla y para copiar.
import type { Fila } from "@/lib/stats/vista";
import { formatearNumero } from "@/lib/stats/etiquetas";

export function TablaEquivalente({ titulo, filas }: { titulo: string; filas: Fila[] }) {
  if (filas.length === 0) return null;
  return (
    <details className="text-sm text-marino">
      <summary className="cursor-pointer py-1 font-bold text-azul underline">
        Ver tabla de {titulo.toLowerCase()}
      </summary>
      <table className="mt-2 w-full border-collapse text-left">
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr className="border-b-2 border-marino">
            <th scope="col" className="py-1 pr-3">Grupo</th>
            <th scope="col" className="py-1 text-right">Cantidad</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.etiqueta} className="border-b border-marino/20">
              <td className="py-1 pr-3">{fila.etiqueta}</td>
              <td className="py-1 text-right">{formatearNumero(fila.valor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
