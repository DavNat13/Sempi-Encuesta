import Link from "next/link";
import { FOCO } from "@/components/form/estilos";

// Botón de regreso a la portada, con la flecha en línea de la marca: sello de papel, borde marino y sombra plana.
export function VolverAlInicio() {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-md border-2 border-marino bg-papel px-4 py-2 text-sm font-semibold text-marino shadow-[3px_3px_0_var(--marino)] transition-transform hover:-translate-y-0.5 ${FOCO}`}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      Volver al inicio
    </Link>
  );
}
