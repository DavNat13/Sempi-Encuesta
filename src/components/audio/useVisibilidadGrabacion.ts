"use client";

import { useEffect, type Dispatch } from "react";
import type { Evento } from "./recorderState";

// Pestaña oculta o ventana sin foco: pausa. Al volver, reanuda si seguía grabando.
export function useVisibilidadGrabacion(dispatch: Dispatch<Evento>) {
  useEffect(() => {
    const pausar = () => dispatch({ tipo: "PAUSAR" });
    const reanudar = () => dispatch({ tipo: "REANUDAR" });
    const alCambiarVisibilidad = () => {
      if (document.visibilityState === "hidden") pausar();
      else reanudar();
    };
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    window.addEventListener("blur", pausar);
    window.addEventListener("focus", reanudar);
    return () => {
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      window.removeEventListener("blur", pausar);
      window.removeEventListener("focus", reanudar);
    };
  }, [dispatch]);
}
