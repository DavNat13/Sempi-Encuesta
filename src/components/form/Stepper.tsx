"use client";

import type { ReactNode } from "react";
import { BOTON_BASE } from "./estilos";

export interface StepperProps {
  // Paso actual, desde 1.
  paso: number;
  total: number;
  onAtras: () => void;
  onSiguiente: () => void;
  onSaltar?: () => void;
  textoSiguiente?: string;
  children: ReactNode;
}

const CLASE_ATRAS = `${BOTON_BASE} border-2 border-marino bg-papel text-marino`;
const CLASE_SIGUIENTE = `${BOTON_BASE} border-2 border-marino bg-fucsia text-[1.1875rem] text-marino`;
const CLASE_SALTAR = `${BOTON_BASE} px-3 text-azul underline underline-offset-4`;

export function Stepper({
  paso,
  total,
  onAtras,
  onSiguiente,
  onSaltar,
  textoSiguiente = "Siguiente",
  children,
}: StepperProps) {
  const texto = `Paso ${paso} de ${total}`;
  const porcentaje = total > 0 ? Math.min(100, Math.round((paso / total) * 100)) : 0;

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="m-0 text-base font-bold text-marino">{texto}</p>
        <div
          role="progressbar"
          aria-label="Avance de la encuesta"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={paso}
          aria-valuetext={texto}
          className="h-3 overflow-hidden rounded-full border-2 border-marino bg-papel"
        >
          <div
            className="h-full rounded-full bg-fucsia motion-safe:transition-[width] motion-safe:duration-300"
            style={{ width: `${porcentaje}%` }}
          />
        </div>
      </div>

      <div className="grid gap-6">{children}</div>

      <nav aria-label="Navegación del formulario" className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={CLASE_ATRAS} onClick={onAtras} disabled={paso <= 1}>
          Atrás
        </button>
        <div className="flex items-center gap-2">
          {onSaltar ? (
            <button type="button" className={CLASE_SALTAR} onClick={onSaltar}>
              Saltar
            </button>
          ) : null}
          <button type="button" className={CLASE_SIGUIENTE} onClick={onSiguiente}>
            {textoSiguiente}
          </button>
        </div>
      </nav>
    </div>
  );
}
