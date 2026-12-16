"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PORTADA } from "@/components/cover/textos";
import type { Section } from "@/lib/questions";
import {
  VERSION_CONSENTIMIENTO,
  borrarSesionEnvio,
  guardarCodigoEnvio,
  leerSesionEnvio,
  tieneConsentimiento,
} from "@/lib/sesion-publica";
import {
  ErrorEnvioCliente,
  MENSAJE_SIN_SESION,
  enviarEncuesta,
  subirAudio,
  type Fetch,
  type GrabacionSubible,
} from "@/lib/envio-cliente";
import { CabeceraSeccion } from "./CabeceraSeccion";
import { EncuestaPorPasos } from "./EncuestaPorPasos";
import type { EnvioConAudios } from "./useEncuesta";

const fetchNativo: Fetch = (url, init) => fetch(url, init);

// La sesión la crea la portada (con Turnstile); la encuesta la reutiliza desde sessionStorage.
async function subirAudioDeSesion(questionKey: string, grabacion: GrabacionSubible) {
  const sesion = leerSesionEnvio();
  if (!sesion) throw new ErrorEnvioCliente(MENSAJE_SIN_SESION);
  return subirAudio(fetchNativo, sesion, questionKey, grabacion);
}

async function enviarRespuestas(section: Section, envio: EnvioConAudios): Promise<{ code: string }> {
  const sesion = leerSesionEnvio();
  if (!sesion) throw new ErrorEnvioCliente(MENSAJE_SIN_SESION);
  const { code } = await enviarEncuesta(fetchNativo, {
    seccion: section,
    consentVersion: VERSION_CONSENTIMIENTO,
    sessionToken: sesion.sessionToken,
    submissionId: sesion.submissionId,
    answers: envio.answers,
    pieces: envio.pieces,
    satisfaction: envio.satisfaction,
    audios: envio.audios,
    website: "",
  });
  borrarSesionEnvio();
  return { code };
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
        onEnviar={(envio) => enviarRespuestas(section, envio)}
        subirAudio={subirAudioDeSesion}
        onEnviado={(codigo) => {
          guardarCodigoEnvio(codigo);
          router.push("/gracias");
        }}
      />
    </main>
  );
}
