// Acceso al panel /admin (S-04, S-16). Página pública solo del formulario; no indexable.
import type { Metadata } from "next";
import Script from "next/script";
import { FormularioLoginAdmin } from "./formulario";

export const metadata: Metadata = {
  title: "Acceso de administración · Encuesta SEMPI",
  robots: { index: false, follow: false },
};

export default function PaginaLoginAdmin() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
      <h1 className="text-center text-2xl font-bold text-marino">Área de administración</h1>
      <FormularioLoginAdmin siteKey={siteKey} />
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
      />
    </main>
  );
}
