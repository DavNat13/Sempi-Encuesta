// Acceso al panel /admin (S-04, S-16). Página pública solo del formulario; no indexable.
import type { Metadata } from "next";
import Script from "next/script";
import { FormularioLoginAdmin } from "./formulario";
import { IconoCandado } from "@/components/admin/iconos";

export const metadata: Metadata = {
  title: "Acceso de administración · Encuesta SEMPI",
  robots: { index: false, follow: false },
};

// Hoja grande con cinta en las esquinas (mismo lenguaje que el pie de la portada), logotipo arriba a la izquierda.
export default function PaginaLoginAdmin() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
  return (
    <main className="mx-auto flex min-h-screen w-full flex-col justify-center px-5 py-16">
      <div className="pie__hoja pie__hoja--acceso flex flex-col gap-8">
        <span className="pie__cinta pie__cinta--izq" aria-hidden="true" />
        <span className="pie__cinta pie__cinta--der" aria-hidden="true" />
        <div className="pie__cabecera">
          {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
          <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="pie__logo" />
        </div>
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <h1 className="text-3xl font-bold text-marino md:max-w-xs">Área de administración</h1>
          <span
            aria-hidden="true"
            className="sello-perfo grid size-16 shrink-0 rotate-[8deg] place-items-center self-start bg-lima text-marino"
          >
            <IconoCandado className="size-7" />
          </span>
        </div>
        <div className="flex justify-center">
          <FormularioLoginAdmin siteKey={siteKey} />
        </div>
      </div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
      />
    </main>
  );
}
