"use client";

import { useRef, useState } from "react";
import { IconoPausa } from "./AudioRecorderIcons";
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
  const porcentaje = total > 0 ? Math.min(100, (actual / total) * 100) : 0;

  function alternar() {
    const el = audio.current;
    if (!el) return;
    if (sonando) {
      el.pause();
      return;
    }
    el.play().catch(() => setSonando(false));
  }

  return (
    <div className="flex items-center gap-4 rounded-md border-2 border-[var(--marino)] bg-[var(--papel)] px-4 py-3">
      <button
        type="button"
        onClick={alternar}
        aria-label={sonando ? "Pausar grabación" : "Reproducir grabación"}
        className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--fucsia)] text-[var(--marino)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul)]"
      >
        {sonando ? <IconoPausa /> : <TrianguloPlay />}
      </button>
      <div className="grid min-w-0 flex-1 gap-2">
        <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-[var(--marino)]/15">
          <div className="h-full bg-[var(--azul)]" style={{ width: `${porcentaje}%` }} />
        </div>
        <p className="m-0 text-base font-semibold tabular-nums text-[var(--marino)]">
          {formatearDuracion(actual)} / {formatearDuracion(total)}
        </p>
      </div>
      <audio
        ref={audio}
        src={url}
        preload="metadata"
        onLoadedMetadata={(e) => setDelNavegador(e.currentTarget.duration)}
        onTimeUpdate={(e) => setActual(e.currentTarget.currentTime)}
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
