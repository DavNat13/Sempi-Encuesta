"use client";

import { BOTON_BASE, FOCO } from "@/components/form/estilos";

export interface BorradorPromptProps {
  onContinuar: () => void;
  onEmpezar: () => void;
}

// Se muestra solo si hay un borrador guardado en este dispositivo.
export function BorradorPrompt({ onContinuar, onEmpezar }: BorradorPromptProps) {
  return (
    <section
      aria-labelledby="titulo-borrador"
      className="grid gap-5 rounded-lg border-2 border-marino bg-papel p-5 shadow-[6px_6px_0_var(--marino)]"
    >
      <h2 id="titulo-borrador" className="m-0 text-xl font-bold text-marino">
        Tienes respuestas guardadas en este dispositivo
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onContinuar} className={`${BOTON_BASE} min-h-14 bg-fucsia text-marino ${FOCO}`}>
          Continuar donde quedaste
        </button>
        <button
          type="button"
          onClick={onEmpezar}
          className={`${BOTON_BASE} min-h-14 border-2 border-marino bg-papel text-marino ${FOCO}`}
        >
          Empezar de nuevo
        </button>
      </div>
    </section>
  );
}
