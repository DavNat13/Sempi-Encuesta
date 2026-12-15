// Tabla del listado de envíos. Muestra código, sección, fecha y conteos; nunca el contenido de las respuestas.
import Link from "next/link";
import type { FilaEnvio } from "@/lib/admin-tipos";
import { ETIQUETA_SECCION, formatearFecha } from "./etiquetas";

export function TablaEnvios({ filas }: { filas: FilaEnvio[] }) {
  if (filas.length === 0) {
    return <p className="text-marino">No hay envíos para mostrar con este filtro.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm text-marino">
        <thead>
          <tr className="border-b-2 border-marino">
            <th scope="col" className="py-2 pr-3">Código</th>
            <th scope="col" className="py-2 pr-3">Sección</th>
            <th scope="col" className="py-2 pr-3">Fecha</th>
            <th scope="col" className="py-2 pr-3">Audios</th>
            <th scope="col" className="py-2"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.id} className="border-b border-marino/20">
              <td className="py-2 pr-3 font-mono">{fila.code}</td>
              <td className="py-2 pr-3">{ETIQUETA_SECCION[fila.section]}</td>
              <td className="py-2 pr-3">{formatearFecha(fila.created_at)}</td>
              <td className="py-2 pr-3">{fila.audios.length}</td>
              <td className="py-2 text-right">
                <Link href={`/admin/${fila.id}`} className="font-bold text-azul underline">
                  Ver detalle
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
