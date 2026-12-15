"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PORTADA } from "@/components/cover/textos";
import type { Section } from "@/lib/questions";
import { guardarCodigoEnvio, tieneConsentimiento } from "@/lib/sesion-publica";
import { CabeceraSeccion } from "./CabeceraSeccion";
import { EncuestaPorPasos } from "./EncuestaPorPasos";

// Envío pendiente: la conexión con /api/session, /api/upload-url y /api/submit
// se añade en la tarea de envío. Mientras tanto el envío falla con aviso al usuario.
async function enviarPendiente(): Promise<{ code: string }> {
  throw new Error("Envío no conectado todavía");
}

export function EncuestaSeccion({ section }: { section: Section }) {
  const router = useRouter();
  const [consentido, setConsentido] = useState<boolean | null>(null);
  const titulo = PORTADA.secciones.find((s) => s.seccion === section)?.texto ?? "";

  useEffect(() => {
    setConsentido(tieneConsentimiento());
  }, []);

  if (consentido === null) return null;

  if (!consentido) {
    return (
      <main id="main" className="mx-auto grid max-w-2xl gap-4 px-5 py-12">
        <p className="m-0 text-lg text-marino">Antes de responder, confirma tu consentimiento en la portada.</p>
        <Link href="/" className="justify-self-start font-bold text-azul underline underline-offset-4">
          Volver a la portada
        </Link>
      </main>
    );
  }

  return (
    <main id="main" className="mx-auto grid max-w-2xl gap-8 px-5 py-10">
      <CabeceraSeccion />
      <h1 className="m-0 text-3xl font-bold text-marino">{titulo}</h1>
      <EncuestaPorPasos
        section={section}
        onEnviar={enviarPendiente}
        onEnviado={(codigo) => {
          guardarCodigoEnvio(codigo);
          router.push("/gracias");
        }}
      />
    </main>
  );
}
