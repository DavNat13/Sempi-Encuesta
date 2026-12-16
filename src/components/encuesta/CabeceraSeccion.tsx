import Link from "next/link";
import { FOCO } from "@/components/form/estilos";
import { urlPublica } from "@/lib/compartir-encuesta";
import { BotonCompartirCabecera } from "./BotonCompartirCabecera";

// Cabecera de cada sección en tres columnas: flecha a la izquierda, logotipo SEMPI centrado y compartir a la derecha.
export function CabeceraSeccion() {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
      <Link
        href="/"
        aria-label="Volver a la portada"
        className={`justify-self-start inline-flex size-12 items-center justify-center rounded-md border-2 border-marino bg-papel text-marino ${FOCO}`}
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
      <Link
        href="/"
        aria-label="Volver al inicio de la encuesta"
        className={`justify-self-center rounded-md ${FOCO}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
        <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="block h-[140px] w-auto md:h-[170px]" />
      </Link>
      <div className="justify-self-end">
        <BotonCompartirCabecera href={urlPublica(process.env.NEXT_PUBLIC_SITE_URL)} />
      </div>
    </header>
  );
}
