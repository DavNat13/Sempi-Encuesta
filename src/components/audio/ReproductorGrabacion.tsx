"use client";

import { useRef, useState } from "react";
import { IconoPausa } from "./AudioRecorderIcons";
import { ControlesSeek } from "./ControlesSeek";
import { buscarAudio } from "./buscarAudio";
import { calcularPosicion } from "./seek";
import { duracionAudio, formatearDuracion } from "./duracion";

export interface ReproductorGrabacionProps {
  url: string;
  // Duración medida por el cronómetro de la grabadora.
  segundos: number;
}

// Reproductor propio: muestra la duración guardada y no la del navegador,
// que en webm sin metadatos informa valores absurdos (por ejemplo 7:24:56).
export function ReproductorGrabacion({ url, segundos }: ReproductorGrabacionProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [sonando, setSonando] = useState(false);
  const [actual, setActual] = useState(0);
  const [delNavegador, setDelNavegador] = useState(0);
  const total = duracionAudio(segundos, delNavegador);

  function alternar() {
    const el = audio.current;
    if (!el) return;
    if (sonando) {
      el.pause();
      return;
    }
    el.play().catch(() => setSonando(false));
  }

  function posicionar(objetivo: number) {
    const nueva = Math.max(0, Math.min(total, objetivo));
    if (audio.current) buscarAudio(audio.current, nueva);
    setActual(nueva);
  }

  return (
    <div className="grid gap-2 rounded-md border-2 border-[var(--marino)] bg-[var(--papel)] px-4 py-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={alternar}
          aria-label={sonando ? "Pausar grabación" : "Reproducir grabación"}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--fucsia)] text-[var(--marino)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul)]"
        >
          {sonando ? <IconoPausa /> : <TrianguloPlay />}
        </button>
        <ControlesSeek
          actual={actual}
          total={total}
          onSaltar={(delta) => posicionar(calcularPosicion(actual, delta, total))}
          onBuscar={posicionar}
        />
      </div>
      <p className="m-0 text-base font-semibold tabular-nums text-[var(--marino)]">
        {formatearDuracion(actual)} / {formatearDuracion(total)}
      </p>
      <audio
        ref={audio}
        src={url}
        preload="metadata"
        onLoadedMetadata={(e) => setDelNavegador(e.currentTarget.duration)}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          if (Number.isFinite(t)) setActual(Math.min(t, total || t));
        }}
        onPlay={() => setSonando(true)}
        onPause={() => setSonando(false)}
        onEnded={() => {
          setSonando(false);
          setActual(0);
          if (audio.current) audio.current.currentTime = 0;
        }}
      />
    </div>
  );
}

function TrianguloPlay() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M8 5.5v13l10-6.5z" fill="currentColor" />
    </svg>
  );
}
