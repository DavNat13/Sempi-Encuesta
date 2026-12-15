"use client";

import Script from "next/script";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { SCRIPT_TURNSTILE, type VentanaTurnstile } from "@/lib/turnstile-cliente";

export type ReinicioTurnstile = { reiniciar: () => void };

export interface WidgetTurnstileProps {
  siteKey: string;
  onToken: (token: string | null) => void;
  reinicioRef?: Ref<ReinicioTurnstile>;
}

// Widget explícito de Turnstile: informa el token (o su ausencia si expira o falla).
// No hay bypass: sin clave no se monta nada; el padre decide qué bloquear.
export function WidgetTurnstile({ siteKey, onToken, reinicioRef }: WidgetTurnstileProps) {
  const contenedor = useRef<HTMLDivElement>(null);
  const idWidget = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  function api() {
    return (window as VentanaTurnstile).turnstile;
  }

  function montar() {
    const turnstile = api();
    if (!turnstile || !contenedor.current || idWidget.current !== null) return;
    idWidget.current = turnstile.render(contenedor.current, {
      sitekey: siteKey,
      callback: (token) => onTokenRef.current(token),
      "expired-callback": () => onTokenRef.current(null),
      "error-callback": () => onTokenRef.current(null),
    });
  }

  function reiniciar() {
    const turnstile = api();
    if (turnstile && idWidget.current !== null) turnstile.reset(idWidget.current);
    onTokenRef.current(null);
  }

  useImperativeHandle(reinicioRef, () => ({ reiniciar }));

  useEffect(() => {
    if (siteKey.trim() === "") return;
    montar();
    return () => {
      const turnstile = api();
      if (turnstile && idWidget.current !== null) turnstile.remove(idWidget.current);
      idWidget.current = null;
    };
    // montar depende de siteKey; el widget se rehace solo si cambia la clave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey]);

  if (siteKey.trim() === "") return null;

  return (
    <>
      <div ref={contenedor} className="min-h-16" />
      <Script src={SCRIPT_TURNSTILE} strategy="afterInteractive" onReady={montar} />
    </>
  );
}
