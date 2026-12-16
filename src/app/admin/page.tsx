// Listado privado de envíos (S-05, S-21). Requiere sesión; no indexable; sin caché.
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { parsearListado, rangoPagina, totalPaginas } from "@/lib/admin-esquemas";
import { almacenAdminSupabase } from "@/lib/admin-supabase";
import { TablaEnvios } from "@/components/admin/tabla-envios";
import { Paginacion } from "@/components/admin/paginacion";
import { IconoDescarga } from "@/components/admin/iconos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Envíos · Administración SEMPI",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function PaginaAdmin({ searchParams }: Props) {
  await requireAdmin();
  const { seccion, pagina } = parsearListado(await searchParams);
  const total = await almacenAdminSupabase.contarEnvios(seccion);
  const paginas = totalPaginas(total);
  const actual = Math.min(pagina, paginas);
  const { desde, hasta } = rangoPagina(actual);
  const filas = await almacenAdminSupabase.listarEnvios(seccion, desde, hasta);
  const exportar = seccion ? `/api/admin/export?seccion=${seccion}` : "/api/admin/export";

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
      <Link href="/admin/inicio" className="btn-sempi btn-sempi--suave self-start">Volver al panel</Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-marino">Envíos recibidos</h1>
        <a href={exportar} className="btn-sempi">
          <IconoDescarga className="size-5" />
          Descargar CSV
        </a>
      </header>
      <nav aria-label="Filtro por sección" className="flex flex-wrap gap-3">
        <Link href="/admin" className="btn-sempi btn-sempi--suave">Todas</Link>
        <Link href="/admin?seccion=casados" className="btn-sempi btn-sempi--suave">Ya casados</Link>
        <Link href="/admin?seccion=por_casarse" className="btn-sempi btn-sempi--suave">Por casarse</Link>
      </nav>
      <p className="sello-perfo self-start bg-lima px-4 py-2 font-bold text-marino">Total: {total}</p>
      <TablaEnvios filas={filas} />
      <Paginacion pagina={actual} total={paginas} seccion={seccion} />
    </main>
  );
}
