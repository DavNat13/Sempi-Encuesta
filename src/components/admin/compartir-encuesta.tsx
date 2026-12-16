"use client";
// Acciones para compartir la encuesta pública: abrir, copiar enlace y compartir.
import { useEffect, useState } from "react";
import {
  copiarEnlace,
  datosCompartir,
  enlaceWhatsApp,
  puedeCompartirNativo,
  urlAbsoluta,
} from "@/lib/compartir-encuesta";
import { IconoAbrir, IconoCompartir, IconoCopiar, IconoWhatsApp } from "./iconos-compartir";

type Props = { href: string };

const BOTON = "btn-sempi min-h-11";

export function CompartirEncuesta({ href }: Props) {
  const [origen, setOrigen] = useState("");
  const [nativo, setNativo] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [mostrarCampo, setMostrarCampo] = useState(false);
  const absoluta = urlAbsoluta(href, origen);

  useEffect(() => {
    setOrigen(window.location.origin);
    setNativo(puedeCompartirNativo(navigator));
  }, []);

  async function copiar() {
    const ok = await copiarEnlace(absoluta, navigator);
    setCopiado(ok);
    setMostrarCampo(!ok);
  }

  async function compartir() {
    try {
      await navigator.share(datosCompartir(absoluta));
    } catch {
      // La persona canceló la hoja de compartir: no hay nada que mostrar.
    }
  }

  return (
    <section aria-labelledby="encuesta-publica" className="flex flex-col gap-5">
      <h2 id="encuesta-publica" className="cinta cinta--titulo self-start">Encuesta pública</h2>
      <p className="text-base text-marino">
        Enlace de la encuesta: <span className="break-all font-bold">{absoluta}</span>
      </p>
      <div className="flex flex-wrap gap-3">
        <a href={href} target="_blank" rel="noopener noreferrer" className={BOTON}>
          <IconoAbrir />
          Abrir encuesta
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
        <button type="button" onClick={copiar} className={BOTON}>
          <IconoCopiar />
          Copiar enlace
        </button>
        {nativo ? (
          <button type="button" onClick={compartir} className={BOTON}>
            <IconoCompartir />
            Compartir
          </button>
        ) : (
          <a href={enlaceWhatsApp(absoluta)} target="_blank" rel="noopener noreferrer" className={BOTON}>
            <IconoWhatsApp />
            Compartir por WhatsApp
          </a>
        )}
      </div>
      <p role="status" aria-live="polite" className="min-h-6 font-bold text-marino">
        {copiado ? "Enlace copiado" : ""}
      </p>
      {mostrarCampo && (
        <label className="flex flex-col gap-2 text-base text-marino">
          Copia este enlace manualmente:
          <input
            readOnly
            value={absoluta}
            onFocus={(e) => e.currentTarget.select()}
            className="min-h-11 w-full rounded-lg border-2 border-marino bg-papel px-3 text-base text-marino"
          />
        </label>
      )}
    </section>
  );
}
