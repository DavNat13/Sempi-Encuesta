"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { baseMime, pickMimeType } from "./recorderMime";
import { esPermisoDenegado, liberarStream, mimeSoportado } from "./recorderMedia";
import { estadoInicial, recorderReducer, type EstadoGrabadora } from "./recorderState";

export interface Grabacion {
  blob: Blob;
  mime: string;
  url: string;
}

export interface Grabadora {
  st: EstadoGrabadora;
  grabacion: Grabacion | null;
  iniciar: () => Promise<void>;
  detener: () => void;
  descartar: () => void;
  subir: () => void;
  terminarSubida: (ok: boolean) => void;
}

export function useRecorder(): Grabadora {
  const [st, dispatch] = useReducer(recorderReducer, undefined, estadoInicial);
  const [grabacion, setGrabacion] = useState<Grabacion | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const grabadorRef = useRef<MediaRecorder | null>(null);
  const trozosRef = useRef<Blob[]>([]);
  const mimeRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const vivoRef = useRef(true);
  const urlRef = useRef<string | null>(null);

  const cerrarGrabacion = useCallback(() => {
    const tipo = baseMime(mimeRef.current || "audio/webm");
    const blob = new Blob(trozosRef.current, { type: tipo });
    liberarStream(streamRef.current);
    streamRef.current = null;
    grabadorRef.current = null;
    if (blob.size === 0 || !vivoRef.current) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(blob);
    setGrabacion({ blob, mime: tipo, url: urlRef.current });
  }, []);

  const iniciar = useCallback(async () => {
    dispatch({ tipo: "PEDIR" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!vivoRef.current) return liberarStream(stream);
      const mime = pickMimeType(mimeSoportado) ?? "";
      const grabador = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      streamRef.current = stream;
      grabadorRef.current = grabador;
      trozosRef.current = [];
      mimeRef.current = mime;
      grabador.ondataavailable = (e) => {
        if (e.data.size > 0) trozosRef.current.push(e.data);
      };
      grabador.onstop = cerrarGrabacion;
      grabador.start(1000);
      dispatch({ tipo: "PERMISO_OK" });
      timerRef.current = setInterval(() => dispatch({ tipo: "TICK" }), 1000);
    } catch (error) {
      dispatch({ tipo: esPermisoDenegado(error) ? "PERMISO_DENEGADO" : "FALLO" });
    }
  }, [cerrarGrabacion]);

  // Único punto que detiene el grabador: cualquier salida de "grabando" lo cierra.
  useEffect(() => {
    if (st.estado === "recording") return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    const grabador = grabadorRef.current;
    if (grabador && grabador.state !== "inactive") grabador.stop();
  }, [st.estado]);

  // Pestaña oculta: se detiene y queda lo grabado hasta ese momento.
  useEffect(() => {
    const alOcultar = () => {
      if (document.visibilityState === "hidden") dispatch({ tipo: "DETENER", motivo: "pestana" });
    };
    document.addEventListener("visibilitychange", alOcultar);
    return () => document.removeEventListener("visibilitychange", alOcultar);
  }, []);

  // Al desmontar: detener, liberar micrófono y revocar la URL del audio.
  useEffect(() => {
    vivoRef.current = true;
    return () => {
      vivoRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      const grabador = grabadorRef.current;
      if (grabador && grabador.state !== "inactive") grabador.stop();
      liberarStream(streamRef.current);
      streamRef.current = null;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    };
  }, []);

  const detener = useCallback(() => dispatch({ tipo: "DETENER", motivo: "manual" }), []);

  const descartar = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setGrabacion(null);
    dispatch({ tipo: "DESCARTAR" });
  }, []);

  const subir = useCallback(() => dispatch({ tipo: "SUBIR" }), []);

  const terminarSubida = useCallback((ok: boolean) => {
    dispatch({ tipo: ok ? "SUBIDA_OK" : "SUBIDA_ERROR" });
    if (ok) {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
      setGrabacion(null);
    }
  }, []);

  return { st, grabacion, iniciar, detener, descartar, subir, terminarSubida };
}
