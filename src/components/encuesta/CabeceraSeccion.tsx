import Link from "next/link";
import { FOCO } from "@/components/form/estilos";
import { urlPublica } from "@/lib/compartir-encuesta";
import { BotonCompartirCabecera } from "./BotonCompartirCabecera";

// Cabecera de cada sección: flecha visible para volver a la portada, botón para compartir y logotipo SEMPI.
export function CabeceraSeccion() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <Link
        href="/"
        aria-label="Volver a la portada"
        className={`relative top-3 md:top-4 inline-flex size-12 items-center justify-center rounded-md border-2 border-marino bg-papel text-marino ${FOCO}`}
      >
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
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
      </Link>
      <div className="flex items-center gap-4">
        <BotonCompartirCabecera href={urlPublica(process.env.NEXT_PUBLIC_SITE_URL)} />
        {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
        <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="h-[140px] w-auto md:h-[170px]" />
      </div>
    </header>
  );
}
