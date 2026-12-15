"use client";

import { useEffect, useRef, useState } from "react";
import { CronometroGrabadora, EstadoGrabadoraTexto } from "./EstadoGrabadoraTexto";
import { IconoBorrar, IconoDetener, IconoMicrofono, IconoReintentar } from "./AudioRecorderIcons";
import { MENSAJES } from "./mensajesGrabadora";
import { soportaGrabacion } from "./recorderMedia";
import { useRecorder, type Grabacion } from "./useRecorder";

export interface AudioRecorderProps {
  subiendo?: boolean;
  falloSubida?: boolean;
  onCambio?: (grabacion: Grabacion | null) => void;
  // La pantalla padre vuelve a poner subiendo en true para reintentar la subida.
  onReintentarSubida?: () => void;
}

const BOTON =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul)]";

export function AudioRecorder({ subiendo = false, falloSubida = false, onCambio, onReintentarSubida }: AudioRecorderProps) {
  const { st, grabacion, iniciar, detener, descartar, subir, terminarSubida } = useRecorder();
  const [soporta, setSoporta] = useState<boolean | null>(null);
  const cambioRef = useRef(onCambio);
  const fallaSubida = st.estado === "error" && st.motivoError === "subida";
  const conAudio = st.estado === "recorded" || fallaSubida;

  useEffect(() => {
    setSoporta(soportaGrabacion());
  }, []);

  useEffect(() => {
    cambioRef.current = onCambio;
  }, [onCambio]);

  useEffect(() => {
    cambioRef.current?.(grabacion);
  }, [grabacion]);

  useEffect(() => {
    if (subiendo && (st.estado === "recorded" || fallaSubida)) subir();
  }, [subiendo, st.estado, fallaSubida, subir]);

  useEffect(() => {
    if (!subiendo && st.estado === "uploading") terminarSubida(!falloSubida);
  }, [subiendo, falloSubida, st.estado, terminarSubida]);

  if (soporta === null) return null;
  if (!soporta) return <p className="m-0 text-base text-[var(--marino)]">{MENSAJES.sinSoporte}</p>;

  return (
    <section aria-label="Grabadora de audio" className="grid gap-4">
      <div className="flex items-start justify-between gap-3">
        <div data-testid="estado-grabadora" aria-live="polite" className="min-w-0">
          <EstadoGrabadoraTexto st={st} />
        </div>
        {st.estado === "recording" ? <CronometroGrabadora segundos={st.segundos} /> : null}
      </div>

      {conAudio && grabacion ? (
        <audio controls preload="metadata" src={grabacion.url} aria-label="Escuchar tu grabación" className="w-full" />
      ) : null}

      <div className="flex flex-wrap gap-3">
        {st.estado === "idle" ? (
          <button type="button" onClick={() => void iniciar()} className={`${BOTON} bg-[var(--fucsia)] text-white`}>
            <IconoMicrofono />
            Grabar
          </button>
        ) : null}
        {st.estado === "error" && !fallaSubida ? (
          <button type="button" onClick={() => void iniciar()} className={`${BOTON} bg-[var(--marino)] text-white`}>
            <IconoReintentar />
            Reintentar
          </button>
        ) : null}
        {fallaSubida ? (
          <button type="button" onClick={() => onReintentarSubida?.()} className={`${BOTON} bg-[var(--marino)] text-white`}>
            <IconoReintentar />
            Reintentar subida
          </button>
        ) : null}
        {st.estado === "recording" ? (
          <button type="button" onClick={detener} className={`${BOTON} bg-[var(--marino)] text-white`}>
            <IconoDetener />
            Detener
          </button>
        ) : null}
        {st.estado === "recorded" ? (
          <button type="button" onClick={() => void iniciar()} className={`${BOTON} border-2 border-[var(--marino)] text-[var(--marino)]`}>
            <IconoMicrofono />
            Regrabar
          </button>
        ) : null}
        {conAudio ? (
          <button type="button" onClick={descartar} className={`${BOTON} border-2 border-[var(--marino)] text-[var(--marino)]`}>
            <IconoBorrar />
            Borrar
          </button>
        ) : null}
      </div>
    </section>
  );
}
