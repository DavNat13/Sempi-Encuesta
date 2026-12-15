"use client";

import { PIEZAS } from "@/lib/questions/shared";
import { FOCO, TEXTO_PREGUNTA } from "./estilos";

export interface CheckboxGroupProps {
  legend: string;
  opciones?: string[];
  valores: string[];
  onCambio: (valores: string[]) => void;
}

// Casillas de piezas de papelería. La marca visible (no solo el color) indica la selección.
export function CheckboxGroup({ legend, opciones = PIEZAS, valores, onCambio }: CheckboxGroupProps) {
  function alternar(opcion: string) {
    onCambio(valores.includes(opcion) ? valores.filter((v) => v !== opcion) : [...valores, opcion]);
  }

  return (
    <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0">
      <legend className={TEXTO_PREGUNTA}>{legend}</legend>
      {opciones.map((opcion) => {
        const marcada = valores.includes(opcion);
        return (
          <label
            key={opcion}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border-2 border-marino bg-papel px-3 py-2 text-base leading-snug text-marino"
          >
            <input
              type="checkbox"
              value={opcion}
              checked={marcada}
              onChange={() => alternar(opcion)}
              className="peer sr-only"
            />
            <span
              data-marca
              data-marcada={marcada ? "si" : "no"}
              aria-hidden="true"
              className={`flex size-7 shrink-0 items-center justify-center rounded-sm border-2 border-marino ${marcada ? "bg-marino text-papel" : "bg-papel text-marino"} peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--azul)] ${FOCO}`}
            >
              {marcada ? (
                <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8.5 6.5 12 13 4.5" />
                </svg>
              ) : null}
            </span>
            <span>{opcion}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
