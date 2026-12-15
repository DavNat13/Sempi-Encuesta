// Filtros arriba del panel (docs/07). Son un formulario GET: la URL lleva solo sección, fechas y edad.
import { RANGOS_EDAD } from "@/lib/stats/filtros";
import { etiquetaEdad, etiquetaSeccion } from "@/lib/stats/etiquetas";

export interface ValoresFiltro {
  seccion?: string;
  desde?: string;
  hasta?: string;
  edad?: string;
}

const CAMPO = "w-full rounded-md border-2 border-marino bg-white px-3 py-2 text-base text-marino";

export function FiltrosEstadisticas({ filtros }: { filtros: ValoresFiltro }) {
  return (
    <form method="get" action="/admin/estadisticas" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="filtro-seccion" className="text-sm font-bold text-marino">Sección</label>
        <select id="filtro-seccion" name="seccion" defaultValue={filtros.seccion ?? "todas"} className={CAMPO}>
          <option value="todas">Todas</option>
          {["casados", "por_casarse"].map((s) => (
            <option key={s} value={s}>{etiquetaSeccion(s)}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="filtro-desde" className="text-sm font-bold text-marino">Desde</label>
        <input id="filtro-desde" name="desde" type="date" defaultValue={filtros.desde ?? ""} className={CAMPO} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="filtro-hasta" className="text-sm font-bold text-marino">Hasta</label>
        <input id="filtro-hasta" name="hasta" type="date" defaultValue={filtros.hasta ?? ""} className={CAMPO} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="filtro-edad" className="text-sm font-bold text-marino">Edad</label>
        <select id="filtro-edad" name="edad" defaultValue={filtros.edad ?? "todas"} className={CAMPO}>
          <option value="todas">Todas</option>
          {RANGOS_EDAD.map((r) => (
            <option key={r} value={r}>{etiquetaEdad(r)}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2 lg:col-span-4">
        <button type="submit" className="rounded-md bg-azul px-5 py-3 text-base font-bold text-white">
          Aplicar filtros
        </button>
      </div>
    </form>
  );
}
