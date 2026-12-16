"use client";
// Botón Compartir de la cabecera de la encuesta: hoja nativa o copia del enlace con respaldo de WhatsApp.
import { useEffect, useState } from "react";
import {
  copiarEnlace,
  datosCompartir,
  enlaceWhatsApp,
  puedeCompartirNativo,
  urlAbsoluta,
} from "@/lib/compartir-encuesta";
import { IconoCompartir, IconoWhatsApp } from "@/components/admin/iconos-compartir";

type Props = { href: string };

export function BotonCompartirCabecera({ href }: Props) {
  const [origen, setOrigen] = useState("");
  const [nativo, setNativo] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const absoluta = urlAbsoluta(href, origen);

  useEffect(() => {
    setOrigen(window.location.origin);
    setNativo(puedeCompartirNativo(navigator));
  }, []);

  async function pulsar() {
    if (nativo) {
      try {
        await navigator.share(datosCompartir(absoluta));
      } catch {
        // La persona canceló la hoja de compartir: no hay nada que mostrar.
      }
      return;
    }
    setCopiado(await copiarEnlace(absoluta, navigator));
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button type="button" onClick={pulsar} className="boton-compartir">
        <IconoCompartir />
        <span className="max-sm:sr-only">Compartir</span>
      </button>
      {!nativo && (
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-sm font-bold text-marino">
          <span role="status" aria-live="polite">{copiado ? "Enlace copiado" : ""}</span>
          <a
            href={enlaceWhatsApp(absoluta)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-azul underline underline-offset-4"
          >
            <IconoWhatsApp className="size-4" />
            Enviar por WhatsApp
            <span className="sr-only">(se abre en una pestaña nueva)</span>
          </a>
        </div>
      )}
    </div>
  );
}
