// Panel privado de estadísticas (RF-19, RF-20; docs/08 S-21). Requiere sesión; no indexable; sin caché.
// Los agregados se calculan en el servidor: esta página nunca recibe respuestas individuales.
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { cargarPanel } from "@/lib/stats/cargar";
import { FiltrosEstadisticas } from "@/components/stats/FiltrosEstadisticas";
import { PanelEstadisticas } from "@/components/stats/PanelEstadisticas";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Estadísticas · Administración SEMPI",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PaginaEstadisticas({ searchParams }: Props) {
  await requireAdmin();
  const resultado = await cargarPanel(await searchParams);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4">
        <nav aria-label="Navegación del panel" className="flex flex-wrap gap-3">
          <Link href="/admin/inicio" className="btn-sempi btn-sempi--suave">Volver al panel</Link>
          <Link href="/admin" className="btn-sempi btn-sempi--suave">Volver a envíos</Link>
        </nav>
        <h1 className="text-2xl font-bold text-marino">Estadísticas</h1>
        <p className="text-marino">
          Resultados agregados de la encuesta. Los grupos con menos de 3 envíos no se muestran.
        </p>
      </header>
      {resultado.ok ? (
        <PanelEstadisticas filtros={resultado.filtros} datos={resultado.datos} />
      ) : (
        <>
          <FiltrosEstadisticas filtros={{}} />
          <p role="alert" className="rounded-md border-2 border-marino bg-rosa px-4 py-3 font-bold text-marino">
            {resultado.mensaje}
          </p>
        </>
      )}
    </main>
  );
}
