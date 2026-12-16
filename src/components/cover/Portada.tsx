"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Section } from "@/lib/questions";
import { iniciarSesionPublica } from "@/lib/sesion-cliente";
import { guardarConsentimiento } from "@/lib/sesion-publica";
import { BotonesSeccion } from "./BotonesSeccion";
import { CasillasConsentimiento } from "./CasillasConsentimiento";
import { Texto } from "./Texto";
import { PORTADA } from "./textos";
import { WidgetTurnstile, type ReinicioTurnstile } from "./WidgetTurnstile";

// Etiqueta de cinta de la portada (copia aprobada en el prototipo, no está en textos.ts).
const CINTA_TIEMPO = "~10–15 min · puedes hablar o escribir";

const AVISO_SIN_CLAVE =
  "La verificación anti bots no está configurada. Avisa a la administración.";

// Portada de la encuesta: presentación, resumen de privacidad, consentimiento, verificación y elección de sección.
export function Portada() {
  const router = useRouter();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
  const sinClave = siteKey.trim() === "";
  const [aceptoParticipar, setAcepto] = useState(false);
  const [mayorDeEdad, setMayor] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [iniciando, setIniciando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const widget = useRef<ReinicioTurnstile>(null);
  const habilitados = aceptoParticipar && mayorDeEdad && token !== null && !sinClave && !iniciando;

  async function elegir(seccion: Section) {
    if (!habilitados || token === null) return;
    setIniciando(true);
    setError(null);
    const resultado = await iniciarSesionPublica(token);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      setIniciando(false);
      // El token de Turnstile es de un solo uso: se pide uno nuevo tras cada intento fallido.
      widget.current?.reiniciar();
      return;
    }
    guardarConsentimiento();
    router.push(`/encuesta/${seccion}`);
  }

  return (
    <main id="main" className="relative mx-auto grid max-w-2xl gap-8 px-5 py-8">
      <header className="grid gap-5 pt-4 md:pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
        <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="h-[170px] w-auto justify-self-center md:h-[200px]" />
        <div className="portada-intro">
          <span className="cinta">{CINTA_TIEMPO}</span>
          <p aria-hidden="true" className="portada-titulo-script">{PORTADA.marca}</p>
          <h1 className="portada-titulo">{PORTADA.titulo}</h1>
          {PORTADA.intro.map((parrafo) => (
            <p key={parrafo.slice(0, 20)}>{parrafo}</p>
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element -- sticker decorativo SVG, aria-hidden */}
          <img src="/stickers/destellos.svg" alt="" aria-hidden="true" className="sticker sticker-portada" />
        </div>
      </header>

      <section aria-labelledby="sobre-respuestas" className="hoja hoja--espiral hoja-consentimiento">
        <h2 id="sobre-respuestas" className="m-0 text-xl font-bold text-marino">{PORTADA.sobreRespuestas.titulo}</h2>
        <ul className="m-0 grid list-disc gap-2 pl-5 text-base text-marino">
          {PORTADA.sobreRespuestas.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <h2 className="m-0 text-xl font-bold text-marino">{PORTADA.cuidadoDatos.titulo}</h2>
        <ul className="m-0 grid list-disc gap-2 pl-5 text-base text-marino">
          {PORTADA.cuidadoDatos.items.map((item, indice) => (
            <li key={indice}>
              <Texto partes={item} />
            </li>
          ))}
        </ul>
      </section>

      <div className="hoja hoja-consentimiento">
        <CasillasConsentimiento
          aceptoParticipar={aceptoParticipar}
          mayorDeEdad={mayorDeEdad}
          onCambio={(campo, valor) => (campo === "aceptoParticipar" ? setAcepto(valor) : setMayor(valor))}
        />
        <p className="m-0 text-base italic text-marino">{PORTADA.retiro}</p>
      </div>

      {sinClave ? (
        <p role="alert" className="m-0 rounded-md bg-lima px-4 py-3 text-base font-bold text-marino">
          {AVISO_SIN_CLAVE}
        </p>
      ) : (
        <WidgetTurnstile siteKey={siteKey} onToken={setToken} reinicioRef={widget} />
      )}

      {error ? (
        <p role="alert" className="m-0 text-base font-bold text-fucsia">
          {error}
        </p>
      ) : null}

      <BotonesSeccion habilitados={habilitados} onElegir={elegir} />
    </main>
  );
}
