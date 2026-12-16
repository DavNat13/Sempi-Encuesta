// Panel de inicio de administración: punto de entrada tras iniciar sesión (S-04, S-21).
// Requiere sesión; no indexable; sin caché.
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { urlPublica } from "@/lib/compartir-encuesta";
import { CompartirEncuesta } from "@/components/admin/compartir-encuesta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel · Administración SEMPI",
  robots: { index: false, follow: false },
};

// Iconos dibujados a mano en trazo marino, sin librería.
function IconoSobres() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinejoin="round">
      <rect x="4" y="8" width="24" height="17" rx="2" />
      <path d="M4 10l12 9 12-9" />
    </svg>
  );
}

function IconoBarras() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
      <path d="M5 27V17M13 27V7M21 27v-12M29 27H3" />
    </svg>
  );
}

const SECCIONES = [
  {
    href: "/admin",
    titulo: "Envíos recibidos",
    descripcion: "Revisa cada envío, escucha sus audios y descarga el CSV.",
    icono: <IconoSobres />,
    tono: "bg-lima",
  },
  {
    href: "/admin/estadisticas",
    titulo: "Estadísticas",
    descripcion: "Cifras agregadas de la encuesta, con filtros. Los grupos con menos de 3 envíos no se muestran.",
    icono: <IconoBarras />,
    tono: "bg-rosa",
  },
] as const;

export default async function PaginaInicioAdmin() {
  await requireAdmin();

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold text-marino">Panel de administración</h1>
        <p className="text-base text-marino">Elige qué quieres revisar.</p>
      </header>
      <nav aria-label="Secciones del panel" className="grid gap-8 md:grid-cols-2">
        {SECCIONES.map((s) => (
          <Link key={s.href} href={s.href} className="panel-hoja">
            <span aria-hidden="true" className={`sello-perfo panel-hoja__sello ${s.tono}`}>
              {s.icono}
            </span>
            <span className="cinta cinta--titulo">{s.titulo}</span>
            <span className="text-base text-marino">{s.descripcion}</span>
          </Link>
        ))}
      </nav>
      <CompartirEncuesta href={urlPublica(process.env.NEXT_PUBLIC_SITE_URL)} />
    </main>
  );
}
