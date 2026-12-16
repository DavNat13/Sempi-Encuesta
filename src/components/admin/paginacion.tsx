// Navegación de páginas del listado. Conserva el filtro de sección en cada enlace.
import Link from "next/link";
import type { Section } from "@/lib/questions";

type Props = { pagina: number; total: number; seccion?: Section };

function enlace(pagina: number, seccion?: Section): string {
  const params = new URLSearchParams();
  if (seccion) params.set("seccion", seccion);
  if (pagina > 1) params.set("pagina", String(pagina));
  const texto = params.toString();
  return texto ? `/admin?${texto}` : "/admin";
}

export function Paginacion({ pagina, total, seccion }: Props) {
  return (
    <nav aria-label="Páginas del listado" className="flex items-center justify-between gap-4 text-marino">
      {pagina > 1 ? (
        <Link href={enlace(pagina - 1, seccion)} className="btn-sempi btn-sempi--suave">
          Anterior
        </Link>
      ) : (
        <span />
      )}
      <span className="sello-perfo bg-papel px-3 py-1 text-sm font-bold">
        Página {pagina} de {total}
      </span>
      {pagina < total ? (
        <Link href={enlace(pagina + 1, seccion)} className="btn-sempi btn-sempi--suave">
          Siguiente
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
