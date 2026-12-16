// Tabla del listado de envíos. Muestra código, sección, fecha y conteos; nunca el contenido de las respuestas.
import Link from "next/link";
import type { FilaListado } from "@/lib/admin-tipos";
import { ETIQUETA_SECCION, formatearFecha } from "./etiquetas";

export function TablaEnvios({ filas }: { filas: FilaListado[] }) {
  if (filas.length === 0) {
    return (
      <div className="hoja text-marino">
        <p>No hay envíos para mostrar con este filtro.</p>
      </div>
    );
  }
  return (
    <div className="hoja overflow-x-auto text-marino">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm text-marino">
        <thead>
          <tr className="border-b-2 border-marino bg-lima">
            <th scope="col" className="py-3 pr-3 pl-2">Código</th>
            <th scope="col" className="py-3 pr-3">Sección</th>
            <th scope="col" className="py-3 pr-3">Fecha</th>
            <th scope="col" className="py-3 pr-3">Audios</th>
            <th scope="col" className="py-3"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.id} className="border-b border-marino/20">
              <td className="py-3 pr-3 pl-2 font-mono">{fila.code}</td>
              <td className="py-3 pr-3"><span className="cinta">{ETIQUETA_SECCION[fila.section]}</span></td>
              <td className="py-3 pr-3">{formatearFecha(fila.created_at)}</td>
              <td className="py-3 pr-3">{fila.audios.length}</td>
              <td className="py-3 text-right">
                <Link href={`/admin/${fila.id}`} className="inline-flex min-h-11 items-center font-bold text-azul underline">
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
